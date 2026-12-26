// The money path of the paid route, against a stand-in facilitator that counts what it is asked to settle.
// Offline: nothing leaves this machine, nothing is signed.
import test from "node:test";
import assert from "node:assert/strict";
import { Keypair } from "@stellar/stellar-sdk";
import { decodePaymentRequiredHeader, encodePaymentSignatureHeader } from "@x402/core/http";
import express from "express";
import { LIFETIME_SECONDS, ROUTE, createRoutes } from "../src/routes.mjs";
import { HorizonUnavailable } from "../src/receipt.mjs";

const TX = "4ef50abcafe27312aec5f7697bdce7fd89dd8c7a4d8a68a78fe58c2f0d87df7f";
const DOWN = "0".repeat(64);
async function standInReceipt(hash, network, { lang }) {
  if (hash === DOWN) throw new HorizonUnavailable("down");
  return { status: "PAID", network, hash, lang };
}

const USDC = {
  "stellar:testnet": "CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA",
  "stellar:pubnet": "CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75",
};

function standInFacilitator(network) {
  const calls = { verify: 0, settle: 0 };
  const payer = Keypair.random().publicKey();
  return {
    calls,
    async getSupported() {
      return { kinds: [{ x402Version: 2, scheme: "exact", network, extra: { areFeesSponsored: true } }], extensions: [], signers: {} };
    },
    async verify() {
      calls.verify += 1;
      return { isValid: true, payer };
    },
    async settle() {
      calls.settle += 1;
      return { success: true, transaction: "stand-in-transaction", network, payer };
    },
  };
}

async function withSeller(network, run) {
  const payTo = Keypair.random().publicKey();
  const facilitator = standInFacilitator(network);
  const app = express().use(createRoutes({ facilitatorClient: facilitator, network, payTo, receipt: standInReceipt })); // as server.mjs does
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  const url = `http://127.0.0.1:${server.address().port}${ROUTE}`;
  try {
    await run({ url, payTo, facilitator });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

async function challenge(url) {
  const response = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
  assert.equal(response.status, 402);
  return decodePaymentRequiredHeader(response.headers.get("payment-required"));
}

async function pay(url, required, body, contentType = "application/json") {
  const payload = { x402Version: 2, accepted: required.accepts[0], resource: required.resource, payload: { transaction: "AAAA" } };
  return fetch(url, {
    method: "POST",
    headers: { "content-type": contentType, "payment-signature": encodePaymentSignatureHeader(payload) },
    body,
  });
}

for (const network of ["stellar:testnet", "stellar:pubnet"]) {
  test(`${network}: the 402 asks for the configured payTo, network, USDC and lifetime`, async () => {
    await withSeller(network, async ({ url, payTo, facilitator }) => {
      const required = await challenge(url);
      assert.equal(required.accepts.length, 1);
      const [offer] = required.accepts;
      assert.equal(offer.scheme, "exact");
      assert.equal(offer.network, network);
      assert.equal(offer.payTo, payTo);
      assert.equal(offer.asset, USDC[network]);
      assert.equal(offer.amount, "100000");
      assert.equal(offer.maxTimeoutSeconds, LIFETIME_SECONDS);
      assert.deepEqual(facilitator.calls, { verify: 0, settle: 0 });
    });
  });
}

test("a valid request with a payment is answered 200 and settled once", async () => {
  await withSeller("stellar:testnet", async ({ url, facilitator }) => {
    const response = await pay(url, await challenge(url), JSON.stringify({ tx: TX, lang: "id" }));
    assert.equal(response.status, 200);
    const verifyUrl = `${new URL(url).origin}/verify/${TX}?lang=id`;
    assert.deepEqual(await response.json(), { status: "PAID", network: "stellar:testnet", hash: TX, lang: "id", verifyUrl });
    assert.deepEqual(facilitator.calls, { verify: 1, settle: 1 });
  });
});

const refused = [
  ["the reject case (not a hash)", JSON.stringify({ tx: "not-a-hash" }), "application/json", 400],
  ["a missing tx", JSON.stringify({ note: "no tx here" }), "application/json", 400],
  ["an unknown lang", JSON.stringify({ tx: TX, lang: "fr" }), "application/json", 400],
  ["Horizon unreachable", JSON.stringify({ tx: DOWN }), "application/json", 503],
  ["a body that is not JSON", "{not json", "application/json", 400],
  ["a body over 16 KB", JSON.stringify({ tx: "x".repeat(17 * 1024) }), "application/json", 413],
  ["a body that is not sent as JSON", "tx=" + TX, "application/x-www-form-urlencoded", 400],
];
for (const [what, body, contentType, status] of refused) {
  test(`${what}: refused with ${status} after the payment is verified, and not settled`, async () => {
    await withSeller("stellar:testnet", async ({ url, facilitator }) => {
      const response = await pay(url, await challenge(url), body, contentType);
      assert.equal(response.status, status);
      assert.equal(facilitator.calls.verify, 1, "the payment was verified, so X402-11 has something to watch");
      assert.equal(facilitator.calls.settle, 0, "a refused request is not settled");
    });
  });
}

test("without a payment, the paid route answers 402 and the facilitator is not asked to settle", async () => {
  await withSeller("stellar:testnet", async ({ url, facilitator }) => {
    for (const path of ["", "/", "?x=1"]) {
      const response = await fetch(url + path, { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
      assert.equal(response.status, 402, `POST ${ROUTE}${path}`);
    }
    assert.equal(facilitator.calls.settle, 0);
  });
});

test("/health is free", async () => {
  await withSeller("stellar:testnet", async ({ url }) => {
    const response = await fetch(url.replace(ROUTE, "/health"));
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true, network: "stellar:testnet" });
  });
});

test("/openapi.json and /llms.txt are free and describe the paid route", async () => {
  await withSeller("stellar:pubnet", async ({ url }) => {
    const doc = await (await fetch(url.replace(ROUTE, "/openapi.json"))).json();
    assert.equal(doc.paths[ROUTE].post["x-payment-info"].offers[0].network, "stellar:pubnet");
    const txt = await (await fetch(url.replace(ROUTE, "/llms.txt"))).text();
    assert.match(txt, /POST \S+\/paid/);
  });
});

test("a service can put its name on the receipt page, and a bad name is never settled", async () => {
  await withSeller("stellar:testnet", async ({ url, facilitator }) => {
    const required = await challenge(url);
    const send = (extra) => pay(url, required, JSON.stringify({ tx: TX, ...extra }));
    const good = new URL((await (await send({ brand: "Toko Kopi & Teh", site: "kopi.example.com" })).json()).verifyUrl);
    assert.equal(good.searchParams.get("brand"), "Toko Kopi & Teh");
    assert.equal(good.searchParams.get("site"), "kopi.example.com");
    const settled = facilitator.calls.settle;
    const bad = [{ brand: "" }, { brand: "  " }, { brand: 1 }, { brand: "a".repeat(41) }, { brand: "abc\u202Edef" }, { site: "kopi.example.com" }, { brand: "Kopi", site: "https://kopi.example.com/x" }];
    for (const extra of bad) assert.equal((await send(extra)).status, 400, JSON.stringify(extra));
    assert.equal(facilitator.calls.settle, settled);
  });
});

test("the verify page and its module are served free, and links are https behind a TLS proxy", async () => {
  await withSeller("stellar:testnet", async ({ url, facilitator }) => {
    const { origin } = new URL(url);
    const page = await fetch(`${origin}/verify/${TX}`);
    assert.equal(page.status, 200);
    assert.match(page.headers.get("content-type"), /^text\/html/);
    const module = await fetch(`${origin}/receipt.mjs`);
    assert.equal(module.status, 200);
    assert.match(module.headers.get("content-type"), /^text\/javascript/);
    assert.match(await module.text(), /export async function receiptFor/);
    const text = await (await fetch(`${origin}/llms.txt`, { headers: { "x-forwarded-proto": "https" } })).text();
    assert.match(text, /POST https:\/\//);
    assert.deepEqual(facilitator.calls, { verify: 0, settle: 0 });
  });
});
