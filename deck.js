/* Deck engine: scaling, slide changes, the walking crew, steps, notes, timer, keys. */
(() => {
'use strict';
const stage = document.getElementById('stage'), body = document.body;
const slides = [...document.querySelectorAll('.slide')], N = slides.length;
const H = window.Hooks = {};
let cur = -1, scale = 1;

const fit = () => { scale = Math.min(innerWidth / 1600, innerHeight / 900); stage.style.transform = `translate(-50%,-50%) scale(${scale})`; };
addEventListener('resize', fit); fit();

/* ---------- the crew on the planet ---------- */
const CREW = [
  { n: 'Rahul', c: 'tomo', w: 64, h: 98, f: 392 },
  { n: 'Binayak', c: 'ima', w: 46, h: 62, f: 440 },
  { n: 'Pranish', c: 'moss', w: 84, h: 52, f: 494 },
  { n: 'Anuj', c: 'pip', w: 46, h: 62, f: 587 },
];
const walkers = document.getElementById('walkers');
CREW.forEach((m, i) => {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('class', 'toonie');
  Object.assign(s.dataset, { color: m.c, w: m.w, h: m.h, face: i % 2 ? 'happy' : 'look' });
  window.drawToonie(s);
  m.el = s; m.sw = +s.getAttribute('width'); m.sh = +s.getAttribute('height');
  s.addEventListener('click', () => { s.classList.remove('hop'); void s.getBoundingClientRect(); s.classList.add('hop'); window.sing?.(m.f); });
  walkers.appendChild(s);
});
const POS = { tight: [-5.2, -3.4, -1.6, 0.2], spread: [-15, -5, 5, 15], wide: [-19, -13, -7, -1] };
const crew = { s: 1, pos: POS.wide.slice() }, crewTo = { s: 1, pos: POS.wide.slice() };
window.onWorldFrame = cam => {
  crew.s += (crewTo.s - crew.s) * 0.07;
  crew.pos = crew.pos.map((p, i) => p + (crewTo.pos[i] - p) * 0.07);
  const sc = crew.s * cam.r / 900;
  CREW.forEach((m, i) => {
    const q = crew.pos[i] * Math.PI / 180;
    const x = cam.cx + Math.sin(q) * cam.r, y = cam.cy - Math.cos(q) * cam.r;
    m.el.style.transform = `translate(${x - m.sw / 2}px,${y - m.sh + 12}px) rotate(${crew.pos[i]}deg) scale(${sc})`;
  });
  window.onFrame?.(cam);
};
window.CREW = CREW;

/* ---------- timer ---------- */
let t0 = 0;
const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const notes = document.getElementById('notes');
let notesHead = '';
setInterval(() => { const h = notes.querySelector('h4 span'); if (h) h.textContent = t0 ? fmt((Date.now() - t0) / 1000) + ' / 15:00' : 'timer starts on slide 2'; }, 500);

/* ---------- going between slides ---------- */
function go(n, back = false) {
  n = Math.max(0, Math.min(N - 1, n));
  if (n === cur) return;
  const dir = n > cur ? 1 : -1, prev = slides[cur], el = slides[n];
  stage.style.setProperty('--dir', dir);
  if (prev) {
    H[prev.id]?.leave?.(prev);
    prev.classList.remove('enter'); prev.classList.add('leave');
    setTimeout(() => { if (slides[cur] !== prev) prev.classList.remove('on', 'leave'); }, 520);
  }
  cur = n;
  el.classList.remove('leave', 'enter'); void el.offsetWidth;
  el.querySelectorAll('[data-step]').forEach(s => s.classList.toggle('shown', back));
  el.classList.add('on', 'enter');
  el.style.setProperty('--d', prev ? '480ms' : '150ms');

  const [cx, cy, r] = (el.dataset.cam || '800 1880 1080').split(' ').map(Number);
  window.World.go({ cx, cy, r, a: n * window.World.STEP, warm: n / (N - 1) }, prev ? 1600 : 10);
  crewTo.s = +(el.dataset.crew || .5);
  crewTo.pos = 'spread' in el.dataset ? POS.spread : crewTo.s >= 1 ? POS.wide : POS.tight;

  body.classList.toggle('noqr', 'noqr' in el.dataset);
  document.getElementById('count').textContent = n ? `${n + 1} / ${N}` : '';
  const nt = el.querySelector('aside.notes');
  notes.innerHTML = `<h4>${n + 1}. ${el.dataset.title}<span></span></h4>${nt ? nt.innerHTML : ''}`;
  try { history.replaceState(null, '', '#' + (n + 1)); } catch (e) {}
  H[el.id]?.enter?.(el, back);
  if (n > 0 && !t0) t0 = Date.now();
}
function next() {
  const el = slides[cur];
  if (H[el.id]?.next?.(el)) return;
  const pend = [...el.querySelectorAll('[data-step]:not(.shown)')];
  if (pend.length) {
    const m = Math.min(...pend.map(s => +s.dataset.step));
    pend.filter(s => +s.dataset.step === m).forEach(s => s.classList.add('shown'));
    H[el.id]?.step?.(el, m);
    return;
  }
  go(cur + 1);
}
const prev = () => go(cur - 1, true);

/* ---------- confetti made of paper bits ---------- */
function confetti(x = 800, y = 300, n = 70) {
  const cols = ['#c45c3e', '#f6c344', '#4f8fc4', '#6fb25a', '#fffaf0', '#e58fb5'];
  for (let i = 0; i < n; i++) {
    const b = document.createElement('i'); b.className = 'bitc';
    b.style.cssText = `left:${x}px;top:${y}px;width:${8 + Math.random() * 10}px;height:${5 + Math.random() * 6}px;background:${cols[i % cols.length]}`;
    stage.appendChild(b);
    const a = Math.random() * Math.PI * 2, v = 200 + Math.random() * 500;
    b.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 },
      { transform: `translate(${Math.cos(a) * v}px,${Math.sin(a) * v * .6 + 520}px) rotate(${Math.random() * 1080}deg)`, opacity: 0 }],
      { duration: 1600 + Math.random() * 900, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => b.remove();
  }
}

/* ---------- keys ---------- */
const vidOf = () => slides[cur].querySelector('video');
const toggle = v => v.paused ? v.play().catch(() => {}) : v.pause();
addEventListener('keydown', e => {
  if (e.target.matches('input,textarea')) return;
  const k = e.key;
  if (['ArrowRight', 'PageDown', 'ArrowDown'].includes(k)) { e.preventDefault(); next(); }
  else if (['ArrowLeft', 'PageUp', 'ArrowUp'].includes(k)) { e.preventDefault(); prev(); }
  else if (k === ' ') { e.preventDefault(); const h = H[slides[cur].id]; if (h?.space) h.space(); else next(); }
  else if (k === 'Home') go(0, true);
  else if (k === 'End') go(N - 1);
  else if (/^[fF]$/.test(k)) { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch (er) {} }
  else if (/^[nN]$/.test(k)) body.classList.toggle('shownotes');
  else if (/^[bB.]$/.test(k)) body.classList.toggle('blank');
  else if (/^[hH?]$/.test(k)) body.classList.toggle('showhelp');
  else if (/^[tT]$/.test(k)) t0 = Date.now();
  else if (/^[cC]$/.test(k)) confetti(800, 380, 110);
  else if (/^[pP]$/.test(k)) { const v = vidOf(); if (v && (v.currentSrc || v.src)) toggle(v); }
  else if (k === 'Escape') { body.classList.remove('showhelp', 'shownotes', 'blank'); H[slides[cur].id]?.esc?.(); }
});
document.getElementById('help').onclick = () => body.classList.remove('showhelp');
let idle;
addEventListener('mousemove', () => { body.classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => body.classList.add('idle'), 3000); });

window.Deck = { go, next, prev, slides, confetti, get cur() { return cur; } };
addEventListener('load', () => {
  const h = parseInt(location.hash.slice(1), 10);
  go(h > 0 ? h - 1 : 0);
});
})();
