import { fileURLToPath } from "node:url";
import express from "express";
import { Keypair } from "@stellar/stellar-sdk";
import { createRoutes } from "../src/routes.mjs";

const network = process.env.PREVIEW_NETWORK ?? "stellar:pubnet";
const port = Number(process.env.PORT ?? 4410);
const standIn = {
  async getSupported() {
    return { kinds: [{ x402Version: 2, scheme: "exact", network, extra: { areFeesSponsored: true } }], extensions: [], signers: {} };
  },
  async verify() { return { isValid: false, invalidReason: "preview" }; },
  async settle() { return { success: false, errorReason: "preview" }; },
};

const app = express();
app.disable("x-powered-by");
app.use(express.static(new URL("../public", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")));
app.use(createRoutes({ facilitatorClient: standIn, network, payTo: Keypair.random().publicKey() }));
app.listen(port, "127.0.0.1", () => console.log(`preview on http://127.0.0.1:${port} (${network}, stand-in facilitator)`));
