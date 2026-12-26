import fs from "node:fs";
import express from "express";
import { paymentMiddlewareFromConfig } from "@x402/express";
import { ExactStellarScheme } from "@x402/stellar/exact/server";
import { BRAND, HASH, HorizonUnavailable, SITE, receiptFor } from "./receipt.mjs";

export const PRICE = "$0.01";
export const LIFETIME_SECONDS = 60;
export const ROUTE = "/paid";
// The verify page reads the ledger with the same module as the paid route.
const VERIFY_PAGE = fs.readFileSync(new URL("./verify.html", import.meta.url), "utf8");
const RECEIPT_MODULE = fs.readFileSync(new URL("./receipt.mjs", import.meta.url), "utf8");
const DESCRIPTION = "A receipt for one Stellar transaction: PAID, FAILED or NOT_FOUND, read from the ledger.";

export function openapi(network, origin = "") {
  return {
    openapi: "3.1.0",
    info: { title: "Lunice", version: "1.0.0", description: "Receipts for agent payments on Stellar, sold over x402." },
    servers: origin ? [{ url: origin }] : [],
    paths: {
      [ROUTE]: {
        post: {
          summary: DESCRIPTION,
          "x-payment-info": {
            note: "Advisory. The 402 challenge is authoritative for price and terms.",
            offers: [{ protocol: "x402", scheme: "exact", network, price: PRICE, asset: "USDC" }],
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["tx"],
                  properties: {
                    tx: { type: "string", pattern: "^[0-9a-fA-F]{64}$", description: "Stellar transaction hash" },
                    lang: { type: "string", enum: ["en", "id"], default: "en" },
                    brand: { type: "string", maxLength: 40, description: "Your service's name, as the heading of the verifyUrl page" },
                    site: { type: "string", description: "Your site under that name, as a host name: shop.example.com. Needs brand." },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: "Receipt: status PAID, FAILED or NOT_FOUND, with ledger, closedAt, transfers, explorer, summary, and verifyUrl: a page to read, share or save as PDF." },
            400: { description: "Malformed body. Not charged." },
            402: { description: "Payment required. Terms in the PAYMENT-REQUIRED header." },
            503: { description: "Horizon unreachable. Not charged." },
          },
        },
      },
    },
  };
}

export function llmsTxt(network, origin = "") {
  return `# Lunice

> Receipts for agent payments on Stellar. Send a transaction hash, pay $0.01 in USDC over x402 (${network}),
> get back whether the payment really landed: PAID, FAILED or NOT_FOUND.

- Endpoint: POST ${origin}${ROUTE} with JSON {"tx": "<64 hex hash>", "lang": "en" | "id"}
- Unpaid requests get 402 with the terms in the PAYMENT-REQUIRED header (x402 v2, scheme exact).
- Pay with any x402 client, e.g. @x402/fetch + @x402/stellar (createEd25519Signer).
- The receipt has a verifyUrl: a page a person can read, share or save as a PDF.
  Add "brand" (your service's name) and "site" (your host name) to the body to put them at the top of that page.
- 400 for a malformed hash and 503 when Horizon is down: neither is charged.
- OpenAPI: ${origin}/openapi.json
`;
}

export function createRoutes({ facilitatorClient, network, payTo, receipt = receiptFor }) {
  const router = express.Router();
  // Vercel ends TLS in front of the app, so req.protocol says http there.
  const originOf = (req) => `${req.get("x-forwarded-proto") === "https" ? "https" : req.protocol}://${req.get("host")}`;

  router.use((_req, res, next) => {
    res.set("Access-Control-Allow-Origin", "*");
    res.set("Access-Control-Allow-Headers", "content-type, payment-signature, x-payment");
    res.set("Access-Control-Expose-Headers", "PAYMENT-REQUIRED, PAYMENT-RESPONSE");
    next();
  });
  router.options(ROUTE, (_req, res) => res.sendStatus(204));
  router.get("/health", (_req, res) => res.json({ ok: true, network }));
  router.get("/openapi.json", (req, res) => res.json(openapi(network, originOf(req))));
  router.get("/llms.txt", (req, res) => res.type("text/plain").send(llmsTxt(network, originOf(req))));

  router.get("/verify/:id", (_req, res) => res.type("html").send(VERIFY_PAGE));
  router.get("/receipt.mjs", (_req, res) => res.type("text/javascript").send(RECEIPT_MODULE));

  router.use(
    paymentMiddlewareFromConfig(
      {
        [`POST ${ROUTE}`]: {
          accepts: { scheme: "exact", price: PRICE, network, payTo, maxTimeoutSeconds: LIFETIME_SECONDS },
          description: DESCRIPTION,
          mimeType: "application/json",
        },
      },
      facilitatorClient,
      [{ network, server: new ExactStellarScheme() }],
    ),
  );

  router.post(ROUTE, express.json({ limit: "16kb" }), async (req, res) => {
    const tx = req.body?.tx;
    const lang = req.body?.lang ?? "en";
    if (typeof tx !== "string" || !HASH.test(tx)) {
      return res.status(400).json({ error: "tx must be a Stellar transaction hash (64 hex characters)" });
    }
    if (lang !== "en" && lang !== "id") return res.status(400).json({ error: 'lang must be "en" or "id"' });
    const { brand, site } = req.body;
    if (brand !== undefined && (typeof brand !== "string" || !BRAND.test(brand))) {
      return res.status(400).json({ error: "brand must be a name of 1 to 40 characters" });
    }
    if (site !== undefined && (brand === undefined || typeof site !== "string" || !SITE.test(site))) {
      return res.status(400).json({ error: 'site must be a host name such as "shop.example.com", sent with brand' });
    }
    try {
      const found = await receipt(tx, network, { lang });
      const query = new URLSearchParams({ lang, ...(brand && { brand }), ...(site && { site }) });
      const verifyUrl = `${originOf(req)}/verify/${tx.toLowerCase()}?${query}`;
      return res.json({ ...found, verifyUrl: found.status === "NOT_FOUND" ? null : verifyUrl });
    } catch (error) {
      if (error instanceof HorizonUnavailable) return res.status(503).json({ error: "Horizon is unreachable; you were not charged" });
      throw error;
    }
  });

  router.use((error, _req, res, _next) => {
    const status = Number.isInteger(error?.status) && error.status >= 400 && error.status < 500 ? error.status : 500;
    res.status(status).json({ error: status === 500 ? "internal error" : "bad request" });
  });

  return router;
}
