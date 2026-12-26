export const HORIZON = {
  "stellar:pubnet": "https://horizon.stellar.org",
  "stellar:testnet": "https://horizon-testnet.stellar.org",
};
const EXPLORER = { "stellar:pubnet": "public", "stellar:testnet": "testnet" };
export const HASH = /^[0-9a-f]{64}$/i;

// The letterhead a service can put on a receipt page: its name, and its site as a bare host name.
// No control or direction-changing characters, which could make a name read as something else.
export const BRAND = /^(?=.*\S)[^\p{C}\p{Zl}\p{Zp}]{1,40}$/u;
export const SITE = /^(?=.{4,80}$)([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z0-9]$/;

export class HorizonUnavailable extends Error {}

const cache = new Map();

async function getJson(url, fetchImpl, timeoutMs) {
  let res;
  try {
    res = await fetchImpl(url, { signal: AbortSignal.timeout(timeoutMs), headers: { accept: "application/json" } });
  } catch (error) {
    throw new HorizonUnavailable(`Horizon did not answer (${error.name})`);
  }
  if (res.status === 404) return null;
  if (!res.ok) throw new HorizonUnavailable(`Horizon answered ${res.status}`);
  return res.json();
}

export function transfersOf(operations) {
  const out = [];
  for (const op of operations) {
    if (op.type === "payment" || op.type === "path_payment_strict_send" || op.type === "path_payment_strict_receive") {
      out.push({ from: op.from, to: op.to, amount: op.amount, asset: assetName(op) });
    }
    if (op.type === "create_account") {
      out.push({ from: op.funder, to: op.account, amount: op.starting_balance, asset: "XLM" });
    }
    for (const c of op.asset_balance_changes ?? []) {
      if (c.type === "transfer") out.push({ from: c.from, to: c.to, amount: c.amount, asset: assetName(c) });
    }
  }
  return out;
}

function assetName(x) {
  if (x.asset_type === "native") return "XLM";
  return x.asset_issuer ? `${x.asset_code}:${x.asset_issuer}` : x.asset_code ?? "XLM";
}

const SUMMARY = {
  en: {
    PAID: (r) => `Paid. Ledger ${r.ledger} recorded ${describe(r.transfers, "and")} at ${r.closedAt}.`,
    FAILED: (r) => `Not paid. The transaction reached ledger ${r.ledger} but failed, so nothing moved.`,
    NOT_FOUND: () => "Not found. This network has no transaction with this hash.",
  },
  id: {
    PAID: (r) => `Lunas. Ledger ${r.ledger} mencatat ${describe(r.transfers, "dan")} pada ${r.closedAt}.`,
    FAILED: (r) => `Belum lunas. Transaksi masuk ledger ${r.ledger} tetapi gagal, jadi tidak ada dana yang berpindah.`,
    NOT_FOUND: () => "Tidak ditemukan. Jaringan ini tidak punya transaksi dengan hash tersebut.",
  },
};

function describe(transfers, and) {
  if (transfers.length === 0) return and === "dan" ? "transaksi tanpa transfer" : "a transaction with no transfer";
  const parts = transfers.slice(0, 3).map((t) => `${t.amount} ${t.asset.split(":")[0]}`);
  const more = transfers.length > 3 ? ` (+${transfers.length - 3})` : "";
  return parts.join(`, `).replace(/, ([^,]*)$/, ` ${and} $1`) + more;
}

export async function receiptFor(hash, network, { lang = "en", fetchImpl = fetch, timeoutMs = 8000, horizon } = {}) {
  const key = `${network}:${hash}`;
  const base = horizon ?? HORIZON[network];
  let found = cache.get(key);
  if (!found) {
    const tx = await getJson(`${base}/transactions/${hash}`, fetchImpl, timeoutMs);
    if (tx) {
      const ops = await getJson(`${base}/transactions/${hash}/operations?limit=200`, fetchImpl, timeoutMs);
      found = {
        status: tx.successful ? "PAID" : "FAILED",
        ledger: tx.ledger,
        closedAt: tx.created_at,
        memo: tx.memo ?? null,
        source: tx.source_account,
        fee: tx.fee_charged,
        transfers: tx.successful ? transfersOf(ops?._embedded?.records ?? []) : [],
      };
      cache.set(key, found);
      if (cache.size > 500) cache.delete(cache.keys().next().value);
    }
  }
  const r = found ?? { status: "NOT_FOUND", ledger: null, closedAt: null, memo: null, source: null, fee: null, transfers: [] };
  const words = SUMMARY[lang] ?? SUMMARY.en;
  return {
    status: r.status,
    network,
    hash: hash.toLowerCase(),
    ledger: r.ledger,
    closedAt: r.closedAt,
    source: r.source,
    fee: r.fee,
    memo: r.memo,
    transfers: r.transfers,
    explorer: r.status === "NOT_FOUND" ? null : `https://stellar.expert/explorer/${EXPLORER[network]}/tx/${hash.toLowerCase()}`,
    summary: words[r.status](r),
  };
}
