'use strict';
// Página de regras: preenche tabelas e a lista de cartas a partir dos dados do jogo.
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MODE = { acao: 'Ação', reacao: 'Reação', revelacao: 'Revelação', equip: 'Equipamento' };
const OPEN = { '24': '24h', D: 'Dia', N: 'Noite' };
const DECK = { normal: 'Normal', luxo: 'Luxo', mercado: 'Normal de dia / Luxo à noite' };
let CARDS = [];
const filt = { f: 'all', q: '' };

function cardHTML(c) {
  return `<div class="card ${c.vis ? 'vis' : ''} ${c.deck === 'luxo' ? 'luxo' : ''}">
    <div class="cn">${esc(c.name)}</div>
    <div class="tags">${c.vis ? '<span class="tag vis">Vislumbre</span>' : ''}<span class="tag ${c.deck === 'luxo' ? 'luxo' : ''}">${c.deck === 'luxo' ? 'Luxo' : 'Normal'}</span>${c.cat ? `<span class="tag">${esc(c.cat)}</span>` : ''}${c.mode ? `<span class="tag">${MODE[c.mode]}</span>` : ''}<span class="tag">×${c.copies}</span></div>
    <div class="ct">${c.vis && c.mode !== 'equip' && c.mode !== 'revelacao' ? '<b>Modo Serafim:</b> ' : ''}${esc(c.text)}</div>
  </div>`;
}

function renderCards() {
  const q = filt.q.trim().toLowerCase();
  const list = CARDS.filter(c => {
    if (filt.f === 'normal' || filt.f === 'luxo') { if (c.deck !== filt.f) return false; }
    else if (filt.f === 'vis') { if (!c.vis) return false; }
    else if (filt.f !== 'all' && c.mode !== filt.f) return false;
    return !q || (c.name + ' ' + c.text + ' ' + (c.cat || '')).toLowerCase().includes(q);
  });
  document.getElementById('card-list').innerHTML = list.map(cardHTML).join('') || '<span class="muted">Nenhuma carta encontrada.</span>';
  document.getElementById('card-count').textContent = `${list.length} de ${CARDS.length} cartas diferentes`;
}

async function init() {
  let d;
  try { d = await fetch('/api/rules-data').then(r => r.json()); } catch (e) { document.getElementById('card-list').textContent = 'Não foi possível carregar as cartas.'; return; }
  CARDS = d.cards.slice().sort((a, b) => a.name.localeCompare(b.name, 'pt'));
  const sum = deck => d.cards.filter(c => c.deck === deck).reduce((n, c) => n + c.copies, 0);
  document.getElementById('n-normal').textContent = sum('normal');
  document.getElementById('n-luxo').textContent = sum('luxo');

  const L = d.locations;
  const total = L.reduce((n, l) => n + l.cards, 0);
  document.getElementById('setup-table').innerHTML = `<h3>Cartas de influência por local</h3>
    <table class="rtable narrow"><tr><th>Local</th><th>Cartas</th><th>Baralho</th></tr>
    ${L.map(l => `<tr><td>${esc(l.name)}</td><td>${l.cards}</td><td>${DECK[l.deck] || esc(l.deck)}</td></tr>`).join('')}
    <tr><td><b>Total</b></td><td><b>${total}</b></td><td class="small">o jogo começa de dia, então o Mercado começa com cartas normais</td></tr></table>`;

  document.getElementById('loc-list').innerHTML = L.map(l => `<div class="lcard ${l.open === 'N' ? 'n' : l.open === 'D' ? 'd' : ''}">
    <div class="lhead"><b>${esc(l.name)}</b><span class="pill">${OPEN[l.open]}</span></div>
    <div class="small muted">Lotação ${l.cap} · ${l.cards} cartas · ${DECK[l.deck] || esc(l.deck)}</div>
    <p>${esc(l.text)}</p></div>`).join('');

  let prev = null;
  document.getElementById('rounds-track').innerHTML = d.rounds.map((r, i) => {
    const html = `<div class="rnd ${r.dn === 'N' ? 'n' : 'd'} ${r.period !== prev ? 'first' : ''}"><span class="rp">${r.period === 'F' || isNaN(r.period) ? 'Final' : 'P' + r.period}</span><b>R${i + 1}</b><span>${r.dn === 'N' ? '☾' : '☀'}</span></div>`;
    prev = r.period; return html;
  }).join('');

  renderCards();
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-f]');
  if (!b) return;
  filt.f = b.dataset.f;
  document.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('sel', x === b));
  renderCards();
});
document.getElementById('q').addEventListener('input', e => { filt.q = e.target.value; renderCards(); });

// destaca no sumário a seção visível
const links = new Map([...document.querySelectorAll('.toc a')].map(a => [a.getAttribute('href').slice(1), a]));
const spy = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    links.forEach(a => a.classList.remove('on'));
    const a = links.get(en.target.id);
    if (a) a.classList.add('on');
  });
}, { rootMargin: '-30% 0px -60% 0px' });
document.querySelectorAll('.rules-body section').forEach(s => spy.observe(s));

init();
