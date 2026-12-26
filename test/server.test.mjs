// The seller refuses to start, before it contacts anything, when a setting is missing. Offline.
// It runs a copy of server.mjs in a temporary folder with a config of its own, so your wasit.config.json is not used.
import test from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PLACEHOLDER_PAY_TO } from "../src/settings.mjs";

const root = path.resolve(import.meta.dirname, "..");
const folder = fs.mkdtempSync(path.join(os.tmpdir(), "wasit-starter-test-"));
fs.copyFileSync(path.join(root, "server.mjs"), path.join(folder, "server.mjs"));
fs.cpSync(path.join(root, "src"), path.join(folder, "src"), { recursive: true });
fs.copyFileSync(path.join(root, "package.json"), path.join(folder, "package.json"));
fs.symlinkSync(path.join(root, "node_modules"), path.join(folder, "node_modules"), "junction");
fs.writeFileSync(
  path.join(folder, "wasit.config.json"),
  JSON.stringify({
    version: 1,
    environments: {
      testnet: { baseUrl: "http://127.0.0.1:4413", network: "stellar:testnet", pinned: { payTo: PLACEHOLDER_PAY_TO } },
      mainnet: { baseUrl: "http://127.0.0.1:4414", network: "stellar:pubnet", pinned: { payTo: PLACEHOLDER_PAY_TO } },
    },
    endpoints: [],
  }),
);
test.after(() => fs.rmSync(folder, { recursive: true, force: true }));

function start(env) {
  const clean = { PATH: process.env.PATH, HOME: process.env.HOME, SystemRoot: process.env.SystemRoot };
  return spawnSync(process.execPath, ["server.mjs"], { cwd: folder, env: { ...clean, ...env }, encoding: "utf8", timeout: 20_000 });
}

test("the seller refuses the placeholder payTo", () => {
  const run = start({});
  assert.equal(run.status, 2);
  assert.match(run.stderr, /environments\.testnet\.pinned\.payTo is still the template's placeholder/);
});

test("on mainnet without OZ_API_KEY, the seller refuses", () => {
  const run = start({ X402_NETWORK: "stellar:pubnet" });
  assert.equal(run.status, 2);
  assert.match(run.stderr, /OZ_API_KEY/);
});

test("an unknown network is refused", () => {
  const run = start({ X402_NETWORK: "stellar:mainnet" });
  assert.equal(run.status, 2);
  assert.match(run.stderr, /X402_NETWORK/);
});

test("the API key never appears in what the seller prints", () => {
  const key = "test-key-value-that-must-not-print-1234";
  const run = start({ X402_NETWORK: "stellar:pubnet", OZ_API_KEY: key });
  assert.equal(run.status, 2);
  assert.match(run.stderr, /environments\.mainnet\.pinned\.payTo/);
  assert.ok(!run.stdout.includes(key) && !run.stderr.includes(key));
});

test("a config that is not JSON is refused", () => {
  const config = path.join(folder, "wasit.config.json");
  const saved = fs.readFileSync(config, "utf8");
  fs.writeFileSync(config, "{ not json");
  try {
    const run = start({});
    assert.equal(run.status, 2);
    assert.match(run.stderr, /not valid JSON/);
  } finally {
    fs.writeFileSync(config, saved);
  }
});

// On Vercel an idle instance is frozen right after it starts. A second /supported call was cut off there, and the first
// buyer after a quiet period got a 502.
test("the seller asks /supported once, so the first request does not depend on a second answer", async () => {
  const config = path.join(folder, "wasit.config.json");
  const saved = fs.readFileSync(config, "utf8");
  fs.writeFileSync(config, saved.replaceAll(PLACEHOLDER_PAY_TO, "GCHNLRAG776LHW3PUMWKDB7WCFORRS3X3C3COEUO24Z2E6GLEEIVPQSW"));
  fs.writeFileSync(
    path.join(folder, "facilitator.mjs"),
    `let calls = 0;
globalThis.fetch = async (url) => {
  if (!String(url).endsWith("/supported") || ++calls > 1) throw new DOMException("timed out", "TimeoutError");
  return Response.json({ kinds: [{ x402Version: 2, scheme: "exact", network: "stellar:testnet", extra: { areFeesSponsored: true } }], extensions: [], signers: {} });
};`,
  );
  const env = { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, PORT: "4498" };
  const seller = spawn(process.execPath, ["--import", "./facilitator.mjs", "server.mjs"], { cwd: folder, env });
  try {
    let output = "";
    await new Promise((resolve, reject) => {
      const read = (chunk) => (output += chunk).includes("seller ready") && resolve();
      seller.stdout.on("data", read);
      seller.stderr.on("data", read);
      seller.on("exit", () => reject(new Error(output)));
    });
    const res = await fetch("http://127.0.0.1:4498/paid", { method: "POST" });
    assert.equal(res.status, 402);
    assert.ok(res.headers.get("payment-required"));
  } finally {
    const gone = new Promise((resolve) => seller.on("exit", resolve));
    seller.kill();
    await gone;
    fs.writeFileSync(config, saved);
  }
});
