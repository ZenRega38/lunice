const HORIZON = "https://horizon.stellar.org";
const EXAMPLE_TX = "4ef50abcafe27312aec5f7697bdce7fd89dd8c7a4d8a68a78fe58c2f0d87df7f";
const USDC_DECIMALS = 7;
const EXAMPLE_FALLBACK = {
  ok: true,
  ledger: 66106173,
  closedAt: "2026-12-21T03:04:08Z",
  transfers: [
    { from: "GBOT34TBVIIOXU3YIWU4ZA7H44EIXTUCHMNB6J5QMRKSU3M4R3HCDPLR", to: "CA6PUJLBYKZKUEKLZJMKBZLEKP2OTHANDEOWSFF44FTSYLKQPIICCJBE", amount: "140.6630321", asset: "USDC" },
    { from: "CA6PUJLBYKZKUEKLZJMKBZLEKP2OTHANDEOWSFF44FTSYLKQPIICCJBE", to: "GBOT34TBVIIOXU3YIWU4ZA7H44EIXTUCHMNB6J5QMRKSU3M4R3HCDPLR", amount: "1224.7693123", asset: "XLM" },
  ],
};
const BARS = 40;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

const $ = (id) => document.getElementById(id);
const short = (s, a = 4, b = 4) => (s && s.length > a + b + 1 ? `${s.slice(0, a)}…${s.slice(-b)}` : s ?? "");
const fmtTime = (iso) => new Date(iso).toISOString().replace("T", " ").slice(0, 19) + " UTC";
const fmtNum = (n, d = 0) => Number(n).toLocaleString("en-US", { maximumFractionDigits: d });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let lenis;
window.addEventListener("load", () => {
  if (calm || !window.Lenis) return;
  lenis = new window.Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true });
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  document.querySelectorAll('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      const target = document.querySelector(a.getAttribute("href"));
      if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -80 }); }
    }),
  );
});

const top = $("top");
const heroCopy = document.querySelector(".hero-copy");
const field = $("field");
const oneColumn = matchMedia("(max-width: 860px)"); // the receipt is under the hero text there, so the text drifts up, away from it
function onScroll() {
  const y = window.scrollY;
  top.classList.toggle("scrolled", y > 24);
  if (!calm && y < innerHeight * 1.2) {
    heroCopy.style.transform = `translateY(${y * (oneColumn.matches ? -0.14 : 0.12)}px)`;
    field.style.opacity = String(Math.max(0, 1 - y / (innerHeight * 0.9)));
  }
}
addEventListener("scroll", onScroll, { passive: true });
onScroll();

const burger = $("burger");
const menu = $("menu");
const page = document.querySelectorAll("main, .foot");
function setMenu(open) {
  document.body.classList.toggle("menu-open", open);
  burger.setAttribute("aria-expanded", String(open));
  page.forEach((el) => { el.inert = open; });
  if (open) lenis?.stop();
  else lenis?.start();
}
const menuIsOpen = () => burger.getAttribute("aria-expanded") === "true";
burger.addEventListener("click", () => setMenu(!menuIsOpen()));
// Capture: the menu must close, and Lenis start again, before the link's own click handler scrolls.
menu.addEventListener("click", () => setMenu(false), { capture: true });
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menuIsOpen()) { setMenu(false); burger.focus(); }
});
matchMedia("(max-width: 860px)").addEventListener("change", (e) => { if (!e.matches) setMenu(false); });

// The round i buttons. The browser opens and closes the boxes on click; this puts each box by its button and adds hover.
document.querySelectorAll(".tip").forEach((tip) => {
  const box = $(tip.getAttribute("popovertarget"));
  if (!box.showPopover) return;
  let hovered = false;
  let timer;
  const place = () => {
    const at = tip.getBoundingClientRect();
    const left = at.left + at.width / 2 - box.offsetWidth / 2;
    const below = at.bottom + 10;
    box.style.left = `${Math.max(16, Math.min(left, document.documentElement.clientWidth - box.offsetWidth - 16))}px`;
    box.style.top = `${below + box.offsetHeight > innerHeight - 8 ? Math.max(8, at.top - 10 - box.offsetHeight) : below}px`;
  };
  const enter = (e) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(timer);
    if (!box.matches(":popover-open")) { hovered = true; box.showPopover(); place(); }
  };
  const leave = (e) => {
    if (e.pointerType === "mouse" && hovered) timer = setTimeout(() => box.hidePopover(), 160);
  };
  [tip, box].forEach((el) => { el.addEventListener("pointerenter", enter); el.addEventListener("pointerleave", leave); });
  // A click on a box that hover opened keeps it open.
  tip.addEventListener("click", (e) => { if (hovered) { e.preventDefault(); hovered = false; } });
  box.addEventListener("toggle", (e) => {
    const open = e.newState === "open";
    tip.toggleAttribute("data-open", open);
    if (open) place();
    else hovered = false;
  });
  addEventListener("scroll", () => { if (box.matches(":popover-open")) box.hidePopover(); }, { passive: true });
});

const revealer = new IntersectionObserver(
  (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); revealer.unobserve(e.target); } }),
  { rootMargin: "0px 0px -12% 0px" },
);
document.querySelectorAll("[data-reveal]").forEach((el, i) => {
  el.style.setProperty("--rd", `${(i % 3) * 90}ms`);
  revealer.observe(el);
});
document.querySelectorAll(".foot-word span").forEach((s, i) => s.style.setProperty("--i", i));
revealer.observe($("foot"));

if (!calm && matchMedia("(pointer: fine)").matches) {
  document.querySelectorAll(".magnetic").forEach((b) => {
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
    });
    b.addEventListener("pointerleave", () => (b.style.transform = ""));
  });
}

const ripples = [];
function startField() {
  const ctx = field.getContext("2d");
  let w, h, dpr, running = true;
  const COLS = 64, ROWS = 34;
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = field.clientWidth; h = field.clientHeight;
    field.width = w * dpr; field.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size();
  addEventListener("resize", size);
  new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running) requestAnimationFrame(draw); }).observe(field);

  function draw(t) {
    if (!running) return;
    ctx.clearRect(0, 0, w, h);
    const time = t / 1000;
    const horizon = h * 0.34, cx = w * 0.62;
    for (let r = 0; r < ROWS; r++) {
      const z = ((r + time * 0.55) % ROWS) / ROWS;
      const persp = 0.08 + z * z * 1.6;
      for (let c = 0; c < COLS; c++) {
        const gx = (c / (COLS - 1) - 0.5) * 2;
        const wx = gx * 3, wz = (1 - z) * 6;
        let y = Math.sin(wx * 1.3 + time * 0.7) * 0.06 + Math.cos(wz * 1.1 - time * 0.5) * 0.06;
        for (const rp of ripples) {
          const d = Math.hypot(wx, wz - 2.2) - (time - rp.t) * 2.4;
          y += Math.exp(-d * d * 3) * 0.35 * Math.max(0, 1 - (time - rp.t) / 3.5);
        }
        const sx = cx + gx * w * 0.9 * persp;
        const sy = horizon + (0.55 - y) * h * 0.55 * persp;
        if (sx < -10 || sx > w + 10 || sy > h + 10) continue;
        const lift = Math.min(1, Math.max(0, y * 3));
        const a = Math.min(1, z * 1.3) * (0.32 + lift * 0.6);
        ctx.fillStyle = lift > 0.25 ? `rgba(255,90,54,${a})` : `rgba(237,235,228,${a})`;
        const s = 0.9 + persp * 1.4;
        ctx.fillRect(sx - s / 2, sy - s / 2, s, s);
      }
    }
    while (ripples.length && time - ripples[0].t > 4) ripples.shift();
    requestAnimationFrame(draw);
  }
  requestAnimationFrame((t) => { draw(t); });
  return (tNow) => ripples.push({ t: tNow / 1000 });
}
const ripple = calm ? () => {} : startField();

const ledgers = [];
let lastSeq = 0;
function onLedger(rec, isNew) {
  if (rec.sequence <= lastSeq) return;
  lastSeq = rec.sequence;
  ledgers.push(rec);
  while (ledgers.length > BARS) ledgers.shift();
  const seq = $("ledger-seq");
  seq.textContent = fmtNum(rec.sequence);
  if (isNew) { seq.classList.remove("tick"); void seq.offsetWidth; seq.classList.add("tick"); ripple(performance.now()); }
  $("s-ops").textContent = fmtNum(rec.operation_count);
  $("s-tx").textContent = fmtNum(rec.successful_transaction_count);
  if (ledgers.length > 2) {
    const a = Date.parse(ledgers[0].closed_at), b = Date.parse(ledgers.at(-1).closed_at);
    $("s-close").textContent = ((b - a) / 1000 / (ledgers.length - 1)).toFixed(1);
  }
  drawChart(isNew);
}
function drawChart(isNew) {
  const max = Math.max(...ledgers.map((l) => l.operation_count), 1);
  $("chart").innerHTML = ledgers
    .map((l, i) => {
      const h = Math.max(2, (l.operation_count / max) * 100);
      const o = 0.18 + (i / ledgers.length) * 0.6;
      const cls = isNew && i === ledgers.length - 1 ? ' class="new"' : "";
      return `<i${cls} style="--h:${h}%;--o:${o}" title="ledger ${l.sequence}: ${l.operation_count} ops"></i>`;
    })
    .join("");
  $("chart-max").textContent = `peak ${fmtNum(max)} ops`;
}
setInterval(() => {
  const last = ledgers.at(-1);
  if (last) $("ledger-age").textContent = `closed ${Math.max(0, Math.round((Date.now() - Date.parse(last.closed_at)) / 1000))}s ago`;
}, 1000);

async function startLedgers() {
  try {
    const recent = await fetch(`${HORIZON}/ledgers?order=desc&limit=${BARS}`).then((r) => r.json());
    recent._embedded.records.reverse().forEach((r) => onLedger(r, false));
  } catch { $("ledger-age").textContent = "Horizon unreachable"; }
  try {
    const es = new EventSource(`${HORIZON}/ledgers?cursor=now`);
    es.onmessage = (e) => { try { const r = JSON.parse(e.data); if (r.sequence) onLedger(r, true); } catch {} };
    es.onerror = () => { es.close(); poll(); };
  } catch { poll(); }
}
function poll() {
  setInterval(async () => {
    try { const r = (await fetch(`${HORIZON}/ledgers?order=desc&limit=1`).then((x) => x.json()))._embedded.records[0]; onLedger(r, true); } catch {}
  }, 5000);
}
startLedgers();

function drawBarcode(hash) {
  const svg = $("barcode");
  let x = 0, i = 0;
  const bars = [];
  for (const ch of hash) {
    const v = parseInt(ch, 16), bw = 1 + (v & 3);
    bars.push(`<rect style="--i:${i++}" x="${x}" y="0" width="${bw}" height="56" fill="currentColor"/>`);
    x += bw + 1 + (v >> 2);
  }
  svg.setAttribute("viewBox", `0 0 ${x} 56`);
  svg.innerHTML = bars.join("");
}
async function loadExample() {
  $("r-hash").textContent = short(EXAMPLE_TX, 6, 6);
  drawBarcode(EXAMPLE_TX);
  let receipt = EXAMPLE_FALLBACK;
  try {
    const get = (path) => fetch(`${HORIZON}${path}`).then((r) => (r.ok ? r.json() : Promise.reject(r.status)));
    const [tx, ops] = await Promise.all([get(`/transactions/${EXAMPLE_TX}`), get(`/transactions/${EXAMPLE_TX}/operations?limit=50`)]);
    const transfers = [];
    for (const op of ops._embedded.records) {
      for (const c of op.asset_balance_changes ?? []) if (c.type === "transfer") transfers.push({ ...c, asset: c.asset_code ?? "XLM" });
      if (op.type === "payment") transfers.push({ from: op.from, to: op.to, amount: op.amount, asset: op.asset_code ?? "XLM" });
    }
    receipt = { ok: tx.successful === true, ledger: tx.ledger, closedAt: tx.created_at, transfers };
  } catch {}
  const ok = receipt.ok;
  $("r-ledger").textContent = fmtNum(receipt.ledger);
  $("r-closed").textContent = fmtTime(receipt.closedAt);
  $("r-transfers").innerHTML = receipt.transfers
    .map((t) => `<li class="p"><span class="t-amt">${fmtNum(t.amount, 7)}<small>${t.asset}</small></span><span class="t-path"><b>${short(t.from)}</b> → <b>${short(t.to)}</b></span></li>`)
    .join("");
  $("r-status").textContent = ok ? "PAID" : "FAILED";
  $("r-status").className = `r-status ${ok ? "ok" : "bad"}`;
  await wait(calm ? 0 : 900);
  for (const el of document.querySelectorAll(".receipt .p")) {
    el.classList.add("on");
    if (el.id === "barcode") el.classList.add("on");
    await wait(calm ? 0 : 110);
  }
  if (ok) {
    await wait(calm ? 0 : 350);
    $("stamp").classList.add("down");
    if (!calm) $("receipt").classList.add("shake");
  }
}
loadExample();

const DIAGRAMS = [
  { svg: $("diagram"), at: (n) => `translateY(${[60, 200, 330, 460][n]}px)` },
  { svg: $("diagram-h"), at: (n) => `translateX(${[24, 128, 232, 336][n]}px)` },
];
const STEPS = [
  { path: [0, 1], color: "", label: "POST /paid" },
  { path: [1, 0], color: "red", label: "402 + terms" },
  { path: [0, 1, 2, 3], color: "", label: "signed $0.01" },
  { path: [3, 1, 0], color: "", label: "200 receipt" },
];
let packetAnims = [];
function setStep(i) {
  document.querySelectorAll(".step").forEach((s) => s.classList.toggle("active", Number(s.dataset.step) === i));
  const { path, color, label } = STEPS[i];
  $("step-label").textContent = label;
  packetAnims.forEach((a) => a.cancel());
  packetAnims = DIAGRAMS.map(({ svg, at }) => {
    svg.querySelectorAll(".node").forEach((n) => n.classList.toggle("lit", path.includes(Number(n.dataset.n))));
    svg.querySelectorAll(".edges line").forEach((l, k) => {
      l.classList.toggle("lit", path.some((n, j) => j > 0 && Math.min(n, path[j - 1]) === k && Math.abs(n - path[j - 1]) === 1));
    });
    const packet = svg.querySelector(".packet");
    packet.setAttribute("class", `packet ${color}`);
    if (calm) return { cancel() {} };
    const frames = path.map((n, j) => ({ transform: at(n), opacity: j === 0 ? 0 : 1 }));
    frames.push({ transform: at(path.at(-1)), opacity: 0 });
    frames.forEach((f, j) => (f.offset = j / (frames.length - 1)));
    return packet.animate(frames, { duration: 900 * path.length, iterations: Infinity, easing: "cubic-bezier(0.65,0,0.35,1)" });
  });
}
const stepWatch = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.isIntersecting && setStep(Number(e.target.dataset.step))),
  { rootMargin: "-45% 0px -45% 0px" },
);
document.querySelectorAll(".step").forEach((s) => stepWatch.observe(s));
setStep(0);

async function askBill() {
  const btn = $("ask-bill");
  btn.setAttribute("aria-busy", "true");
  try {
    const res = await fetch("/paid", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ tx: EXAMPLE_TX }) });
    const header = res.headers.get("payment-required");
    if (res.status !== 402 || !header) throw new Error(`got ${res.status}`);
    const bill = JSON.parse(atob(header));
    const offer = bill.accepts[0];
    const usd = Number(offer.amount) / 10 ** USDC_DECIMALS;
    const rows = [
      ["status", "402 Payment Required"],
      ["x402Version", bill.x402Version],
      ["scheme", offer.scheme],
      ["network", offer.network],
      ["amount", `${offer.amount} = ${usd.toFixed(2)} USDC`],
      ["asset", short(offer.asset, 6, 6)],
      ["payTo", short(offer.payTo, 6, 6)],
      ["maxTimeoutSeconds", offer.maxTimeoutSeconds],
    ];
    $("bill-rows").innerHTML = rows.map(([k, v], i) => `<div class="row" style="--i:${i}"><dt>${k}</dt><dd>${v}</dd></div>`).join("");
    $("bill-status").textContent = `Fetched from this server at ${new Date().toLocaleTimeString()}.`;
    btn.textContent = "Ask again";
  } catch (error) {
    $("bill-status").textContent = `The seller did not answer with a 402 (${error.message}). Start it and try again.`;
  } finally {
    btn.removeAttribute("aria-busy");
  }
}
$("ask-bill").addEventListener("click", askBill);

document.querySelectorAll("[data-copy]").forEach((btn) =>
  btn.addEventListener("click", async () => {
    const text = $(btn.dataset.copy).innerText;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = Object.assign(document.createElement("textarea"), { value: text });
      document.body.append(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    btn.textContent = "copied";
    btn.classList.add("done");
    setTimeout(() => { btn.textContent = "copy"; btn.classList.remove("done"); }, 1600);
  }),
);


function startMoon(canvas) {
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const unit = (v) => { const l = Math.hypot(...v); return v.map((c) => c / l); };
  const light = unit([-0.86, 0.34, -0.3]);
  let seed = 7;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const spot = (v, size, depth, dentBoost = 1) => ({ v, size, depth, dentBoost, near: Math.cos(size * 1.4) });
  const fromLatLon = (lat, lon) => [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
  const spots = [spot(fromLatLon(0.35, 0.4), 0.42, 0.72), spot(fromLatLon(-0.3, 2.3), 0.5, 0.74), spot(fromLatLon(0.1, 4.2), 0.36, 0.76)];
  for (let i = 0; i < 22; i++) spots.push(spot(fromLatLon(Math.asin(rnd() * 1.8 - 0.9), rnd() * TAU), 0.06 + rnd() * 0.16, 0.45 + rnd() * 0.3));
  const terrain = (b) =>
    0.5 + 0.22 * Math.sin(4.1 * b[0] + 1.3) * Math.cos(3.7 * b[1] - 0.4) + 0.16 * Math.sin(6.3 * b[2] + 3.1 * b[0] + 2.2) + 0.12 * Math.cos(9.1 * b[1] + 5.3 * b[2]);

  let size, dpr, angle = 0, last = 0, running = false;
  let scale = 1, hover = false, shake = 0, wave = null;
  const rocks = [], debris = [];

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    size = canvas.clientWidth;
    canvas.width = canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const geometry = () => ({ c: size / 2, R: size * 0.3 * scale });

  function texture(b) {
    let f = 0.78 + 0.44 * terrain(b), dent = 0;
    for (const s of spots) {
      const dot = b[0] * s.v[0] + b[1] * s.v[1] + b[2] * s.v[2];
      if (dot < s.near) continue;
      const d = Math.acos(Math.min(1, dot)) / s.size;
      if (d < 1) {
        f *= s.depth + (1 - s.depth) * d * d * d;
        dent = Math.max(dent, (1 - d) * s.dentBoost);
      } else if (d < 1.4) f *= 1 + 0.16 * (1 - Math.abs(d - 1.18) / 0.22);
    }
    return { f, dent };
  }

  function toBody(nx, ny, nz) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    return [nx * ca - nz * sa, ny, nx * sa + nz * ca];
  }

  function drawMoon(now) {
    const { c, R } = geometry();
    const step = (R * 2) / 31;
    const ox = shake ? Math.sin(now / 18) * shake : 0;
    const oy = shake ? Math.cos(now / 23) * shake : 0;
    for (let row = 0; row * step * 0.866 < size; row++) {
      const y = row * step * 0.866;
      if (Math.abs(y - c) > R + step) continue;
      for (let col = 0; col * step < size + step; col++) {
        const x = col * step + (row % 2 ? step / 2 : 0);
        const nx = (x - c) / R, ny = (y - c) / R, rr = nx * nx + ny * ny;
        if (rr > 0.985) continue;
        const nz = Math.sqrt(1 - rr);
        const lit = Math.max(0, nx * light[0] + ny * light[1] + nz * light[2]);
        const body = toBody(nx, ny, nz);
        const { f, dent } = texture(body);
        if (rr > 0.985 - 0.05 * (terrain(body) - 0.5) - 0.16 * Math.min(1, dent)) continue;
        const rim = 0.6 + 0.4 * Math.min(1, (1 - Math.sqrt(rr)) * 9);
        let r = step * (0.25 + 0.27 * Math.pow(Math.min(1, lit * 2.2), 0.7)) * rim * f;
        let a = 0.55 + 0.45 * Math.min(1, lit * 8);
        if (wave) {
          const k = (now - wave.t) / 700, d = Math.hypot(x - wave.x, y - wave.y) / R;
          const band = Math.exp(-((d - k * 1.6) ** 2) * 40) * (1 - k);
          if (band > 0) { r *= 1 + 0.9 * band; a = Math.min(1, a + band); }
        }
        if (r < 0.2) continue;
        ctx.fillStyle = `rgba(255,90,54,${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x + ox, y + oy, r, 0, TAU);
        ctx.fill();
      }
    }
  }

  function launch(tx, ty) {
    const { c } = geometry();
    const from = Math.atan2(ty - c, tx - c) + (rnd() < 0.5 ? -1 : 1) * (1.6 + rnd() * 1.2);
    const shape = Array.from({ length: 7 }, () => [(rnd() - 0.5) * 2, (rnd() - 0.5) * 2, 0.6 + rnd() * 0.8]);
    rocks.push({ t: performance.now(), dur: 1100 + rnd() * 400, from, r0: size * 0.62, tx, ty, shape, trail: [] });
  }

  function stepRocks(now) {
    const { c, R } = geometry();
    for (let i = rocks.length - 1; i >= 0; i--) {
      const k = rocks[i];
      const p = Math.min(1, (now - k.t) / k.dur);
      const s = p * p * (1.6 - 0.6 * p);
      const toA = Math.atan2(k.ty - c, k.tx - c), toR = Math.hypot(k.tx - c, k.ty - c);
      const dA = Math.atan2(Math.sin(toA - k.from), Math.cos(toA - k.from));
      const ang = k.from + dA * s, rad = k.r0 + (toR - k.r0) * s;
      const x = c + Math.cos(ang) * rad, y = c + Math.sin(ang) * rad;
      k.trail.push([x, y]);
      if (k.trail.length > 16) k.trail.shift();
      k.trail.forEach(([tx, ty], j) => {
        ctx.fillStyle = `rgba(255,90,54,${((j / k.trail.length) * 0.5).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(tx, ty, 0.6 + (j / k.trail.length) * 1.4, 0, TAU);
        ctx.fill();
      });
      ctx.fillStyle = "#ff5a36";
      for (const [dx, dy, r] of k.shape) {
        ctx.beginPath();
        ctx.arc(x + dx * 2.2, y + dy * 2.2, r * 1.6, 0, TAU);
        ctx.fill();
      }
      if (p >= 1) {
        impact(k.tx, k.ty, now, c, R);
        rocks.splice(i, 1);
      }
    }
  }

  function impact(x, y, now, c, R) {
    const nx = (x - c) / R, ny = (y - c) / R;
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    spots.push(spot(unit(toBody(nx, ny, nz)), 0.13 + rnd() * 0.09, 0.18 + rnd() * 0.15, 1.4));
    shake = 5;
    wave = { t: now, x, y };
    const out = Math.atan2(y - c, x - c);
    for (let i = 0; i < 22; i++) {
      const a = out + (rnd() - 0.5) * 2.2, v = 0.4 + rnd() * 1.6;
      debris.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 0.6 + rnd() * 1.8, life: 1, decay: 0.004 + rnd() * 0.006 });
    }
  }

  function stepDebris() {
    const { c } = geometry();
    for (let i = debris.length - 1; i >= 0; i--) {
      const d = debris[i];
      const dx = c - d.x, dy = c - d.y, dist = Math.hypot(dx, dy) || 1;
      const g = 18 / (dist * dist);
      d.vx = (d.vx + (dx / dist) * g) * 0.992;
      d.vy = (d.vy + (dy / dist) * g) * 0.992;
      d.x += d.vx;
      d.y += d.vy;
      d.life -= d.decay;
      if (d.life <= 0) {
        debris.splice(i, 1);
        continue;
      }
      ctx.fillStyle = `rgba(255,90,54,${(d.life * 0.85).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, TAU);
      ctx.fill();
    }
  }

  function render(now) {
    scale += ((hover ? 1.14 : 1) - scale) * 0.08;
    shake *= 0.9;
    if (shake < 0.05) shake = 0;
    if (wave && now - wave.t > 700) wave = null;
    ctx.clearRect(0, 0, size, size);
    drawMoon(now);
    stepDebris();
    stepRocks(now);
  }

  function frame(t) {
    if (!running) return;
    if (last && !calm) angle += ((t - last) / 1000) * (TAU / 40);
    last = t;
    render(t);
    requestAnimationFrame(frame);
  }

  resize();
  render(performance.now());
  addEventListener("resize", () => {
    resize();
    render(performance.now());
  });
  canvas.addEventListener("pointerenter", () => (hover = true));
  canvas.addEventListener("pointerleave", () => (hover = false));
  canvas.addEventListener("click", (e) => {
    const box = canvas.getBoundingClientRect();
    let x = e.clientX - box.left, y = e.clientY - box.top;
    const { c, R } = geometry();
    const d = Math.hypot(x - c, y - c);
    if (d > R * 0.96) {
      x = c + ((x - c) / d) * R * 0.9;
      y = c + ((y - c) / d) * R * 0.9;
    }
    if (calm) {
      impact(x, y, performance.now(), c, R);
      render(performance.now());
      return;
    }
    launch(x, y);
  });
  new IntersectionObserver(([e]) => {
    running = e.isIntersecting;
    last = 0;
    if (running) requestAnimationFrame(frame);
  }).observe(canvas);
}
startMoon($("foot-moon"));
