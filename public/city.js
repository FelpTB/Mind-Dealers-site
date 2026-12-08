'use strict';
// Cenário de fundo em pixel art: Crimmor à noite (ou de dia, sob a fumaça).
// Desenha num canvas de baixa resolução e amplia com image-rendering: pixelated.
(() => {
  const cv = document.getElementById('city');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const SCALE = 3;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // letreiros: laranja (Serafim) e verde (Mind Dealers) dominam; lilás, azul e ouro aparecem pouco
  const NEON = ['#ff7a1f', '#22f08a', '#ff7a1f', '#22f08a', '#ffa24d', '#6dffad', '#c48bff', '#5aa8ff', '#ffd24a'];
  let W, H, layers, stars, rain, cars, mix = 1, lastDraw = 0, nextCar = 0, seed;
  const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

  function build() {
    W = Math.ceil(innerWidth / SCALE); H = Math.ceil(innerHeight / SCALE);
    cv.width = W; cv.height = H;
    seed = 1337;
    const defs = [
      { speed: 1.2, base: H * 0.62, minH: H * 0.20, maxH: H * 0.46, col: '#1a1630', win: '#4a3f78', on: 0.22, bw: [8, 20] },
      { speed: 3, base: H * 0.80, minH: H * 0.22, maxH: H * 0.56, col: '#110e22', win: '#ffcf7a', on: 0.24, bw: [12, 28] },
      { speed: 7, base: H + 1, minH: H * 0.12, maxH: H * 0.36, col: '#07060e', win: '#22f08a', on: 0.14, bw: [16, 36], neon: true },
    ];
    layers = defs.map(L => {
      L.b = [];
      let x = 0;
      const want = W + 160;
      while (x < want) {
        const w = Math.floor(L.bw[0] + R() * (L.bw[1] - L.bw[0]));
        const h = Math.floor(L.minH + R() * (L.maxH - L.minH));
        const b = { x, w, h, lit: [], ant: R() < 0.35, sign: null, roof: R() < 0.3 };
        for (let wy = 3; wy < h - 2; wy += 3) for (let wx = 2; wx < w - 2; wx += 3) {
          if (R() < 0.8) b.lit.push([wx, wy, R() < L.on]);
        }
        if (L.neon && R() < 0.5 && h > 14) {
          b.sign = { c: NEON[Math.floor(R() * NEON.length)], y: 3 + Math.floor(R() * (h - 12)), w: Math.max(4, Math.min(w - 4, 5 + Math.floor(R() * 10))), h: 3 + Math.floor(R() * 4), ph: R() * 50 };
        }
        L.b.push(b);
        x += w + Math.floor(R() * 3);
      }
      L.span = x;
      // silhueta pré-desenhada (prédios + janelas apagadas)
      const off = document.createElement('canvas');
      off.width = L.span; off.height = H + 2;
      const o = off.getContext('2d');
      L.b.forEach(b => {
        const top = Math.floor(L.base - b.h);
        o.fillStyle = L.col; o.fillRect(b.x, top, b.w, b.h + 2);
        if (b.roof) { o.fillRect(b.x + 2, top - 2, b.w - 4, 2); }
        o.fillStyle = 'rgba(255,255,255,0.035)';
        b.lit.forEach(([wx, wy]) => o.fillRect(b.x + wx, top + wy, 1, 1));
        if (b.ant) { o.fillStyle = L.col; o.fillRect(b.x + Math.floor(b.w / 2), top - 6, 1, 6); }
      });
      L.img = off;
      return L;
    });
    stars = Array.from({ length: Math.floor((W * H) / 700) }, () => [Math.floor(R() * W), Math.floor(R() * H * 0.55), R()]);
    rain = Array.from({ length: Math.floor(W / 2.5) }, () => ({ x: R() * W, y: R() * H, v: 1.6 + R() * 1.6 }));
    cars = [];
  }

  const lerp = (a, b, t) => a + (b - a) * t;
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mixc = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',')})`; };

  function draw(now) {
    const target = document.body.dataset.dn === 'D' ? 0 : 1;
    mix += (target - mix) * 0.04;
    if (Math.abs(target - mix) < 0.002) mix = target;
    const t = now / 1000;

    // céu: noite roxa com brilho magenta no horizonte; dia de fumaça alaranjada
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, mixc('#2b4560', '#06051a', mix));
    g.addColorStop(0.55, mixc('#8a6a7a', '#1b0d33', mix));
    g.addColorStop(1, mixc('#e8935e', '#123a2c', mix));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // estrelas (só à noite)
    if (mix > 0.05) {
      stars.forEach(([x, y, p]) => {
        const tw = 0.5 + 0.5 * Math.sin(t * 2 + p * 40);
        ctx.fillStyle = `rgba(255,255,255,${(0.25 + 0.5 * tw * p) * mix})`;
        ctx.fillRect(x, y, 1, 1);
      });
    }
    // lua / sol pixelado
    const cx = Math.floor(W * 0.78), cy = Math.floor(H * 0.16), r = Math.max(5, Math.floor(H * 0.035));
    ctx.fillStyle = mix > 0.5 ? `rgba(255,236,214,${0.9 * mix})` : `rgba(255,190,120,${0.85 * (1 - mix)})`;
    for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); ctx.fillRect(cx - w, cy + y, w * 2 + 1, 1); }
    if (mix > 0.5) { ctx.fillStyle = mixc('#8a6a7a', '#1b0d33', mix); for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); ctx.fillRect(cx - w + Math.floor(r * 0.7), cy + y - 1, w * 2 + 1, 1); } }

    // carros voadores (atrás da camada da frente)
    if (!reduce && now > nextCar) {
      const dir = R() < 0.5 ? 1 : -1;
      cars.push({ x: dir > 0 ? -10 : W + 10, y: Math.floor(H * (0.12 + R() * 0.38)), v: dir * (18 + R() * 28), c: NEON[Math.floor(R() * NEON.length)] });
      nextCar = now + 2500 + R() * 5000;
    }

    layers.forEach((L, li) => {
      const off = reduce ? 0 : -((t * L.speed) % L.span);
      for (let k = 0; k < 2; k++) ctx.drawImage(L.img, Math.floor(off + k * L.span), 0);
      // janelas acesas e letreiros
      const dim = 0.35 + 0.65 * mix;
      L.b.forEach(b => {
        let bx = Math.floor(b.x + off);
        if (bx + b.w < 0) bx += L.span;
        if (bx > W) return;
        const top = Math.floor(L.base - b.h);
        ctx.fillStyle = L.win; ctx.globalAlpha = dim;
        b.lit.forEach(w => { if (w[2]) ctx.fillRect(bx + w[0], top + w[1], 1, 1); });
        ctx.globalAlpha = 1;
        if (b.ant && Math.sin(t * 3 + b.x) > 0.3) { ctx.fillStyle = '#ff3355'; ctx.fillRect(bx + Math.floor(b.w / 2), top - 7, 1, 1); }
        if (b.sign) {
          const s = b.sign;
          const flick = Math.sin(t * 9 + s.ph) > -0.92 && !(Math.sin(t * 0.7 + s.ph) > 0.97);
          if (flick) {
            ctx.fillStyle = s.c; ctx.globalAlpha = 0.25 * dim;
            ctx.fillRect(bx + 1, top + s.y - 1, s.w + 2, s.h + 2);
            ctx.globalAlpha = 0.9 * dim;
            ctx.fillRect(bx + 2, top + s.y, s.w, 1); ctx.fillRect(bx + 2, top + s.y + s.h - 1, s.w, 1);
            ctx.fillRect(bx + 2, top + s.y, 1, s.h); ctx.fillRect(bx + 1 + s.w, top + s.y, 1, s.h);
            for (let i = 4; i < s.w - 1; i += 2) ctx.fillRect(bx + i, top + s.y + 2, 1, Math.max(1, s.h - 4));
            ctx.globalAlpha = 1;
          }
        }
      });
      // pisca algumas janelas
      if (!reduce) for (let i = 0; i < 2; i++) { const b = L.b[Math.floor(R() * L.b.length)]; const w = b.lit[Math.floor(R() * b.lit.length)]; if (w) w[2] = !w[2]; }

      if (li === 1) {
        cars = cars.filter(c => c.x > -20 && c.x < W + 20);
        cars.forEach(c => {
          c.x += c.v * 0.05;
          const d = Math.sign(c.v);
          ctx.fillStyle = c.c; ctx.globalAlpha = 0.25; ctx.fillRect(Math.floor(c.x - d * 9), c.y + 1, 8 * d, 1); ctx.globalAlpha = 1;
          ctx.fillStyle = '#1d1a2e'; ctx.fillRect(Math.floor(c.x) - 2, c.y, 5, 2);
          ctx.fillStyle = '#fff3b0'; ctx.fillRect(Math.floor(c.x) + (d > 0 ? 3 : -3), c.y, 1, 1);
          ctx.fillStyle = '#ff2e55'; ctx.fillRect(Math.floor(c.x) + (d > 0 ? -3 : 3), c.y + 1, 1, 1);
        });
      }
    });

    // neblina no chão e tom do dia
    const fog = ctx.createLinearGradient(0, H * 0.7, 0, H);
    fog.addColorStop(0, 'rgba(255,122,31,0)'); fog.addColorStop(1, `rgba(${mix > 0.5 ? '18,90,58' : '230,140,90'},0.35)`);
    ctx.fillStyle = fog; ctx.fillRect(0, Math.floor(H * 0.7), W, H);

    // chuva
    if (!reduce) {
      ctx.fillStyle = `rgba(160,210,255,${0.18 + 0.2 * mix})`;
      rain.forEach(d => {
        d.y += d.v * 3; d.x -= d.v * 0.6;
        if (d.y > H) { d.y = -4; d.x = Math.random() * (W + 40); }
        ctx.fillRect(Math.floor(d.x), Math.floor(d.y), 1, 3);
      });
    }
  }

  function loop(now) {
    if (now - lastDraw > 66) { lastDraw = now; draw(now); }
    requestAnimationFrame(loop);
  }

  build();
  addEventListener('resize', () => { clearTimeout(build.t); build.t = setTimeout(() => { build(); draw(performance.now()); }, 150); });
  if (reduce) {
    draw(performance.now());
    new MutationObserver(() => { mix = document.body.dataset.dn === 'D' ? 0 : 1; draw(performance.now()); }).observe(document.body, { attributes: true, attributeFilter: ['data-dn'] });
  } else requestAnimationFrame(loop);
})();
