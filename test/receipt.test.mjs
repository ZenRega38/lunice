// The receipt lookup against a stand-in Horizon. Offline.
import test from "node:test";
import assert from "node:assert/strict";
import { HorizonUnavailable, receiptFor, transfersOf } from "../src/receipt.mjs";

const H = "a".repeat(64);
function horizon(routes) {
  return async (url) => {
    const path = new URL(url).pathname;
    if (routes === "down") throw new TypeError("fetch failed");
    const body = routes[path];
    if (body === undefined) return new Response("{}", { status: 404 });
    if (body === 500) return new Response("{}", { status: 500 });
    return new Response(JSON.stringify(body), { status: 200 });
  };
}
const sac = {
  type: "invoke_host_function",
  asset_balance_changes: [
    { asset_type: "credit_alphanum4", asset_code: "USDC", asset_issuer: "GA5Z", type: "transfer", from: "GPAYER", to: "GPAYTO", amount: "0.0100000" },
  ],
};

test("a successful SAC transfer (how x402 settles) is PAID with its transfer", async () => {
  const r = await receiptFor(H, "stellar:pubnet", {
    fetchImpl: horizon({
      [`/transactions/${H}`]: { successful: true, ledger: 7, created_at: "2026-12-22T00:00:00Z", memo: "x", source_account: "GPAYER", fee_charged: "100" },
      [`/transactions/${H}/operations`]: { _embedded: { records: [sac] } },
    }),
  });
  assert.equal(r.status, "PAID");
  assert.deepEqual(r.transfers, [{ from: "GPAYER", to: "GPAYTO", amount: "0.0100000", asset: "USDC:GA5Z" }]);
  assert.equal(r.explorer, `https://stellar.expert/explorer/public/tx/${H}`);
  assert.match(r.summary, /^Paid\. Ledger 7 recorded 0\.0100000 USDC/);
});

test("a failed transaction is FAILED with no transfers, in Indonesian on request", async () => {
  const h = "b".repeat(64);
  const r = await receiptFor(h, "stellar:testnet", {
    lang: "id",
    fetchImpl: horizon({ [`/transactions/${h}`]: { successful: false, ledger: 9, created_at: "t" }, [`/transactions/${h}/operations`]: { _embedded: { records: [sac] } } }),
  });
  assert.equal(r.status, "FAILED");
  assert.deepEqual(r.transfers, []);
  assert.match(r.summary, /^Belum lunas/);
});

test("an unknown hash is NOT_FOUND", async () => {
  const r = await receiptFor("c".repeat(64), "stellar:testnet", { fetchImpl: horizon({}) });
  assert.equal(r.status, "NOT_FOUND");
  assert.equal(r.explorer, null);
});

test("Horizon down or erroring throws HorizonUnavailable", async () => {
  await assert.rejects(receiptFor("d".repeat(64), "stellar:pubnet", { fetchImpl: horizon("down") }), HorizonUnavailable);
  const h = "e".repeat(64);
  await assert.rejects(receiptFor(h, "stellar:pubnet", { fetchImpl: horizon({ [`/transactions/${h}`]: 500 }) }), HorizonUnavailable);
});

test("classic payments and account creation count as transfers", () => {
  const t = transfersOf([
    { type: "payment", from: "GA", to: "GB", amount: "5", asset_type: "native" },
    { type: "create_account", funder: "GA", account: "GC", starting_balance: "2" },
  ]);
  assert.deepEqual(t, [
    { from: "GA", to: "GB", amount: "5", asset: "XLM" },
    { from: "GA", to: "GC", amount: "2", asset: "XLM" },
  ]);
});
