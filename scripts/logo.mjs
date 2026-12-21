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
const RED = "#ff5a36";

const clamp = (v) => Math.min(1, Math.max(0, v));

function craterFactor(x, y) {
  let f = 1;
  for (const k of CRATERS) {
    const dx = x - k.x, dy = y - k.y;
    const u = (dx * Math.cos(k.a) + dy * Math.sin(k.a)) / k.rx;
    const v = (-dx * Math.sin(k.a) + dy * Math.cos(k.a)) / k.ry;
    const d = Math.sqrt(u * u + v * v);
    if (d < 1) f *= k.depth + (1 - k.depth) * d * d;
    else if (d < 1.3) f *= 1.06;
  }
  return f;
}

function build({ step, dark, file, craters = true }) {
  const dots = [];
  for (let row = 0; row * step * 0.866 < SIZE; row++) {
    const y = row * step * 0.866;
    for (let col = 0; col * step < SIZE + step; col++) {
      const x = col * step + (row % 2 ? step / 2 : 0);
      const fromCenter = Math.hypot(x - C.x, y - C.y);
      if (fromCenter > C.r - step * 0.12) continue;
      const past = Math.hypot(x - BITE.x, y - BITE.y) - BITE.r;
      const light = clamp(past / 46);
      const opacity = dark.opacity + (1 - dark.opacity) * clamp((past + 4) / 18);
      const rim = 0.6 + 0.4 * clamp((C.r - fromCenter) / 10);
      const r = step * (dark.r + 0.27 * Math.pow(light, 0.7)) * rim * (craters ? craterFactor(x, y) : 1);
      const o = opacity < 1 ? ` fill-opacity="${opacity.toFixed(2)}"` : "";
      dots.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}"${o}/>`);
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" role="img" aria-label="Lunice">
<g fill="${RED}">
${dots.join("\n")}
</g>
</svg>
`;
  fs.writeFileSync(new URL(`../public/${file}`, import.meta.url), svg);
  console.log(`${file}: ${dots.length} dots`);
}

build({ step: 9.2, dark: { r: 0.25, opacity: 0.55 }, file: "logo.svg" });
build({ step: 16, dark: { r: 0.31, opacity: 0.62 }, file: "favicon.svg", craters: false });
