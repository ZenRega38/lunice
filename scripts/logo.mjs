import fs from "node:fs";

const SIZE = 256;
const C = { x: 128, y: 128, r: 108 };
const BITE = { x: 172, y: 100, r: 92 };
const CRATERS = [
  { x: 64, y: 132, rx: 21, ry: 12, a: 1.45, depth: 0.5 },
  { x: 93, y: 191, rx: 8, ry: 6, a: 0.6, depth: 0.62 },
  { x: 104, y: 203, rx: 5, ry: 4, a: 0.4, depth: 0.7 },
  { x: 82, y: 201, rx: 4, ry: 3.5, a: 0.9, depth: 0.75 },
  { x: 63, y: 88, rx: 9, ry: 5, a: 2.2, depth: 0.72 },
  { x: 128, y: 218, rx: 5, ry: 3, a: 0.1, depth: 0.78 },
];
const STEP = 9.2;
const RED = "#ff5a36";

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
      if (fromCenter <= C.r - 2) shade.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.05"/>`);
      continue;
    }
    const light = Math.min(1, (fromBite - BITE.r) / 46);
    const rim = Math.min(1, (C.r - fromCenter) / 10);
    let r = (0.9 + 3.3 * Math.pow(light, 0.7)) * (0.55 + 0.45 * rim);
    for (const k of CRATERS) {
      const dx = x - k.x, dy = y - k.y;
      const u = (dx * Math.cos(k.a) + dy * Math.sin(k.a)) / k.rx;
      const v = (-dx * Math.sin(k.a) + dy * Math.cos(k.a)) / k.ry;
      const d = Math.sqrt(u * u + v * v);
      if (d < 1) r *= k.depth + (1 - k.depth) * d * d;
      else if (d < 1.3) r *= 1.06;
    }
    if (r < 0.7) continue;
    dots.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}"/>`);
  }
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" role="img" aria-label="Lunice">
<g fill="${RED}">
${dots.join("\n")}
</g>
<g fill="${RED}" opacity="0.28">
${shade.join("\n")}
</g>
</svg>
`;
fs.writeFileSync(new URL("../public/logo.svg", import.meta.url), svg);
console.log(`${dots.length} lit dots, ${shade.length} shade dots`);
