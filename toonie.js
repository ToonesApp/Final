/* Toonie characters, shared by the deck (deck.js) and the trailer (video/trailer.js).
   <svg class="toonie" data-color="moss" data-w="120" data-h="150" data-face="happy" data-label="Moss"></svg>
   Faces: look (default), happy, oh. Colors match SPECIES in toones-app/src/components/characters/clay.ts. */
(() => {
'use strict';

const TOONIE_COLORS = {
  moss: '#2F6A4A', ima: '#2A5F7A', sol: '#7A5424', tomo: '#C45C3E', ned: '#3D4A58', pip: '#D4A030',
};
const FACE = '#1B2430';
const NS = 'http://www.w3.org/2000/svg';

function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
const hex2rgb = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const rgb2hex = c => '#' + c.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const mixColor = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map((v, i) => v + (B[i] - v) * t)); };

let gradId = 0;
function drawToonie(svg) {
  const w = +svg.dataset.w || 100, h = +svg.dataset.h || 120;
  const color = TOONIE_COLORS[svg.dataset.color] || svg.dataset.color || TOONIE_COLORS.tomo;
  const face = svg.dataset.face || 'look';
  const label = svg.dataset.label;
  const r = w / 2, ry = Math.min(r, h - 6), armR = Math.max(7, w * 0.09);
  const padX = armR * 2, top = h + 14, bottom = 12 + (label ? 46 : 0);
  svg.setAttribute('viewBox', `${-r - padX} ${-top} ${w + padX * 2} ${top + bottom}`);
  svg.setAttribute('width', w + padX * 2);
  svg.setAttribute('height', top + bottom);
  svg.setAttribute('preserveAspectRatio', 'xMidYMax meet');

  const id = `tg${gradId++}`;
  const g = el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, el('defs', {}, svg));
  el('stop', { offset: '0', 'stop-color': mixColor(color, '#ffffff', 0.12) }, g);
  el('stop', { offset: '1', 'stop-color': mixColor(color, '#000000', 0.22) }, g);

  el('ellipse', { cx: 0, cy: 2, rx: r * 0.95, ry: 6, fill: 'rgba(0,0,0,.3)', class: 'shadow' }, svg);
  const jump = el('g', { class: 'jump' }, svg);
  const bob = el('g', { class: 'bob', style: `animation-delay:${(-Math.random() * 3).toFixed(2)}s` }, jump);
  const dark = mixColor(color, '#000000', 0.25);
  for (const sx of [-1, 1]) el('circle', { cx: sx * (r + armR * 0.35), cy: -h * 0.36, r: armR, fill: dark }, bob);
  el('path', {
    d: `M${-r},-6 L${-r},${-(h - ry)} A${r},${ry} 0 0 1 ${r},${-(h - ry)} L${r},-6 Q${r},0 ${r - 6},0 L${-r + 6},0 Q${-r},0 ${-r},-6 Z`,
    fill: `url(#${id})`,
  }, bob);
  el('rect', { x: -r * 0.6, y: -h + ry * 0.28, width: r * 0.38, height: Math.max(5, h * 0.035), rx: 4, fill: '#fff', opacity: 0.25 }, bob);

  const fy = -h + Math.min(h * 0.45, ry * 0.85);
  const ex = Math.max(10, Math.min(w * 0.15, 26)), s = Math.max(5, Math.min(w * 0.065, 12));
  for (const sx of [-1, 1]) el('ellipse', { cx: sx * ex * 1.9, cy: fy + s * 1.7, rx: s * 1.1, ry: s * 0.7, fill: '#fff', opacity: 0.18 }, bob);
  const eyes = el('g', { class: 'eyes', style: `animation-delay:${(-Math.random() * 5).toFixed(2)}s` }, bob);
  const stroke = { stroke: FACE, 'stroke-width': Math.max(2.5, s * 0.4), 'stroke-linecap': 'round', fill: 'none' };
  if (face === 'happy') {
    for (const sx of [-1, 1]) el('path', { d: `M${sx * ex - s},${fy} Q${sx * ex},${fy - s * 1.5} ${sx * ex + s},${fy}`, ...stroke }, eyes);
    el('path', { d: `M${-s * 1.3},${fy + s * 1.4} Q0,${fy + s * 3.6} ${s * 1.3},${fy + s * 1.4} Z`, fill: FACE }, bob);
  } else {
    for (const sx of [-1, 1]) {
      const eg = el('g', { class: 'eye', transform: `translate(${sx * ex},${fy})` }, eyes);
      el('circle', { r: s * 1.15, fill: '#fff', ...(face === 'oh' ? { stroke: FACE, 'stroke-width': 2.5 } : {}) }, eg);
      el('circle', { class: 'pupil', r: s * 0.62, fill: FACE, 'data-max': s * 0.4 }, eg);
    }
    if (face === 'oh') el('ellipse', { cx: 0, cy: fy + s * 2.2, rx: s * 0.45, ry: s * 0.65, fill: FACE }, bob);
    else el('path', { d: `M${-s * 0.8},${fy + s * 1.8} Q0,${fy + s * 2.7} ${s * 0.8},${fy + s * 1.8}`, ...stroke }, bob);
  }
  if (label) { const t = el('text', { x: 0, y: 40, class: 'tlabel' }, svg); t.textContent = label; }
}

Object.assign(window, { TOONIE_COLORS, mixColor, drawToonie });
})();
