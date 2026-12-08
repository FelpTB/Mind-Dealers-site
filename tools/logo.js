'use strict';
// Gera o logo em pixel art: um olho dentro de uma chama verde de cobre.
// Chama de cobre: verde vivo no corpo, azul-petróleo na base e nas bordas, núcleo quase branco.
// Uso: node tools/logo.js [--ascii]  →  public/logo.svg (animado, 3 quadros) e public/favicon.svg (quadro fixo)
const fs = require('fs');
const path = require('path');

const W = 32, H = 32;
const C = {
  o: '#020f10', // contorno
  b: '#0b4f66', // base/borda fria da chama (azul-petróleo do cobre)
  t: '#0f7f78', // transição azul → verde
  d: '#0c8a4b', // chama escura
  m: '#22f08a', // chama média
  l: '#6dffad', // chama clara
  w: '#e4fff0', // núcleo quase branco
  s: '#cfc8ee', // branco do olho
  S: '#7d73a8', // sombra do olho
  I: '#063b22', // anel da íris
  i: '#22f08a', // íris
  j: '#b8ffd6', // íris clara
  p: '#020f10', // pupila
  h: '#ffffff', // brilho
};

const BASE = 30.5;                                      // de onde a chama nasce
const EYE = { cx: 16, cy: 21.5, rx: 11.5, up: 5.5, down: 4.5 };

// línguas de fogo: [centro, altura, meia-largura na base, balanço]
const FRAMES = [
  [[16, 30, 12, 1.2], [7.5, 19, 5, -1.6], [24.5, 22, 5, 1.8], [11.5, 24, 4, -0.8], [20.5, 25, 4, 1]],
  [[16, 31, 12, -1.0], [7.5, 21, 5, 1.2], [24.5, 19, 5, -1.4], [11.5, 22, 4, 1], [20.5, 27, 4, -0.8]],
  [[16, 29, 12, 0.5], [7.5, 18, 5, -0.6], [24.5, 23, 5, 0.9], [11.5, 26, 4, -1.2], [20.5, 23, 4, 0.6]],
];
// fagulhas soltas acima da chama, por quadro
const SPARKS = [[[25, 4], [6, 8]], [[24, 2], [8, 6], [27, 9]], [[26, 6], [5, 5]]];

const lidTop = x => { const k = (x - EYE.cx) / EYE.rx; return k * k >= 1 ? null : EYE.cy - EYE.up * (1 - k * k); };
const lidBot = x => { const k = (x - EYE.cx) / EYE.rx; return k * k >= 1 ? null : EYE.cy + EYE.down * Math.pow(1 - k * k, 0.8); };
const inEye = (x, y) => { const t = lidTop(x), b = lidBot(x); return t != null && y >= t && y <= b; };

// quanto um ponto está "dentro" da chama (0 = fora) e a que altura relativa (0 = base, 1 = ponta)
function heat(tongues, x, y) {
  let best = 0, hgt = 0;
  for (const [c, h, w, sway] of tongues) {
    const t = (BASE - y) / h;
    if (t < 0 || t > 1) continue;
    // gota: alarga um pouco acima da base e afina até a ponta
    const half = w * Math.pow(1 - t, 0.9) * (0.75 + 0.6 * Math.sin(Math.min(t * 2.2, 1) * Math.PI / 2)) + 0.3;
    const mid = c + sway * Math.sin(t * Math.PI) * 1.6 + sway * t * t * 1.5;
    const v = (1 - Math.abs(x - mid) / half) * (1 - t * 0.35);
    if (v > best) { best = v; hgt = t; }
  }
  return [best, hgt];
}

function frame(tongues, sparks) {
  const g = Array.from({ length: H }, () => Array(W).fill(null));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const px = x + 0.5, py = y + 0.5;
    // fundo arredondado: a chama é uma gota, não um bloco
    if (py > 22 && ((px - 16) / 15.5) ** 2 + ((py - 22) / 8.6) ** 2 > 1) continue;
    let [v, t] = heat(tongues, px, py);
    if (v <= 0) continue;
    // perto da base e nas bordas de baixo, a chama de cobre puxa para o azul
    const low = ((px - 16) / 15.5) ** 2 + ((py - 22) / 8.6) ** 2;
    const cold = py > 22 && low > 0.55;
    if (py > 22) v = Math.min(v, 1.05 - low);
    if (v > 0.74 && t > 0.12) g[y][x] = 'w';
    else if (v > 0.55) g[y][x] = cold ? 'm' : 'l';
    else if (v > 0.34) g[y][x] = cold ? 't' : 'm';
    else if (v > 0.15) g[y][x] = cold ? 'b' : 'd';
    else g[y][x] = cold ? 'b' : 't';
  }
  for (const [x, y] of sparks) { g[y][x] = 'l'; if (g[y + 1]) g[y + 1][x] = g[y + 1][x] || 'd'; }

  // olho por cima da chama
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const px = x + 0.5, py = y + 0.5;
    if (!inEye(px, py)) continue;
    const dx = px - EYE.cx, dy = py - EYE.cy, r = Math.hypot(dx, dy * 1.05);
    let c = py < lidTop(px) + 1.6 || py > lidBot(px) - 1 ? 'S' : 's';
    if (r < 4.9) c = 'I';
    if (r < 4.0) c = dy > 1.2 ? 'j' : 'i';
    if (Math.abs(dx) < 1 && Math.abs(dy) < 3.2) c = 'p';
    g[y][x] = c;
  }
  g[Math.floor(EYE.cy - 2)][Math.floor(EYE.cx + 2)] = 'h';
  g[Math.floor(EYE.cy - 1)][Math.floor(EYE.cx + 2)] = 'h';

  const out = g.map(r => r.slice());
  // contorno escuro em volta de tudo e em volta do olho (separa olho e chama)
  const isEye = c => c && 'sSIijph'.includes(c);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const here = g[y][x];
    const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => g[y + b] && g[y + b][x + a]);
    if (!here && nb.some(Boolean)) out[y][x] = 'o';
    else if (here && !isEye(here) && nb.some(isEye)) out[y][x] = 'o';
  }
  return out;
}

// SVG: um <path> por cor, com um retângulo por trecho de linha
function paths(g) {
  const by = {};
  for (let y = 0; y < H; y++) {
    let x = 0;
    while (x < W) {
      const c = g[y][x];
      if (!c) { x++; continue; }
      let e = x; while (e + 1 < W && g[y][e + 1] === c) e++;
      (by[C[c]] = by[C[c]] || []).push(`M${x} ${y}h${e - x + 1}v1h-${e - x + 1}z`);
      x = e + 1;
    }
  }
  return Object.entries(by).map(([f, d]) => `<path fill="${f}" d="${d.join('')}"/>`).join('');
}

const frames = FRAMES.map((f, i) => frame(f, SPARKS[i]));
const head = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 4}" height="${H * 4}" shape-rendering="crispEdges">`;
const anim = '<style>g{visibility:hidden;animation:f .54s steps(1) infinite}g:nth-of-type(2){animation-delay:-.36s}g:nth-of-type(3){animation-delay:-.18s}'
  + '@keyframes f{0%{visibility:visible}33.34%{visibility:hidden}}@media (prefers-reduced-motion:reduce){g{animation:none}g:first-of-type{visibility:visible}}</style>';
const svg = head + '<title>Mind Dealers</title>' + anim + frames.map(f => `<g>${paths(f)}</g>`).join('') + '</svg>\n';
const fav = head + paths(frames[0]) + '</svg>\n';

const pub = path.join(__dirname, '..', 'public');
fs.writeFileSync(path.join(pub, 'logo.svg'), svg);
fs.writeFileSync(path.join(pub, 'favicon.svg'), fav);
if (process.argv.includes('--ascii')) console.log(frames[0].map(r => r.map(c => c || '.').join('')).join('\n'));
console.log('logo.svg', svg.length, 'bytes · favicon.svg', fav.length, 'bytes');
