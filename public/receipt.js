// /receipt.html?tx=<hash>&lang=en|id: one receipt, to read or save as a PDF.
// &brand=<name>&site=<host> put a service's own name at the top.
// The payment is read from the ledger here, by the same code as the paid route, so a link cannot make one up.
// It can carry any name, though: the page says that Lunice did not check it.
import { BRAND, HASH, SITE, receiptFor } from "/receipt.mjs";

const CIRCLE = {
  "stellar:pubnet": "USDC:GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN",
  "stellar:testnet": "USDC:GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5",
};
const WORDS = {
  en: {
    other: "Bahasa Indonesia", save: "Save as PDF", sub: "Payment receipt", loading: "Reading the ledger…",
    PAID: "PAID", FAILED: "FAILED", NOT_FOUND: "NOT FOUND",
    failed: "The transaction reached the ledger but failed. No money moved.",
    missing: "This network has no transaction with this hash.",
    testnet: "Test network. This is not real money.",
    time: "Time", ledger: "Ledger", memo: "Memo", network: "Network", transfer: "Transfer", amount: "Amount", from: "From", to: "To",
    issuer: "Issued by", circle: "Circle (official USDC)", unofficial: "This is not Circle's USDC.",
    several: (n) => `${n} transfers`, none: "No transfer", proof: "Proof on the ledger",
    note: "Read from the Stellar ledger when this page was opened. Open the code above to check it on StellarExpert.",
    powered: "Powered by", unchecked: (name) => `The name "${name}" was set by whoever made this link. Lunice checks the payment, not the name.`,
    badLink: "This link has no valid transaction hash.", down: "The ledger could not be read. Reload to try again.",
  },
  id: {
    other: "English", save: "Simpan PDF", sub: "Struk pembayaran", loading: "Membaca ledger…",
    PAID: "LUNAS", FAILED: "GAGAL", NOT_FOUND: "TIDAK DITEMUKAN",
    failed: "Transaksi tercatat tetapi gagal. Tidak ada uang yang berpindah.",
    missing: "Jaringan ini tidak punya transaksi dengan hash tersebut.",
    testnet: "Jaringan uji coba. Ini bukan uang sungguhan.",
    time: "Waktu", ledger: "Ledger", memo: "Memo", network: "Jaringan", transfer: "Transfer", amount: "Jumlah", from: "Dari", to: "Ke",
    issuer: "Penerbit", circle: "Circle (USDC resmi)", unofficial: "Ini bukan USDC dari Circle.",
    several: (n) => `${n} transfer`, none: "Tanpa transfer", proof: "Bukti di blockchain",
    note: "Dibaca dari ledger Stellar saat halaman ini dibuka. Buka kode di atas untuk memeriksanya di StellarExpert.",
    powered: "Powered by", unchecked: (name) => `Nama "${name}" diisi oleh pembuat link ini. Lunice memeriksa pembayarannya, bukan namanya.`,
    badLink: "Link ini tidak berisi hash transaksi yang benar.", down: "Ledger tidak bisa dibaca. Muat ulang untuk mencoba lagi.",
  },
};

const params = new URLSearchParams(location.search);
const tx = params.get("tx") ?? "";
let lang = params.get("lang") === "id" ? "id" : "en";
const brand = BRAND.test(params.get("brand") ?? "") ? params.get("brand") : "";
const site = brand && SITE.test(params.get("site") ?? "") ? params.get("site") : "";
let network;
let receipt;
let problem;

const paper = document.getElementById("paper");
const langButton = document.getElementById("lang");
const saveButton = document.getElementById("save");

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}
const row = (label, value, className = "") => el("div", { className }, el("dt", {}, label), el("dd", {}, value));

// Amounts stay strings: a ledger amount can have more digits than a JavaScript number holds.
function money(amount) {
  const [whole, part = ""] = amount.split(".");
  const decimals = part.replace(/0+$/, "").padEnd(2, "0");
  const [group, point] = lang === "id" ? [".", ","] : [",", "."];
  return whole.replace(/\B(?=(\d{3})+$)/g, group) + point + decimals;
}

function transferSection(t, w, label) {
  const [code, issuer] = t.asset.split(":");
  const official = t.asset === CIRCLE[network];
  const rows = [row(w.amount, `${money(t.amount)} ${code}`)];
  if (issuer) rows.push(row(w.issuer, official ? w.circle : issuer, official ? "" : "long"));
  rows.push(row(w.from, t.from, "long"), row(w.to, t.to, "long"));
  const section = el("section", {}, el("h2", {}, label), el("dl", {}, ...rows));
  if (issuer && !official && code.toUpperCase() === "USDC") section.append(el("p", { className: "note warn" }, w.unofficial));
  return section;
}

const footer = (w) =>
  el("section", { className: "powered" },
    el("p", {}, `${w.powered} `, el("a", { href: "/" }, "Lunice")),
    el("p", { className: "note" }, w.unchecked(brand)));

function render() {
  const w = WORDS[lang];
  document.documentElement.lang = lang;
  langButton.textContent = w.other;
  saveButton.textContent = w.save;
  saveButton.disabled = !receipt?.explorer;
  paper.setAttribute("aria-busy", String(!receipt && !problem));
  const header = el("header", {}, el("h1", {}, brand || "Lunice"));
  if (site) header.append(el("p", { className: "site" }, site));
  header.append(el("p", { className: "sub" }, w.sub));
  if (!receipt) {
    paper.replaceChildren(header, el("section", {}, el("p", {}, problem ? w[problem] : w.loading)));
    return;
  }

  // The print dialog proposes the title as the file name.
  document.title = `${brand || "Lunice"} ${w[receipt.status]} ${receipt.hash.slice(0, 8)}`;
  const { transfers } = receipt;
  const total = el("section", { className: "total" });
  if (receipt.status === "PAID") {
    const only = transfers.length === 1 ? `${money(transfers[0].amount)} ${transfers[0].asset.split(":")[0]}` : "";
    total.append(el("p", { className: "amount" }, only || (transfers.length ? w.several(transfers.length) : w.none)));
  }
  total.append(el("p", { className: `status ${receipt.status}` }, w[receipt.status]));
  if (receipt.status === "FAILED") total.append(el("p", { className: "note" }, w.failed));
  if (receipt.status === "NOT_FOUND") total.append(el("p", { className: "note" }, w.missing));
  if (network === "stellar:testnet") total.append(el("p", { className: "testnet" }, w.testnet));

  const facts = [row(w.network, network === "stellar:testnet" ? "Stellar testnet" : "Stellar mainnet")];
  if (receipt.closedAt) {
    const time = new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-GB", {
      day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit", timeZoneName: "short",
    });
    facts.unshift(row(w.time, time.format(new Date(receipt.closedAt))));
    facts.push(row(w.ledger, String(receipt.ledger)));
  }
  if (receipt.memo) facts.push(row(w.memo, receipt.memo));

  const proof = receipt.explorer
    ? [el("h2", {}, w.proof), el("a", { className: "hash", href: receipt.explorer }, receipt.hash), el("p", { className: "note" }, w.note)]
    : [el("span", { className: "hash" }, receipt.hash)];
  paper.replaceChildren(
    header,
    total,
    el("section", {}, el("dl", {}, ...facts)),
    ...transfers.map((t, i) => transferSection(t, w, transfers.length > 1 ? `${w.transfer} ${i + 1}` : w.transfer)),
    el("section", {}, ...proof),
    ...(brand ? [footer(w)] : []),
  );
}

langButton.addEventListener("click", () => {
  lang = lang === "id" ? "en" : "id";
  params.set("lang", lang);
  history.replaceState(null, "", `?${params}`);
  render();
});
saveButton.addEventListener("click", () => window.print());

render();
if (!HASH.test(tx)) {
  problem = "badLink";
} else {
  try {
    ({ network } = await (await fetch("/health")).json());
    receipt = await receiptFor(tx, network);
  } catch {
    problem = "down";
  }
}
render();
