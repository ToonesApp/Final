/* The world behind the slides: a daytime sky and a small clay planet that turns one stop per slide. */
(() => {
'use strict';
const cv = document.getElementById('world'), ctx = cv.getContext('2d');
const W = 1600, H = 900, TAU = Math.PI * 2, D = Math.PI / 180;

/* seeded random so the planet looks the same every time */
let sd = 7;
const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };

/* ---------- clouds, pre-painted ---------- */
function paintCloud(w, h) {
  const c = document.createElement('canvas'); c.width = w + 40; c.height = h + 40;
  const g = c.getContext('2d');
  const puffs = [];
  const n = 6 + Math.floor(rnd() * 5);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const pr = h * (0.32 + 0.38 * Math.sin(Math.PI * t)) * (0.8 + rnd() * 0.35);
    puffs.push([20 + pr + t * (w - 2 * pr), 20 + h - pr * 0.9 - rnd() * h * 0.1, pr]);
  }
  // shadow pass, then light pass
  g.fillStyle = '#d9e4f2';
  for (const [x, y, r] of puffs) { g.beginPath(); g.arc(x, y + r * 0.12, r, 0, TAU); g.fill(); }
  g.fillStyle = '#ffffff';
  for (const [x, y, r] of puffs) { g.beginPath(); g.arc(x - r * 0.05, y - r * 0.06, r * 0.92, 0, TAU); g.fill(); }
  g.globalCompositeOperation = 'source-atop';
  const gr = g.createLinearGradient(0, 0, 0, c.height);
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(196,214,236,.55)');
  g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
  return c;
}
const clouds = [];
for (let i = 0; i < 6; i++) {
  const depth = i < 3 ? 0.4 : 0.8;
  const w = (180 + rnd() * 220) * (0.6 + depth * 0.6);
  clouds.push({ img: paintCloud(w, w * (0.26 + rnd() * 0.06)), x: i * 390 + rnd() * 200 - 200, y: 60 + rnd() * 300, depth, sp: 3 + depth * 4, a: 0.32 + depth * 0.3 });
}
clouds.sort((a, b) => a.depth - b.depth);
const birds = Array.from({ length: 0 }, (_, i) => ({ x: 300 + i * 46 + rnd() * 30, y: 150 + rnd() * 60, ph: rnd() * 6 }));

/* ---------- planet contents (polar: angle from top, clockwise) ---------- */
const N_STOPS = window.STOPS || 19;
const STEP = 360 / N_STOPS;
const LAND = ['house', 'micstand', 'arcade', 'camp', 'falls', 'clock', 'rain', 'wheel', 'lighthouse', 'cairn', 'mailbox', 'library', 'castle', 'lights', 'bench', 'kite', 'station', 'windmill', 'board', 'sunflowers', 'mountain', 'balloon', 'flag'];
const items = [], LSET = new Set(LAND);
LAND.forEach((k, i) => items.push({ k, a: i * STEP + STEP * 0.42, s: 1 }));
for (let i = 0; i < N_STOPS; i++) {
  for (let j = 0; j < 3; j++) {
    const a = i * STEP + STEP * (0.64 + j * 0.12) + (rnd() - 0.5) * 2;
    const r = rnd();
    items.push({ k: r < .42 ? 'tree' : r < .62 ? 'pine' : r < .8 ? 'bush' : r < .9 ? 'hut' : 'flowers', a, s: 0.7 + rnd() * 0.5, v: rnd() });
  }
  if (i % 3 === 0) items.push({ k: 'pin', a: i * STEP + STEP * 0.15, s: 1, v: rnd() });
}
items.sort((p, q) => (p.k === 'balloon') - (q.k === 'balloon'));
const patches = Array.from({ length: 70 }, () => ({ a: rnd() * 360, d: 0.12 + rnd() * 0.8, w: 0.05 + rnd() * 0.1, c: rnd() }));

/* ---------- camera ---------- */
const cam = { cx: 800, cy: 1300, r: 720, a: 0, warm: 0 };
let from = { ...cam }, to = { ...cam }, t0 = 0, dur = 1;
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
let moving = false;

/* ---------- drawing helpers ---------- */
const P = (pts, fill) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
const R = (x, y, w, h, fill, rr = 0) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, rr) : ctx.rect(x, y, w, h); ctx.fillStyle = fill; ctx.fill(); };
const C = (x, y, r, fill) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill(); };
const E = (x, y, rx, ry, fill) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fillStyle = fill; ctx.fill(); };
const shadow = w => E(0, 0, w, w * 0.18, 'rgba(40,70,30,.22)');

/* each draws upward from (0,0) on the ground */
const DRAW = {
  tree(v) { shadow(26); R(-5, -40, 10, 40, '#8a5a3c', 3); const g = v > .5 ? '#5e9f4f' : '#6fb25a'; C(0, -62, 30, g); C(-20, -46, 20, g); C(20, -46, 20, g); C(-8, -70, 16, 'rgba(255,255,255,.16)'); },
  pine() { shadow(20); R(-4, -20, 8, 20, '#7a4e33'); P([[-24, -18], [0, -60], [24, -18]], '#3f8150'); P([[-19, -44], [0, -84], [19, -44]], '#4b9159'); P([[-6, -76], [0, -84], [6, -76]], 'rgba(255,255,255,.3)'); },
  bush(v) { shadow(24); const g = v > .5 ? '#79b964' : '#8cc46a'; C(-12, -14, 15, g); C(10, -16, 17, g); C(0, -24, 15, g); if (v > .6) { C(-8, -22, 3, '#e86a6a'); C(10, -26, 3, '#f2c94c'); } },
  flowers(v) { for (let i = 0; i < 5; i++) { const x = -20 + i * 10; R(x - 1, -16, 2, 16, '#4b8a43'); C(x, -18, 5, ['#f28c6b', '#f6d365', '#f7f0e4', '#e58fb5'][(i + Math.floor(v * 4)) % 4]); } },
  hut(v) { shadow(30); R(-24, -38, 48, 38, v > .5 ? '#f6e7cc' : '#f3dcc0', 3); P([[-32, -36], [0, -64], [32, -36]], v > .5 ? '#c45c3e' : '#d0794f'); R(-7, -20, 14, 20, '#8a5a3c', 2); R(10, -30, 9, 9, '#9fd3f0', 2); },
  pin(v) { const bob = Math.sin(performance.now() / 600 + v * 9) * 3; R(-1.5, -26, 3, 26, '#6b4b3a'); ctx.save(); ctx.translate(0, -44 + bob); ctx.beginPath(); ctx.moveTo(0, 22); ctx.bezierCurveTo(-18, 2, -16, -18, 0, -18); ctx.bezierCurveTo(16, -18, 18, 2, 0, 22); ctx.fillStyle = '#c45c3e'; ctx.fill(); C(0, -3, 6, '#fff8f4'); ctx.restore();
    const t = (performance.now() / 2200 + v) % 1; ctx.save(); ctx.globalAlpha = 0; ctx.fillStyle = '#2b2a3d'; ctx.font = '700 22px Kalam, cursive'; ctx.fillText(v > .5 ? '♪' : '♫', 10 + Math.sin(t * 6) * 6, -70 - t * 50); ctx.restore(); },
  house() { shadow(60); R(-50, -70, 100, 70, '#fbf0dc', 6); P([[-62, -66], [0, -118], [62, -66]], '#c45c3e'); R(-12, -34, 24, 34, '#8a5a3c', 4); R(18, -56, 20, 18, '#9fd3f0', 3); R(-38, -56, 20, 18, '#9fd3f0', 3); R(26, -128, 12, 30, '#a7533a'); R(0, -170, 3, 52, '#6b4b3a'); P([[3, -170], [40, -160], [3, -150]], '#f2c46b'); },
  camp() { shadow(70); P([[-70, 0], [-30, -70], [10, 0]], '#e8a05c'); P([[-30, -70], [-18, 0], [10, 0]], '#cf7f3e'); const f = Math.sin(performance.now() / 120) * 3; R(26, -8, 40, 8, '#8a5a3c', 3); P([[30, -8], [46, -40 - f], [62, -8]], '#f28c3b'); P([[38, -8], [46, -26 + f], [54, -8]], '#f6d365'); },
  falls() { shadow(70); P([[-80, 0], [-70, -120], [-20, -150], [30, -140], [70, -100], [80, 0]], '#8f8f86'); P([[-60, -110], [-20, -146], [24, -136], [10, -110]], '#5e9f4f');
    const t = performance.now() / 300; for (let i = 0; i < 4; i++) R(-14 + i * 8, -132, 6, 132, `rgba(225,243,255,${.75 - i * .1})`, 3); for (let i = 0; i < 6; i++) C(-20 + ((i * 13 + t * 8) % 44), -6 - Math.sin(t + i) * 4, 7, 'rgba(255,255,255,.8)'); },
  clock() { shadow(40); R(-26, -190, 52, 190, '#d7c08f'); R(-22, -186, 44, 186, '#e3cd9b'); P([[-30, -190], [0, -250], [30, -190]], '#4a6b5d'); C(0, -150, 18, '#fbf6ea'); ctx.strokeStyle = '#2b2a3d'; ctx.lineWidth = 3; const a = performance.now() / 4000; ctx.beginPath(); ctx.moveTo(0, -150); ctx.lineTo(Math.sin(a) * 13, -150 - Math.cos(a) * 13); ctx.moveTo(0, -150); ctx.lineTo(Math.sin(a / 12) * 9, -150 - Math.cos(a / 12) * 9); ctx.stroke(); for (let i = 0; i < 4; i++) R(-14, -110 + i * 26, 28, 14, '#c8b07e', 2); },
  rain() { DRAW.tree(.2); const t = performance.now() / 500; ctx.save(); ctx.translate(0, -150); E(0, 0, 54, 24, '#cfd9e6'); C(-24, -8, 22, '#dde5ef'); C(10, -18, 28, '#e6ecf4'); ctx.strokeStyle = 'rgba(110,150,200,.8)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const y = 26 + ((t * 40 + i * 17) % 60); ctx.beginPath(); ctx.moveTo(-36 + i * 12, y); ctx.lineTo(-40 + i * 12, y + 10); ctx.stroke(); } ctx.restore(); },
  wheel() { shadow(60); const a = performance.now() / 3000; ctx.strokeStyle = '#7a6a8f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(0, -100); ctx.lineTo(40, 0); ctx.stroke(); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, -100, 80, 0, TAU); ctx.stroke();
    for (let i = 0; i < 8; i++) { const q = a + i * TAU / 8, x = Math.cos(q) * 80, y = -100 + Math.sin(q) * 80; ctx.beginPath(); ctx.moveTo(0, -100); ctx.lineTo(x, y); ctx.stroke(); R(x - 10, y, 20, 16, ['#c45c3e', '#f2c46b', '#5e9f4f', '#4f8fc4'][i % 4], 4); } C(0, -100, 8, '#2b2a3d'); },
  lighthouse() { shadow(40); P([[-26, 0], [-16, -150], [16, -150], [26, 0]], '#fbf6ea'); for (let i = 0; i < 3; i++) P([[-24 + i * 3.4, -20 - i * 46], [-21 + i * 3.4, -42 - i * 46], [21 - i * 3.4, -42 - i * 46], [24 - i * 3.4, -20 - i * 46]], '#c45c3e'); R(-18, -176, 36, 26, '#f6d365', 4); P([[-22, -176], [0, -198], [22, -176]], '#2b2a3d');
    ctx.save(); ctx.globalAlpha = .35 + .25 * Math.sin(performance.now() / 700); P([[0, -164], [120, -200], [120, -128]], '#fff2b8'); ctx.restore(); },
  cairn() { shadow(36); E(0, -12, 36, 14, '#a8a39a'); E(2, -36, 28, 12, '#bdb8ad'); E(-2, -56, 20, 10, '#cfcabf'); E(1, -72, 12, 8, '#e0dbd0'); },
  mailbox() { shadow(30); R(-3, -60, 6, 60, '#6b4b3a'); R(-26, -92, 52, 34, '#c45c3e', 14); R(-26, -76, 52, 18, '#a84b30', 4); R(20, -100, 4, 26, '#2b2a3d'); P([[24, -100], [40, -94], [24, -88]], '#f2c46b');
    const t = (performance.now() / 2600) % 1; ctx.save(); ctx.translate(-10 - t * 120, -130 - t * 60); ctx.rotate(-.3); P([[0, 0], [30, 8], [0, 16], [8, 8]], '#fffaf0'); ctx.restore(); },
  library() { shadow(80); R(-80, -80, 160, 80, '#efe3c8'); P([[-90, -80], [0, -122], [90, -80]], '#d9c59a'); for (let i = 0; i < 5; i++) R(-66 + i * 30, -74, 12, 74, '#fbf6ea'); R(-90, -6, 180, 8, '#cdb78a'); },
  castle() { shadow(60); R(-56, -90, 112, 90, '#c9c1b2'); for (let i = 0; i < 5; i++) R(-56 + i * 24, -104, 16, 16, '#c9c1b2'); R(-20, -40, 40, 40, '#6b4b3a', 20); R(-4, -160, 3, 70, '#6b4b3a'); P([[-1, -160], [34, -150], [-1, -140]], '#c45c3e'); },
  lights() { shadow(16); R(-4, -120, 8, 120, '#4a4a55'); R(-18, -190, 36, 80, '#2b2a3d', 10); const k = Math.floor(performance.now() / 1400) % 3; ['#ff6b5b', '#f6c344', '#7ed37f'].forEach((c, i) => C(0, -172 + i * 24, 9, i === k ? c : 'rgba(255,255,255,.14)')); },
  station() { shadow(80); R(-90, -14, 180, 14, '#b08a68'); R(-80, -70, 6, 56, '#6b4b3a'); R(74, -70, 6, 56, '#6b4b3a'); P([[-96, -70], [0, -96], [96, -70]], '#4f8fc4'); R(-40, -60, 80, 22, '#fffaf0', 4); ctx.fillStyle = '#2b2a3d'; ctx.font = '700 15px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('main', 0, -44); ctx.textAlign = 'start'; },
  windmill() { shadow(40); P([[-24, 0], [-14, -120], [14, -120], [24, 0]], '#f3dcc0'); P([[-20, -120], [0, -146], [20, -120]], '#c45c3e'); R(-8, -26, 16, 26, '#8a5a3c', 6); const a = performance.now() / 900; ctx.save(); ctx.translate(0, -124); ctx.rotate(a); for (let i = 0; i < 4; i++) { ctx.rotate(TAU / 4); R(-6, 4, 12, 80, '#fffaf0', 3); } C(0, 0, 7, '#2b2a3d'); ctx.restore(); },
  board() { DRAW.tree(.8); ctx.save(); ctx.translate(46, 0); R(-3, -60, 6, 60, '#6b4b3a'); R(-36, -96, 72, 44, '#c89566', 4); R(-30, -90, 24, 18, '#fffaf0'); R(-2, -88, 26, 30, '#f6d365'); R(-28, -68, 20, 12, '#9fd3f0'); ctx.restore(); },
  sunflowers() { for (let i = 0; i < 5; i++) { const x = -60 + i * 30, h = 50 + (i * 37 % 5) * 14; R(x - 2, -h, 4, h, '#4b8a43'); E(x + 8, -h * 0.55, 9, 4, '#5e9f4f'); for (let p = 0; p < 10; p++) { const q = p / 10 * TAU; E(x + Math.cos(q) * 10, -h + Math.sin(q) * 10, 7, 4, '#f6c344'); } C(x, -h, 8, '#7a4e33'); } },
  mountain() { shadow(110); P([[-130, 0], [-30, -190], [10, -150], [50, -200], [140, 0]], '#8e9bb5'); P([[-56, -140], [-30, -190], [-8, -150], [-26, -160]], '#fffaf0'); P([[30, -168], [50, -200], [72, -160], [52, -172]], '#fffaf0'); P([[50, -200], [140, 0], [40, 0]], 'rgba(40,50,80,.14)'); R(48, -228, 2, 30, '#6b4b3a'); P([[50, -228], [70, -222], [50, -216]], '#c45c3e'); },
  bench() { shadow(50); R(-6, -70, 4, 70, '#6b4b3a'); C(-4, -76, 9, '#f6e7b8'); R(10, -30, 70, 8, '#c89566', 3); R(10, -46, 70, 7, '#c89566', 3); R(14, -22, 5, 22, '#8a5a3c'); R(72, -22, 5, 22, '#8a5a3c'); },
  kite() { DRAW.bush(.4); const s = Math.sin(performance.now() / 800) * 6; ctx.strokeStyle = 'rgba(80,80,90,.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -20); ctx.quadraticCurveTo(30, -90, 50 + s, -150); ctx.stroke(); ctx.save(); ctx.translate(50 + s, -150); ctx.rotate(.2 + s / 40); P([[0, -26], [16, 0], [0, 30], [-16, 0]], '#4f8fc4'); P([[0, -26], [16, 0], [0, 0]], '#f6c344'); ctx.restore(); },
  micstand() { shadow(30); R(-3, -110, 6, 110, '#6b4b3a'); R(-22, -4, 44, 6, '#6b4b3a', 3); ctx.save(); ctx.translate(0, -128); R(-14, -28, 28, 46, '#c8694c', 14); for (let i = 0; i < 3; i++) R(-14, -18 + i * 10, 28, 3, 'rgba(255,255,255,.35)'); ctx.restore(); },
  arcade() { shadow(34); R(-26, -110, 52, 110, '#4d7fa6', 6); R(-20, -100, 40, 32, '#2e3040', 4); C(-8, -84, 5, '#f6c344'); C(8, -84, 5, '#8fd18e'); R(-24, -60, 48, 8, '#3b6a8f'); C(-8, -46, 5, '#c8694c'); C(8, -46, 5, '#f6c344'); },
  balloon() { const b = Math.sin(performance.now() / 900) * 8; ctx.save(); ctx.translate(30, -170 + b); C(0, -40, 40, '#c45c3e'); P([[-36, -24], [0, 24], [36, -24]], '#c45c3e'); for (let i = -1; i <= 1; i++) R(i * 14 - 3, -78, 6, 76, 'rgba(255,248,236,.55)', 3); R(-10, 30, 20, 16, '#8a5a3c', 3); ctx.restore(); DRAW.bush(.3); },
  flag() { shadow(40); R(-3, -170, 6, 170, '#6b4b3a'); const w = performance.now() / 300; ctx.beginPath(); ctx.moveTo(3, -170); for (let i = 0; i <= 10; i++) ctx.lineTo(3 + i * 9, -170 + Math.sin(w + i * .7) * 4); for (let i = 10; i >= 0; i--) ctx.lineTo(3 + i * 9, -122 + Math.sin(w + i * .7) * 4); ctx.closePath(); ctx.fillStyle = '#c45c3e'; ctx.fill(); ctx.fillStyle = '#fff8f4'; ctx.font = '700 22px Fredoka, sans-serif'; ctx.fillText('Toones', 12, -140); },
};

/* ---------- frame ---------- */
const skyStops = [[0, ['#b5d9ee', '#d8ecf4', '#fbf4e6']], [0.55, ['#acd4ec', '#d5ebf4', '#fcf5e7']], [1, ['#bccfe6', '#f1dfd2', '#fbe3c6']]];
const mix = (a, b, t) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = h(a), B = h(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };
function skyAt(w) { let i = 0; while (i < skyStops.length - 2 && w > skyStops[i + 1][0]) i++; const [a0, A] = skyStops[i], [a1, B] = skyStops[i + 1]; const t = Math.min(1, Math.max(0, (w - a0) / (a1 - a0))); return A.map((c, k) => mix(c, B[k], t)); }

let last = performance.now();
function frame(now) {
  const dt = Math.min(50, now - last) / 1000; last = now;
  if (moving) {
    const k = Math.min(1, Math.max(0, (now - t0) / dur)), e = ease(k);
    for (const key in cam) cam[key] = from[key] + (to[key] - from[key]) * e;
    if (k >= 1) { moving = false; document.body.classList.remove('walking'); }
  }
  const sky = skyAt(cam.warm);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, sky[0]); g.addColorStop(.55, sky[1]); g.addColorStop(1, sky[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // sun
  const sx = 1330 - cam.warm * 260, sy = 150 + cam.warm * 120;
  const sg = ctx.createRadialGradient(sx, sy, 10, sx, sy, 260);
  sg.addColorStop(0, 'rgba(255,248,224,.8)'); sg.addColorStop(.18, 'rgba(255,242,210,.4)'); sg.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H); C(sx, sy, 46, '#fff6dc');
  // clouds drift + parallax with the planet's turn
  for (const c of clouds) {
    c.x += c.sp * dt;
    const px = ((c.x - cam.a * 9 * c.depth) % 2300 + 2300) % 2300 - 400;
    ctx.globalAlpha = c.a; ctx.drawImage(c.img, px, c.y); ctx.globalAlpha = 1;
  }
  // birds
  ctx.strokeStyle = 'rgba(60,70,100,.55)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  for (const b of birds) {
    b.x += 22 * dt; if (b.x > 1750) b.x = -100;
    const x = ((b.x - cam.a * 5) % 1850 + 1850) % 1850 - 100, f = Math.sin(now / 160 + b.ph) * 5;
    ctx.beginPath(); ctx.moveTo(x - 9, b.y - f); ctx.quadraticCurveTo(x - 4, b.y - 2, x, b.y + 1); ctx.quadraticCurveTo(x + 4, b.y - 2, x + 9, b.y - f); ctx.stroke();
  }
  drawPlanet();
  if (window.onWorldFrame) window.onWorldFrame(cam);
  requestAnimationFrame(frame);
}

function drawPlanet() {
  const { cx, cy, r, a } = cam, sc = r / 900;
  // glow / atmosphere
  const at = ctx.createRadialGradient(cx, cy, r * .96, cx, cy, r * 1.09);
  at.addColorStop(0, 'rgba(255,255,255,.5)'); at.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = at; ctx.beginPath(); ctx.arc(cx, cy, r * 1.09, 0, TAU); ctx.fill();
  // clay body
  const body = ctx.createRadialGradient(cx - r * .3, cy - r * .55, r * .1, cx, cy, r);
  body.addColorStop(0, '#b6dc96'); body.addColorStop(.6, '#9acb7d'); body.addColorStop(1, '#78ad64');
  ctx.fillStyle = body; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill();
  // fields, lake and paths that turn with it
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r - 2, 0, TAU); ctx.clip();
  for (const p of patches) {
    const q = (p.a - a) * D - Math.PI / 2, d = r * (1 - p.d * .5);
    const x = cx + Math.cos(q) * d, y = cy + Math.sin(q) * d;
    if (y > H + 80) continue;
    ctx.save(); ctx.translate(x, y); ctx.rotate(q + Math.PI / 2);
    E(0, 0, r * p.w, r * p.w * .45, p.c < .15 ? 'rgba(120,180,225,.85)' : p.c < .55 ? 'rgba(70,130,60,.18)' : p.c < .8 ? 'rgba(255,240,180,.18)' : 'rgba(196,92,62,.14)');
    ctx.restore();
  }
  ctx.restore();
  // rim light
  ctx.strokeStyle = 'rgba(214,240,170,.9)'; ctx.lineWidth = 5 * sc; ctx.beginPath(); ctx.arc(cx, cy, r - 2, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  // things standing on the rim
  for (const it of items) {
    const q = (it.a - a) * D;
    const x = cx + Math.sin(q) * r, y = cy - Math.cos(q) * r;
    if (x < -260 || x > W + 260 || y > H + 220) continue;
    const os = (LSET.has(it.k) ? .54 : .68) * sc ** .35 * it.s;
    ctx.save(); ctx.translate(x, y + 2); ctx.rotate(q); ctx.scale(os, os);
    DRAW[it.k](it.v || 0);
    ctx.restore();
  }
}

window.World = {
  STEP, cam,
  go(state, ms = 1500) {
    from = { ...cam }; to = { ...cam, ...state }; t0 = performance.now(); dur = ms; moving = true;
    if (Math.abs(to.a - from.a) > 0.1) document.body.classList.add('walking');
  },
  snap(state) { Object.assign(cam, state); moving = false; },
};
requestAnimationFrame(frame);
})();
