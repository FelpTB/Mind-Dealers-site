'use strict';
// Gera o logo em pixel art: um olho dentro de uma chama verde de cobre com brasas laranja.
//
// Como a chama se mexe (técnicas de animação de fogo em pixel art):
//  - a base fica estável e o fogo "escorre" para cima: um ruído sobe pela forma da chama a cada quadro;
//  - no alto, o ruído corta a chama em pedaços que se soltam, sobem e encolhem;
//  - as pontas balançam para lados alternados, e o laço fecha sem emenda (o ruído se repete na vertical);
//  - brasas laranja sobem como partículas.
// Cores: verde (Mind Dealers) no corpo, núcleo laranja/creme (Serafim) perto da base,
// azul-petróleo nas bordas de baixo (o tom do cobre).
//
// Uso: node tools/logo.js [--ascii]  →  public/logo.svg (animado) e public/favicon.svg (quadro fixo)
const fs = require('fs');
const path = require('path');

const W = 32, H = 32;
const N = 12;          // quadros do laço
const FRAME_MS = 85;   // ~12 quadros por segundo
const C = {
  o: '#020f10', // contorno
  b: '#0b4f66', // borda fria (azul-petróleo do cobre)
  t: '#0f7f78', // transição azul → verde
  d: '#0c8a4b', // verde escuro
  m: '#22f08a', // verde
  l: '#6dffad', // verde claro
  a: '#ffa24d', // laranja claro (Serafim)
  r: '#ff7a1f', // laranja
  e: '#b8480a', // brasa apagando
  w: '#fff3d6', // núcleo creme
  s: '#cfc8ee', S: '#7d73a8',                 // branco do olho e sombra
  I: '#063b22', i: '#22f08a', j: '#b8ffd6',   // íris
  p: '#020f10', h: '#ffffff',                 // pupila e brilho
};

const EYE = { cx: 16, cy: 21.5, rx: 11.5, up: 5.5, down: 4.5 };
const lidTop = x => { const k = (x - EYE.cx) / EYE.rx; return k * k >= 1 ? null : EYE.cy - EYE.up * (1 - k * k); };
const lidBot = x => { const k = (x - EYE.cx) / EYE.rx; return k * k >= 1 ? null : EYE.cy + EYE.down * Math.pow(1 - k * k, 0.8); };
const inEye = (x, y) => { const t = lidTop(x), b = lidBot(x); return t != null && y >= t && y <= b; };

// ruído de valor que se repete na vertical (período em células), para o laço fechar
function makeNoise(seed, cell, periodCells) {
  let s = seed;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const cols = Math.ceil(W / cell) + 2;
  const L = Array.from({ length: cols }, () => Array.from({ length: periodCells }, rnd));
  const sm = t => t * t * (3 - 2 * t);
  return (x, y) => {
    const gx = x / cell, gy = y / cell;
    const x0 = Math.floor(gx), y0 = Math.floor(gy), fx = sm(gx - x0), fy = sm(gy - y0);
    const at = (i, j) => L[Math.min(Math.max(i, 0), cols - 1)][((j % periodCells) + periodCells) % periodCells];
    const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * fx;
    const b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * fx;
    return a + (b - a) * fy;
  };
}
const n1 = makeNoise(7, 8, 4);   // células largas: grandes línguas (período 32)
const n2 = makeNoise(91, 4, 8);  // células menores: recortes (período 32)

// silhueta: várias línguas de fogo saindo da mesma base redonda (0 = borda, 1 = eixo)
// [centro, altura, meia-largura na base, curva]
const TONGUES = [[16, 30, 11, 0.4], [9, 22, 7, -1.2], [23, 24, 7, 1.3], [4, 13, 3.8, -1], [28, 14, 3.8, 1]];
function envelope(x, y) {
  if (y > 22 && ((x - 16) / 15.5) ** 2 + ((y - 22) / 8.6) ** 2 > 1) return 0; // fundo redondo
  let best = 0;
  for (const [c, h, w, bend] of TONGUES) {
    const t = (30.5 - y) / h;
    if (t < 0 || t > 1) continue;
    const half = w * Math.pow(1 - t, 0.8) * (0.8 + 0.45 * Math.sin(Math.min(t * 2.5, 1) * Math.PI / 2)) + 0.4;
    const mid = c + bend * t * t * 2;
    best = Math.max(best, 1 - Math.pow(Math.abs(x - mid) / half, 1.7)); // perfil cheio, não triangular
  }
  return best;
}

function frame(f) {
  const ph = f / N;
  const g = Array.from({ length: H }, () => Array(W).fill(null));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const px = x + 0.5, py = y + 0.5;
    const up = Math.max(0, (30.5 - py) / 30);       // 0 na base, 1 no topo
    // o ruído sobe pela chama (esticado na vertical, 64 px por laço) e entorta o contorno:
    // quase nada na base, cada vez mais para cima
    const yy = (py + ph * 64) * 0.5;
    const wob = (n1(px, yy) - 0.5) * 2 * 3.2 + (n2(px, yy) - 0.5) * 2 * 1.2;
    const sx = px + wob * up * up + Math.sin(ph * 4 * Math.PI + py * 0.3) * 0.8 * up;
    let v = envelope(sx, py);
    if (v <= 0) continue;
    // perto do topo o ruído arranca pedaços, que se soltam e sobem
    const cut = n2(px * 1.3, yy * 1.4 + 3) * 0.6 + n1(px, yy + 1.7) * 0.4;
    v -= Math.max(0, cut - 0.42) * 2.2 * Math.pow(up, 1.3);
    if (v <= 0.03) continue;
    const low = py > 22 ? ((px - 16) / 15.5) ** 2 + ((py - 22) / 8.6) ** 2 : 0;
    const cold = low > 0.55;                         // bordas de baixo puxam para o azul do cobre
    if (py > EYE.cy) v = Math.min(v, 0.5) - low * 0.3; // abaixo do olho: chama mais baixa e escura
    const hot = up > 0.22;                           // núcleo quente só acima do olho
    let c;
    if (v > 0.93 && hot) c = 'w';
    else if (v > 0.86 && hot) c = 'a';
    else if (v > 0.79 && hot) c = 'r';
    else if (v > 0.6) c = 'l';
    else if (v > 0.32) c = cold ? 't' : 'm';
    else if (v > 0.13) c = cold ? 'b' : 'd';
    else c = cold ? 'b' : 't';
    g[y][x] = c;
  }
  // brasas laranja subindo (cada uma cumpre um número inteiro de voltas por laço)
  const EMBERS = [[5, 0.0, 1], [26, 0.35, 1], [9, 0.62, 2], [23, 0.8, 1], [13, 0.18, 1], [20, 0.5, 2]];
  for (const [x0, off, sp] of EMBERS) {
    const k = (ph * sp + off) % 1;
    const y = Math.round(14 - k * 14), x = Math.round(x0 + Math.sin((k + off) * Math.PI * 2) * 1.5);
    if (y < 0 || g[y][x]) continue;
    g[y][x] = k < 0.45 ? 'a' : k < 0.8 ? 'r' : 'e';
  }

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

  // contorno escuro em volta de tudo (exceto brasas soltas) e em volta do olho
  const out = g.map(r => r.slice());
  const isEye = c => c && 'sSIijph'.includes(c);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const here = g[y][x];
    const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => g[y + b] && g[y + b][x + a]);
    const solid = nb.filter(c => c && !'are'.includes(c) || (c && 'ar'.includes(c) && y > 6)).length;
    if (!here && solid) out[y][x] = 'o';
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

const frames = Array.from({ length: N }, (_, f) => frame(f));
const T = (N * FRAME_MS) / 1000;
const delays = frames.map((_, k) => `g:nth-of-type(${k + 1}){animation-delay:${(-(N - k) % N * T / N).toFixed(3)}s}`).join('');
const head = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 4}" height="${H * 4}" shape-rendering="crispEdges">`;
const anim = `<style>g{visibility:hidden;animation:f ${T.toFixed(3)}s steps(1) infinite}${delays}`
  + `@keyframes f{0%{visibility:visible}${(100 / N + 0.01).toFixed(2)}%{visibility:hidden}}`
  + '@media (prefers-reduced-motion:reduce){g{animation:none}g:first-of-type{visibility:visible}}</style>';
const svg = head + '<title>Mind Dealers</title>' + anim + frames.map(f => `<g>${paths(f)}</g>`).join('') + '</svg>\n';
const fav = head + paths(frames[0]) + '</svg>\n';

const pub = path.join(__dirname, '..', 'public');
fs.writeFileSync(path.join(pub, 'logo.svg'), svg);
fs.writeFileSync(path.join(pub, 'favicon.svg'), fav);
if (process.argv.includes('--ascii')) for (const f of [0, 6]) console.log(frames[f].map(r => r.map(c => c || '.').join('')).join('\n') + '\n');
console.log('logo.svg', svg.length, 'bytes · favicon.svg', fav.length, 'bytes');
