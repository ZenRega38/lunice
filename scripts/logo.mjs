import fs from "node:fs";

const SIZE = 256;
const C = { x: 128, y: 128, r: 108 };
const BITE = { x: 172, y: 100, r: 92 };
const CRATERS = [
  { x: 72, y: 150, r: 18 },
  { x: 104, y: 196, r: 11 },
  { x: 58, y: 98, r: 9 },
];
const MARIA = [
  { x: 150, y: 84, rx: 30, ry: 20, a: -0.5 },
  { x: 176, y: 150, rx: 24, ry: 32, a: 0.4 },
  { x: 128, y: 52, rx: 16, ry: 10, a: 0.2 },
];
const STEP = 9.2;
const RED = "#ff5a36";

let seed = 20261221;
const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const noise = (x, y) =>
  0.5 + 0.22 * Math.sin(x * 0.047 + 1.3) * Math.cos(y * 0.052 - 0.7) + 0.18 * Math.sin((x + y) * 0.031 + 2.1) + 0.1 * Math.cos((x - y) * 0.083);
const inMare = (x, y) =>
  MARIA.reduce((m, e) => {
    const dx = x - e.x, dy = y - e.y;
    const u = (dx * Math.cos(e.a) + dy * Math.sin(e.a)) / e.rx;
    const v = (-dx * Math.sin(e.a) + dy * Math.cos(e.a)) / e.ry;
    return Math.max(m, Math.max(0, 1 - (u * u + v * v)));
  }, 0);

function shadeDot(x, y, fromCenter) {
  const rim = Math.max(0, 1 - (C.r - fromCenter) / 46);
  const glow = 0.25 + 0.75 * rim * rim;
  const texture = noise(x, y) * (1 - 0.7 * inMare(x, y));
  const strength = glow * texture;
  if (rand() > 0.35 + strength * 1.1) return null;
  const jx = x + (rand() - 0.5) * 2.2, jy = y + (rand() - 0.5) * 2.2;
  const r = 0.55 + 1.5 * strength;
  const o = 0.12 + 0.42 * strength;
  return `<circle cx="${jx.toFixed(1)}" cy="${jy.toFixed(1)}" r="${r.toFixed(2)}" fill-opacity="${o.toFixed(2)}"/>`;
}

const dots = [];
const shade = [];
for (let row = 0; row * STEP * 0.866 < SIZE; row++) {
  const y = row * STEP * 0.866;
  for (let col = 0; col * STEP < SIZE + STEP; col++) {
    const x = col * STEP + (row % 2 ? STEP / 2 : 0);
    const fromCenter = Math.hypot(x - C.x, y - C.y);
    const fromBite = Math.hypot(x - BITE.x, y - BITE.y);
    if (fromCenter > C.r) continue;
    if (fromBite < BITE.r) {
      const dot = fromCenter <= C.r - 1.5 ? shadeDot(x, y, fromCenter) : null;
      if (dot) shade.push(dot);
      continue;
    }
    const light = Math.min(1, (fromBite - BITE.r) / 46);
    const rim = Math.min(1, (C.r - fromCenter) / 10);
    let r = (0.9 + 3.3 * Math.pow(light, 0.7)) * (0.55 + 0.45 * rim);
    for (const k of CRATERS) {
      const d = Math.hypot(x - k.x, y - k.y) / k.r;
      if (d < 1) r *= 0.55 + 0.45 * d * d;
    }
    if (r < 0.7) continue;
    dots.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}"/>`);
  }
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" role="img" aria-label="Lunice">
<g fill="${RED}">
${dots.join("\n")}
</g>
<g fill="${RED}">
${shade.join("\n")}
</g>
</svg>
`;
fs.writeFileSync(new URL("../public/logo.svg", import.meta.url), svg);
console.log(`${dots.length} lit dots, ${shade.length} shade dots`);
