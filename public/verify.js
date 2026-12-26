// /verify/<hash>?lang=en|id: did this payment land? One verdict that fills the screen, then the receipt under it.
// brand=<name> and site=<host> put a service's own name at the top.
// The payment is read from the ledger here, by the same code as the paid route, so a link cannot make one up.
// It can carry any name, though: the receipt says that Lunice did not check it.
// Nothing is stored: the ledger is the record, and the PDF is made by the browser when someone asks for it.
import { BRAND, HASH, SITE, receiptFor } from "/receipt.mjs";
import qrcode from "/qrcode.mjs";

const CIRCLE = {
  "stellar:pubnet": "USDC:GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN",
  "stellar:testnet": "USDC:GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5",
};
const WORDS = {
  en: {
    other: "Bahasa Indonesia", save: "Preview or save as PDF", sub: "Payment receipt", more: "See the details",
    checking: "Checking…", valid: "Transaction valid", invalid: "Transaction invalid", unverified: "Not verified yet",
    verified: "Verified by Lunice", checked: "Checked by Lunice", reading: "Reading the Stellar ledger.",
    PAID: "PAID", FAILED: "FAILED", NOT_FOUND: "NOT FOUND",
    failed: "The transaction reached the ledger but failed. No money moved.",
    missing: "Stellar has no transaction with this ID. If it was sent a moment ago, reload in a few seconds.",
    testnet: "Test network. This is not real money.",
    time: "Time", ledger: "Ledger", memo: "Memo", network: "Network", transfer: "Transfer", amount: "Amount", from: "From", to: "To",
    issuer: "Issued by", circle: "Circle (official USDC)", unofficial: "This is not Circle's USDC.",
    several: (n) => `${n} transfers`, none: "No transfer", id: "Lunice verification ID", scan: "Scan or click to verify",
    note: "Opens this receipt on Lunice, read again from the Stellar ledger.", explorer: "See it on StellarExpert",
    powered: "Powered by", unchecked: (name) => `The name "${name}" was set by whoever made this link. Lunice checks the payment, not the name.`,
    badLink: "The ID in this link is not a Stellar transaction ID.", down: "The ledger could not be read, so this says nothing about the payment. Reload to try again.",
  },
  id: {
    other: "English", save: "Preview atau simpan PDF", sub: "Struk pembayaran", more: "Lihat detail",
    checking: "Memeriksa…", valid: "Transaksi valid", invalid: "Transaksi tidak valid", unverified: "Belum terverifikasi",
    verified: "Diverifikasi oleh Lunice", checked: "Diperiksa oleh Lunice", reading: "Sedang membaca ledger Stellar.",
    PAID: "LUNAS", FAILED: "GAGAL", NOT_FOUND: "TIDAK DITEMUKAN",
    failed: "Transaksi tercatat tetapi gagal. Tidak ada uang yang berpindah.",
    missing: "Stellar tidak punya transaksi dengan ID ini. Kalau baru saja dikirim, muat ulang beberapa detik lagi.",
    testnet: "Jaringan uji coba. Ini bukan uang sungguhan.",
    time: "Waktu", ledger: "Ledger", memo: "Memo", network: "Jaringan", transfer: "Transfer", amount: "Jumlah", from: "Dari", to: "Ke",
    issuer: "Penerbit", circle: "Circle (USDC resmi)", unofficial: "Ini bukan USDC dari Circle.",
    several: (n) => `${n} transfer`, none: "Tanpa transfer", id: "ID verifikasi Lunice", scan: "Scan atau klik untuk verifikasi",
    note: "Membuka struk ini di Lunice, dibaca ulang dari ledger Stellar.", explorer: "Lihat di StellarExpert",
    powered: "Powered by", unchecked: (name) => `Nama "${name}" diisi oleh pembuat link ini. Lunice memeriksa pembayarannya, bukan namanya.`,
    badLink: "ID di link ini bukan ID transaksi Stellar.", down: "Ledger sedang tidak bisa dibaca, jadi pembayaran ini belum bisa dipastikan. Muat ulang untuk mencoba lagi.",
  },
};

const params = new URLSearchParams(location.search);
const tx = location.pathname.split("/")[2] ?? "";
// A scanned code carries no language, so the phone's own decides.
let lang = (params.get("lang") ?? navigator.language).startsWith("id") ? "id" : "en";
const brand = BRAND.test(params.get("brand") ?? "") ? params.get("brand") : "";
const site = brand && SITE.test(params.get("site") ?? "") ? params.get("site") : "";
let network;
let receipt;
let problem;

const $ = (id) => document.getElementById(id);
const SIGNS = { checking: "", valid: "M14 25l7 7 14-15", invalid: "M16 16l16 16M32 16L16 32", unverified: "M15 24h18" };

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

function qr(text) {
  const code = qrcode(0, "M");
  code.addData(text);
  code.make();
  const n = code.getModuleCount();
  let d = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (code.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", `-4 -4 ${n + 8} ${n + 8}`);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "QR");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", d);
  svg.append(path);
  return svg;
}

const codeOf = (t) => t.asset.split(":")[0];
const isImitation = (t) => codeOf(t).toUpperCase() === "USDC" && t.asset !== CIRCLE[network];

function headline(w) {
  const { transfers } = receipt;
  if (transfers.length === 1) return `${money(transfers[0].amount)} ${codeOf(transfers[0])}`;
  return transfers.length ? w.several(transfers.length) : w.none;
}

function transferSection(t, w, label) {
  const [code, issuer] = t.asset.split(":");
  const official = t.asset === CIRCLE[network];
  const rows = [row(w.amount, `${money(t.amount)} ${code}`)];
  if (issuer) rows.push(row(w.issuer, official ? w.circle : issuer, official ? "" : "long"));
  rows.push(row(w.from, t.from, "long"), row(w.to, t.to, "long"));
  const section = el("section", {}, el("h2", {}, label), el("dl", {}, ...rows));
  if (isImitation(t)) section.append(el("p", { className: "note warn" }, w.unofficial));
  return section;
}

const footer = (w) =>
  el("section", { className: "powered" },
    el("p", {}, `${w.powered} `, el("a", { href: "/" }, "Lunice")),
    el("p", { className: "note" }, w.unchecked(brand)));

function renderVerdict(w) {
  let state = "checking";
  let line = w.reading;
  if (problem === "down") [state, line] = ["unverified", w.down];
  else if (problem) [state, line] = ["invalid", w[problem]];
  else if (receipt?.status === "NOT_FOUND") [state, line] = ["invalid", w.missing];
  else if (receipt?.status === "FAILED") [state, line] = ["invalid", w.failed];
  else if (receipt) [state, line] = ["valid", headline(w)];
  $("verdict").dataset.state = state;
  $("sign").setAttribute("d", SIGNS[state]);
  $("title").textContent = w[state];
  $("by").textContent = { valid: w.verified, invalid: w.checked }[state] ?? "";
  $("line").textContent = line;
  const alerts = [];
  if (network === "stellar:testnet") alerts.push(w.testnet);
  if (receipt?.transfers.some(isImitation)) alerts.push(w.unofficial);
  $("alert").textContent = alerts.join(" ");
  $("alert").hidden = alerts.length === 0;
}

function render() {
  const w = WORDS[lang];
  document.documentElement.lang = lang;
  $("lang").textContent = w.other;
  $("save").textContent = w.save;
  $("more").textContent = w.more;
  renderVerdict(w);
  // Without a transaction on the ledger there is nothing to show under the verdict, and nothing to print.
  const found = Boolean(receipt?.explorer);
  $("more").hidden = $("details").hidden = !found;
  if (!found) return;

  // The print dialog proposes the title as the file name.
  document.title = `${brand || "Lunice"} ${w[receipt.status]} ${receipt.hash.slice(0, 8)}`;
  const header = el("header", {}, el("h2", { className: "name" }, brand || "Lunice"));
  if (site) header.append(el("p", { className: "site" }, site));
  header.append(el("p", { className: "sub" }, w.sub));
  const { transfers } = receipt;
  const total = el("section", { className: "total" });
  if (receipt.status === "PAID") total.append(el("p", { className: "amount" }, headline(w)));
  total.append(el("p", { className: `status ${receipt.status}` }, w[receipt.status]));
  if (receipt.status === "FAILED") total.append(el("p", { className: "note" }, w.failed));
  if (network === "stellar:testnet") total.append(el("p", { className: "testnet" }, w.testnet));

  const facts = [row(w.network, network === "stellar:testnet" ? "Stellar testnet" : "Stellar mainnet")];
  const time = new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-GB", {
    day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit", timeZoneName: "short",
  });
  facts.unshift(row(w.time, time.format(new Date(receipt.closedAt))));
  facts.push(row(w.ledger, String(receipt.ledger)));
  if (receipt.memo) facts.push(row(w.memo, receipt.memo));
  // The bare link: whoever scans a printed receipt gets Lunice's own page, not the name the receipt was made with.
  const verifyUrl = `${location.origin}/verify/${receipt.hash}`;
  facts.push(row(w.id, el("a", { href: verifyUrl }, receipt.hash), "long"));

  $("paper").replaceChildren(
    header,
    total,
    el("section", {}, el("dl", {}, ...facts)),
    ...transfers.map((t, i) => transferSection(t, w, transfers.length > 1 ? `${w.transfer} ${i + 1}` : w.transfer)),
    el("section", { className: "seal" },
      el("a", { className: "qr", href: verifyUrl, title: w.scan }, qr(verifyUrl)),
      el("div", {},
        el("h2", {}, w.scan),
        el("p", { className: "note" }, w.note),
        el("p", { className: "note" }, el("a", { href: receipt.explorer }, w.explorer)))),
    ...(brand ? [footer(w)] : []),
  );
}

$("lang").addEventListener("click", () => {
  lang = lang === "id" ? "en" : "id";
  params.set("lang", lang);
  history.replaceState(null, "", `?${params}`);
  render();
});
$("save").addEventListener("click", () => window.print());

// One PDF page, exactly as large as the receipt. Past the largest page a PDF can have, the browser splits it instead.
const pageSize = document.head.appendChild(document.createElement("style"));
new ResizeObserver(() => {
  if (matchMedia("print").matches) return;
  const { width, height } = $("paper").getBoundingClientRect();
  if (width) pageSize.textContent = height < 14000 ? `@page { size: ${Math.ceil(width)}px ${Math.ceil(height) + 1}px; }` : "";
}).observe($("paper"));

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
