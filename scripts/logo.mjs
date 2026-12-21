import fs from "node:fs";

const SIZE = 256;
const C = { x: 128, y: 128, r: 108 };
const BITE = { x: 172, y: 100, r: 92 };
const CRATERS = [
  { x: 72, y: 150, r: 18 },
  { x: 104, y: 196, r: 11 },
  { x: 58, y: 98, r: 9 },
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
<g fill="${RED}" opacity="0.28">
${shade.join("\n")}
</g>
</svg>
`;
fs.writeFileSync(new URL("../public/logo.svg", import.meta.url), svg);
console.log(`${dots.length} lit dots, ${shade.length} shade dots`);
