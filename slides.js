/* What each slide does. Hooks: enter(el, back), leave(el), next(el) -> true if used, step(el, n), space(), esc(). */
(() => {
'use strict';
const H = window.Hooks, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const wait = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const NS = 'http://www.w3.org/2000/svg';
const sv = (tag, at = {}, p, txt) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; if (p) p.appendChild(e); return e; };

/* ---------- sound ---------- */
let AC = null;
const ac = () => { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; };
function tone(f, t0, dur, type = 'triangle', vol = .16, f2) {
  const a = ac(), o = a.createOscillator(), g = a.createGain(), T = a.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f, T); if (f2) o.frequency.exponentialRampToValueAtTime(f2, T + dur);
  g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(vol, T + .015); g.gain.exponentialRampToValueAtTime(.001, T + dur);
  o.connect(g).connect(a.destination); o.start(T); o.stop(T + dur + .05);
}
window.sing = b => { tone(b, 0, .15); tone(b * 1.25, .11, .15); tone(b * 1.5, .22, .32); };
const tick = () => tone(1800, 0, .03, 'square', .03);
const stampSnd = () => { tone(160, 0, .12, 'sine', .25, 60); tone(900, 0, .04, 'square', .03); };

/* count-up numbers */
const countUp = el => $$('[data-count]', el).forEach(n => {
  const to = +n.dataset.count, s = performance.now() + 700;
  const f = t => { const k = Math.min(1, Math.max(0, (t - s) / 1300)); n.textContent = Math.round(to * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
});
for (const s of window.Deck.slides) H[s.id || (s.id = s.className.split(' ')[1])] = { enter: countUp };
const hook = (cls, o) => { const el = $('.' + cls); H[el.id] = { ...o, enter: (e, b) => { countUp(e); o.enter?.(e, b); } }; return el; };
const toStage = (x, y) => { const b = $('#stage').getBoundingClientRect(), s = b.width / 1600; return [(x - b.left) / s, (y - b.top) / s]; };

/* 1 · cover: bouncy letters */
{
  const t = $('#coverT');
  t.innerHTML = [...'Toones'].map((c, i) => `<span class="ch${i === 1 || i === 2 ? ' o' : ''}" style="--c:${i}">${c}</span>`).join('');
}


/* opener: the question */
{
  const M = $('#qMedia');
  const T = [['#bfe0f2', '#8cc46a', 'photo'], ['#f6d3b5', '#c97d52', 'video'], ['#d7e6f6', '#9aa7c2', 'photo'], ['#fde7a6', '#e0a55a', 'video'], ['#cfe8d6', '#5e9f6f', 'photo'], ['#f3d0d8', '#b97a8a', 'video'], ['#d9e2ef', '#7d8aa3', 'photo'], ['#fbe2c4', '#d18a4a', 'video']];
  M.innerHTML = T.map((t, i) => `<div class="tile" style="--g:linear-gradient(${t[0]},#fffdf8);--h:${t[1]};--r:${[-4, 3, -2, 4, -3, 2, -4, 3][i]}deg;--y:${[0, 18, 6, 22, 4, 16, 0, 12][i]}px">${t[2] === 'video' ? '<span class="pl"><svg width="16" height="16" viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="#2e3040"/></svg></span><i>0:42</i>' : '<i>IMG</i>'}</div>`).join('');
  $('#qWave').innerHTML = Array.from({ length: 64 }, (_, k) => `<i style="--k:${k};--h2:${(20 + 80 * Math.abs(Math.sin(k * 0.45) * Math.sin(k * 0.13 + 1))).toFixed(0)}%"></i>`).join('');
  hook('s-q', { enter(e, back) { e.classList.toggle('listen', back); }, step(e, n) { if (n === 2) e.classList.add('listen'); } });
}

/* opener: three things become one */
{
  const el = $('.s-three'), its = $$('.it', el), X = [400, 800, 1200];
  let timer = null, order = [0, 1, 2];
  const stop = () => { clearInterval(timer); timer = null; };
  const place = () => its.forEach((it, i) => it.style.left = X[order.indexOf(i)] + 'px');
  hook('s-three', {
    enter(e, back) { stop(); order = [0, 1, 2]; place(); e.classList.toggle('merge', back); e.classList.remove('cycle'); },
    step(e, n) {
      if (n <= 3) tone(440 + n * 110, 0, .15, 'sine', .08);
      if (n === 4) { e.classList.add('cycle'); let ms = 900; const spin = () => { order.unshift(order.pop()); place(); tick(); ms = Math.max(260, ms * .82); timer = setTimeout(spin, ms); }; timer = setTimeout(spin, 300); }
      if (n === 5) { clearTimeout(timer); timer = null; e.classList.add('merge'); setTimeout(() => { window.sing(523); window.Deck.confetti(800, 300, 90); }, 700); }
    },
    leave() { clearTimeout(timer); timer = null; },
  });
}

/* 2 · team with name strings */
{
  const R = [['Rahul', 'Backend', 'Login, drops and comments', '#C45C3E'], ['Binayak', 'Frontend and ML', 'Characters, games and sound tagging', '#2A5F7A'], ['Pranish', 'Globe and security', 'The 3D globe, backend security, this deck', '#2F6A4A'], ['Anuj', 'Frontend', 'Design, UI and releases', '#D4A030']];
  const box = $('#teamCards'), svg = $('#teamStr'), X = [0, 363, 726, 1088], CX = X.map(x => 96 + x + 160);
  box.innerHTML = R.map((r, i) => `<div class="card tc rv" style="--i:${2 + i};left:${X[i]}px;--c:${r[3]}"><b>${r[0]}</b><em>${r[1]}</em><span>${r[2]}</span></div>`).join('');
  hook('s-team', {
    enter() {
      svg.innerHTML = '';
      const cy = 1660, rr = 1000, sc = 1.15 * rr / 900;
      [-15, -5, 5, 15].forEach((d, i) => {
        const q = d * Math.PI / 180, m = window.CREW[i];
        const hx = 800 + Math.sin(q) * rr, hy = cy - Math.cos(q) * rr - m.h * sc - 20;
        const by = 196 + 176;
        sv('path', { d: `M${CX[i]} ${by} C${CX[i]} ${by + 90} ${hx} ${hy - 90} ${hx} ${hy}`, fill: 'none', stroke: R[i][3], 'stroke-opacity': .55, 'stroke-width': 2.5, 'stroke-dasharray': '2 8', 'stroke-linecap': 'round' }, svg);
        sv('circle', { cx: CX[i], cy: by, r: 5, fill: R[i][3] }, svg);
      });
    },
  });
}

/* 3 · what is Toones + trailer TV */
{
  const el = hook('s-what', {
    enter(e, back) { e.classList.toggle('struck', back); if (!back) setTimeout(() => e.classList.add('struck'), 1500); },
    leave(e) { v.pause(); small(); },
    space() { v.paused ? playBig() : v.pause(); },
    esc() { v.pause(); small(); },
  });
  const v = $('#trailer');
  const small = () => { el.classList.remove('big', 'playing'); document.body.classList.remove('tvbig'); if (v.paused) { v.currentTime = 0; v.load(); } };
  const playBig = () => { el.classList.add('big'); document.body.classList.add('tvbig'); v.muted = false; setTimeout(() => v.play().catch(() => {}), 500); };
  $('#tvPlay').onclick = playBig;
  v.onplay = () => el.classList.add('playing');
  v.onpause = () => el.classList.remove('playing');
  v.onended = () => { small(); v.currentTime = 0; };
  v.onclick = () => { if (!v.paused) v.pause(); else small(); };
}

/* 4 · demo trail map + backup video */
{
  const svg = $('#trailSvg'), map = $('#trail');
  const S = [['Sign in', 'email or Google'], ['Spin the globe', 'search and zoom'], ['Play a Toone', 'who, where, when'], ['Record and pin', 'tag and +40 XP'],
    ['Like and comment', 'shows up for everyone'], ['Feed and friends', 'nearby, new, saved'], ['Bell, inbox, games', 'challenge a friend'], ['Day and night', 'the theme switch']];
  const P = [[120, 96], [330, 82], [550, 106], [770, 92], [770, 300], [550, 316], [330, 300], [120, 316]];
  // decorations: a lake, trees, a compass
  sv('path', { d: 'M600 240c40-24 120-16 140 8s-30 40-90 37-80-21-50-45z', fill: '#d7e9f2' }, svg);
  for (const [x, y] of [[228, 245], [258, 262], [440, 250], [60, 248]]) { sv('circle', { cx: x, cy: y, r: 13, fill: '#c3dcae' }, svg); sv('circle', { cx: x + 10, cy: y + 6, r: 9, fill: '#b2d29b' }, svg); }
    let d = `M${P[0][0]} ${P[0][1] + 26}`;
  for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i]; d += i === 4 ? ` C${x0 + 110} ${y0 + 26} ${x1 + 110} ${y1 + 26} ${x1} ${y1 + 26}` : ` C${(x0 + x1) / 2} ${y0 + 26 + (i % 2 ? -30 : 30)} ${(x0 + x1) / 2} ${y1 + 26} ${x1} ${y1 + 26}`; }
  sv('path', { d, fill: 'none', stroke: '#c9a385', 'stroke-width': 3.5, 'stroke-dasharray': '2 11', 'stroke-linecap': 'round' }, svg);
  S.forEach(([a, b], i) => {
    const s = document.createElement('div'); s.className = 'stop'; s.style.left = P[i][0] + 'px'; s.style.top = P[i][1] + 'px';
    s.innerHTML = `<div class="n">${i + 1}</div><b>${a}</b><span>${b}</span>`;
    s.onclick = () => { s.classList.toggle('done'); if (s.classList.contains('done')) stampSnd(); };
    map.appendChild(s);
  });

}

/* 5 · sound tagging: jars and a receipt printer */
{
  const J = { rain: ['Rain', [['Rain', .82], ['Rain on surface', .64], ['Raindrop', .41], ['Water', .27], ['Vehicle', .04]]],
    street: ['Street', [['Vehicle', .71], ['Traffic noise', .55], ['Car', .43], ['Vehicle horn', .31], ['Speech', .08]]],
    birds: ['Birds', [['Bird', .86], ['Bird call', .69], ['Chirp, tweet', .52], ['Animal', .33], ['Wild animals', .18]]] };
  const jars = $('#jars');
  jars.innerHTML = Object.keys(J).map(k => `<button class="jar" data-k="${k}"><div class="lid"></div><div class="glass"><canvas width="170" height="210"></canvas></div><b>${J[k][0]}</b></button>`).join('');
  const cvs = $$('canvas', jars).map(c => c.getContext('2d'));
  const parts = Array.from({ length: 30 }, () => [Math.random(), Math.random(), Math.random()]);
  window.onFrame = () => {
    if (!document.querySelector('.s-tag.on')) return;
    const t = performance.now() / 1000;
    cvs.forEach((g, j) => {
      g.clearRect(0, 0, 170, 210); g.save(); g.translate(0, -8);
      if (j === 0) { g.fillStyle = '#c9dbef'; g.beginPath(); g.ellipse(85, 60, 60, 24, 0, 0, 7); g.fill(); g.strokeStyle = '#6f9fd0'; g.lineWidth = 3; g.lineCap = 'round';
        parts.forEach(([a, b]) => { const y = 80 + ((b * 140 + t * 120) % 140); g.beginPath(); g.moveTo(25 + a * 120, y); g.lineTo(22 + a * 120, y + 10); g.stroke(); }); }
      if (j === 1) { g.fillStyle = '#d9cbb3'; [[20, 120, 30, 80], [55, 90, 34, 110], [95, 110, 26, 90], [124, 80, 30, 120]].forEach(([x, y, w, h]) => g.fillRect(x, y, w, h)); g.fillStyle = '#7a7f8c'; g.fillRect(0, 196, 170, 24);
        [['#c45c3e', 1], ['#4f8fc4', -1.3], ['#f6c344', .8]].forEach(([c, s], i) => { const x = ((t * 40 * s + i * 70) % 230 + 230) % 230 - 30; g.fillStyle = c; g.beginPath(); g.roundRect(x, 180 + i * 4 - 4, 34, 14, 5); g.fill(); g.fillStyle = '#2b2a3d'; g.beginPath(); g.arc(x + 8, 194 + i * 4 - 4, 4, 0, 7); g.arc(x + 26, 194 + i * 4 - 4, 4, 0, 7); g.fill(); }); }
      if (j === 2) { g.fillStyle = '#86b85c'; g.beginPath(); g.ellipse(85, 230, 100, 50, 0, 0, 7); g.fill(); g.strokeStyle = '#3d4a58'; g.lineWidth = 2.5; g.lineCap = 'round';
        parts.slice(0, 5).forEach(([a, b, c], i) => { const x = 30 + ((a * 120 + t * 20 * (1 + c)) % 120), y = 50 + b * 100 + Math.sin(t * 2 + i) * 8, f = Math.sin(t * 9 + i) * 6; g.beginPath(); g.moveTo(x - 10, y - f); g.quadraticCurveTo(x - 4, y - 2, x, y + 1); g.quadraticCurveTo(x + 4, y - 2, x + 10, y - f); g.stroke(); }); }
      g.restore();
    });
  };
  const noise = (a, sec, brown) => { const b = a.createBuffer(1, a.sampleRate * sec, a.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brown) { l = (l + .02 * w) / 1.02; d[i] = l * 3.5; } else d[i] = w; } return b; };
  function synth(k) {
    const a = ac(), out = a.createGain(); out.gain.value = .8; out.connect(a.destination);
    const T = a.currentTime, DUR = 4, env = (g, v) => { g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + .4); g.gain.setValueAtTime(v, T + DUR - .6); g.gain.linearRampToValueAtTime(0, T + DUR); };
    if (k === 'rain') { const s = a.createBufferSource(); s.buffer = noise(a, DUR); const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = .6; const g = a.createGain(); env(g, .45); s.connect(f).connect(g).connect(out); s.start(T);
      for (let i = 0; i < 60; i++) { const o = a.createOscillator(), gg = a.createGain(), t = T + .3 + Math.random() * (DUR - .8); o.frequency.value = 1800 + Math.random() * 3000; gg.gain.setValueAtTime(.1, t); gg.gain.exponentialRampToValueAtTime(.001, t + .03); o.connect(gg).connect(out); o.start(t); o.stop(t + .05); } }
    else if (k === 'street') { const s = a.createBufferSource(); s.buffer = noise(a, DUR, true); const g = a.createGain(); env(g, .9); s.connect(g).connect(out); s.start(T);
      const o = a.createOscillator(), f = a.createBiquadFilter(), g2 = a.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(70, T); o.frequency.linearRampToValueAtTime(55, T + DUR); f.type = 'lowpass'; f.frequency.value = 500; g2.gain.setValueAtTime(0, T); g2.gain.linearRampToValueAtTime(.25, T + 1.8); g2.gain.linearRampToValueAtTime(0, T + DUR); o.connect(f).connect(g2).connect(out); o.start(T); o.stop(T + DUR);
      for (const [fr, t] of [[440, 2.1], [554, 2.1], [440, 2.6], [554, 2.6]]) { const h = a.createOscillator(), hg = a.createGain(); h.type = 'square'; h.frequency.value = fr; hg.gain.setValueAtTime(.05, T + t); hg.gain.setValueAtTime(0, T + t + .3); h.connect(hg).connect(out); h.start(T + t); h.stop(T + t + .35); } }
    else { let t = .3; while (t < DUR - .4) { const n = 2 + Math.floor(Math.random() * 4); for (let j = 0; j < n; j++) { const o = a.createOscillator(), gg = a.createGain(), st = T + t + j * .09, b = 2400 + Math.random() * 1500; o.frequency.setValueAtTime(b, st); o.frequency.exponentialRampToValueAtTime(b * 1.6, st + .06); gg.gain.setValueAtTime(0, st); gg.gain.linearRampToValueAtTime(.14, st + .01); gg.gain.exponentialRampToValueAtTime(.001, st + .08); o.connect(gg).connect(out); o.start(st); o.stop(st + .1); } t += .35 + Math.random() * .5; } }
  }
  const roll = $('#roll'), slip = $('#slip');
  let run = 0;
  async function print(k) {
    const my = ++run;
    $$('.jar', jars).forEach(j => j.classList.toggle('open', j.dataset.k === k));
    synth(k);
    slip.innerHTML = ''; roll.style.height = '0px';
    await wait(900);
    const lines = [`<div class="c">YAMNet · 521 kinds of sound</div>`, `<div class="c">listening to ${J[k][0].toLowerCase()}.wav</div>`,
      ...J[k][1].map((p, i) => `<div class="row${i ? '' : ' top'}"><span>${esc(p[0])}</span><u></u><span>${p[1].toFixed(2)}</span></div>`),
      `<div class="tag">suggested tag: ${esc(J[k][1][0][0])}</div>`];
    for (const l of lines) {
      if (my !== run) return;
      slip.insertAdjacentHTML('beforeend', l); tick();
      roll.style.height = (slip.offsetHeight + 4) + 'px';
      await wait(280);
    }
  }
  $$('.jar', jars).forEach(j => j.onclick = () => print(j.dataset.k));
  hook('s-tag', { enter() { run++; slip.innerHTML = ''; roll.style.height = '0px'; $$('.jar', jars).forEach(j => j.classList.remove('open')); }, leave() { run++; } });
}

/* 6 · games */
{
  const G = [
    { k: 'LanguageGuessr', c: '#2A5F7A', tn: 'ima', q: 'Hear a phrase. Name the language.', src: 'assets/games/lang-029.mp3', a: 'Nepali', o: ['Hindi', 'Marathi', 'Nepali', 'Urdu'],
      text: 'प्वाँप्वाँ गर्दै बस आयो, रोके एकै छिन ।', where: 'Nepal, and parts of India and Bhutan', fact: 'Nepali is written in Devanagari like Hindi, and its everyday greeting is "namaste".', credit: 'Common Voice 17.0, CC0 1.0' },
    { k: 'InstrumentGuessr', c: '#C45C3E', tn: 'tomo', q: 'A few notes. Which instrument?', src: 'assets/games/inst-007.mp3', a: 'Bagpipes', o: ['Accordion', 'Oboe', 'Bagpipes', 'Hurdy-gurdy'],
      img: 'assets/games/inst-007.webp', where: 'Scotland, for the Great Highland bagpipe', fact: 'A piper never stops to breathe: an arm squeezes air from the bag while the drones hold one note.', credit: 'Urkki69 on Freesound, CC0 1.0 · photo: Chris 73, public domain' },
    { k: 'AnimalSoundGuessr', c: '#2F6A4A', tn: 'moss', q: 'Who made that noise?', src: 'assets/games/anim-008.mp3', a: 'Barred owl', o: ['Great horned owl', 'Barred owl', 'Mourning dove', 'Eastern screech owl'],
      img: 'assets/games/anim-008.webp', where: 'Forests of eastern North America', fact: 'Birders remember its hoot as "Who cooks for you? Who cooks for you-all?"', credit: 'Chase Harris on iNaturalist, CC0 1.0 · photo: Andy Reago & Chrissy McClarren, CC BY 2.0' },
  ];
  const boxes = $('#gboxes'), box = $('#ground'), credit = $('#gcredit'), lv = $('#lv'), bar = $('#xpbar'), xpn = $('#xpn');
  let gi = 0, audio = null, timer = null, left = 15, done = false, xp = 70;
  const paintXp = () => { lv.textContent = 'LV ' + (Math.floor(xp / 100) + 1); bar.style.width = (xp % 100) + '%'; xpn.textContent = xp + ' XP'; };
  G.forEach((g, i) => {
    const b = document.createElement('button'); b.className = 'bx'; b.style.setProperty('--c', g.c);
    const t = document.createElementNS(NS, 'svg'); Object.assign(t.dataset, { color: g.tn, w: 34, h: 40, face: 'happy' }); t.setAttribute('class', 'toonie'); Object.assign(t.dataset, { w: 22, h: 26 }); window.drawToonie(t);
    b.appendChild(t); b.insertAdjacentHTML('beforeend', `<span>${g.k}</span>`); b.onclick = () => render(i); boxes.appendChild(b);
  });
  const stop = () => { if (audio) audio.pause(); clearInterval(timer); timer = null; };
  function render(i) {
    stop(); gi = i; done = false; left = 15; const g = G[i];
    $$('.bx', boxes).forEach((b, j) => b.classList.toggle('on', j === i));
    box.style.setProperty('--c', g.c);
    box.innerHTML = `<div class="top"><button class="pb" id="gplay"><svg class="t" viewBox="0 0 122 122"><circle cx="61" cy="61" r="56" fill="none" stroke="rgba(0,0,0,.08)" stroke-width="7"/><circle id="gring" cx="61" cy="61" r="56" fill="none" stroke="#f6c344" stroke-width="7" stroke-linecap="round" stroke-dasharray="352" stroke-dashoffset="0"/></svg><svg width="40" height="40" viewBox="0 0 24 24" id="gico"><path d="M6 3l15 9-15 9z" fill="#fffaf0"/></svg></button>
      <div class="q"><b>${g.k}</b><span>${g.q} <span id="gleft"></span></span></div></div>
      <div class="opts">${g.o.map(o => `<button data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>
      <div class="rev" id="grev">${g.img ? `<img src="${g.img}" alt="">` : `<p lang="hi" style="font-size:28px;max-width:300px;line-height:1.3;color:${g.c}">${g.text}</p>`}<p><b>${g.a}</b> · ${g.where}<br>${g.fact}</p></div>`;
    credit.textContent = 'Clip: ' + g.credit;
    $('#gplay').onclick = play;
    $$('.opts button', box).forEach(b => b.onclick = () => answer(b));
  }
  function play() {
    const g = G[gi];
    if (!audio || audio.dataset.src !== g.src) { stop(); audio = new Audio(g.src); audio.dataset.src = g.src; }
    audio.currentTime = 0; audio.play().catch(() => {});
    $('#gico').innerHTML = '<path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="#fffaf0"/>';
    audio.onended = () => { const ic = $('#gico'); if (ic) ic.innerHTML = '<path d="M6 3l15 9-15 9z" fill="#fffaf0"/>'; };
    if (!timer && !done) timer = setInterval(() => { left--; $('#gring')?.setAttribute('stroke-dashoffset', 352 * (1 - left / 15)); const l = $('#gleft'); if (l) l.textContent = `· ${left}s`; if (left <= 0) answer(null); }, 1000);
  }
  function answer(b) {
    if (done) return; done = true; clearInterval(timer); timer = null;
    const g = G[gi];
    $$('.opts button', box).forEach(x => { if (x.dataset.o === g.a) x.classList.add('right'); });
    if (b && b.dataset.o !== g.a) { b.classList.add('wrong'); tone(220, 0, .3, 'square', .05, 150); }
    if (b && b.dataset.o === g.a) {
      tone(660, 0, .12); tone(880, .1, .2);
      const r = b.getBoundingClientRect(), [x, y] = toStage(r.left + r.width / 2, r.top);
      window.Deck.confetti(x, y, 30);
      const before = Math.floor(xp / 100); xp += 15; paintXp();
      if (Math.floor(xp / 100) > before) { lv.classList.add('up'); window.sing(523); const r2 = lv.getBoundingClientRect(), [lx, ly] = toStage(r2.left + r2.width / 2, r2.top + r2.height / 2); window.Deck.confetti(lx, ly, 70); setTimeout(() => lv.classList.remove('up'), 1200); }
    }
    $('#grev').classList.add('on');
  }
  paintXp(); render(0);
  hook('s-games', { enter() { render(gi); }, leave: stop });
}

/* 7 · design: clay and the Toonies */
{
  const cmp = $('#cmp'); let drag = false;
  const set = e => { const r = cmp.getBoundingClientRect(); cmp.style.setProperty('--x', Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100)) + '%'); };
  cmp.onpointerdown = e => { drag = true; cmp.setPointerCapture(e.pointerId); set(e); };
  cmp.onpointermove = e => drag && set(e);
  cmp.onpointerup = () => drag = false;
  $('#clayBtn').onclick = () => tone(330, 0, .12, 'sine', .12, 180);
  const T = [['moss', 'Moss', 170, 104, 392], ['ima', 'Ima', 92, 124, 440], ['sol', 'Sol', 104, 140, 494], ['tomo', 'Tomo', 150, 230, 523], ['ned', 'Ned', 84, 84, 587]];
  const st = $('#tnStage'), K = .62;
  T.forEach(([c, n, w, h, f]) => {
    const d = document.createElement('div'); d.className = 'tn';
    const t = document.createElementNS(NS, 'svg'); t.setAttribute('class', 'toonie');
    Object.assign(t.dataset, { color: c, w: Math.round(w * K), h: Math.round(h * K), face: 'look' });
    window.drawToonie(t);
    t.addEventListener('click', () => { t.classList.remove('hop'); void t.getBoundingClientRect(); t.classList.add('hop'); window.sing(f); });
    d.appendChild(t); d.insertAdjacentHTML('beforeend', `<b>${n}</b>`); st.appendChild(d);
  });
  const sec = $('.s-design');
  addEventListener('pointermove', e => {
    if (!sec.classList.contains('on')) return;
    $$('.pupil', st).forEach(p => {
      const r = p.parentNode.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy) || 1, m = +p.dataset.max;
      p.setAttribute('cx', dx / d * Math.min(m, d / 20)); p.setAttribute('cy', dy / d * Math.min(m, d / 20));
    });
  });
  hook('s-design', {
    enter() {
      const keys = [50, 80, 22, 50]; let s = null;
      const f = t => { if (s === null) s = t + 1300; const k = (t - s) / 2600; if (k < 0) return requestAnimationFrame(f); if (k >= 1) return cmp.style.setProperty('--x', '50%');
        const g = Math.min(2, Math.floor(k * 3)), u = k * 3 - g, e = u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2; cmp.style.setProperty('--x', keys[g] + (keys[g + 1] - keys[g]) * e + '%'); requestAnimationFrame(f); };
      requestAnimationFrame(f);
    },
  });
}

/* 8 · tech stack as a system diagram */
{
  const svg = $('#gd'), why = $('#why');
  const G = [
    { id: 'client', x: 0, y: 0, w: 400, h: 350, name: 'Browser', host: 'hosted on Vercel', fill: '#eef5fb', st: '#a9c4dc', ac: '#4d7fa6' },
    { id: 'server', x: 504, y: 0, w: 400, h: 350, name: 'API server', host: 'hosted on Render', fill: '#fcf0ea', st: '#e2b5a3', ac: '#c8694c' },
    { id: 'data', x: 1008, y: 0, w: 400, h: 156, name: 'Database', host: 'MongoDB Atlas', fill: '#eef5e7', st: '#aecb9f', ac: '#5b8c4a' },
    { id: 'ext', x: 1008, y: 170, w: 400, h: 180, name: 'Outside services', host: '', fill: '#f3f1f7', st: '#c2bcd3', ac: '#7a6f9a' },
    { id: 'ci', x: 0, y: 372, w: 1408, h: 68, name: '', host: '', fill: '#fcf6e1', st: '#dcc88f', ac: '#b8892b' },
  ];
  const N = [
    ['ui', 'client', 0, 'React + Vite', 'home, feed, games, auth pages', 'react', 'We all knew React. Vite builds fast and Vitest uses the same setup.'],
    ['map', 'client', 1, 'MapLibre globe', 'the 3D map on the home page', 'maplibre', 'An open-source 3D globe with free OpenFreeMap tiles, so there is no map bill.'],
    ['yam', 'client', 2, 'YAMNet tagger', 'TensorFlow.js, runs on the device', 'tensorflow', 'Tagging runs in the browser, so it is free and the clip stays private.'],
    ['game', 'client', 3, 'Games', 'seeded rounds, d3-geo mini globes', 'd3', 'Rounds come from a seed, so a challenge gives both players the same five.'],
    ['api', 'client', 4, 'api.ts', 'one client for every request', 'typescript', 'Every request goes through one client that adds the JWT, so no page forgets it.'],
    ['exp', 'server', 0, 'Express app', 'Node.js + TypeScript', 'nodedotjs', 'Small and familiar, and TypeScript on both sides means anyone could work on either repo.'],
    ['mid', 'server', 1, 'Middleware', 'CORS, session, rate limits, auth', 'jsonwebtokens', 'Every request passes the same checks in the same order before it reaches a route.'],
    ['rt', 'server', 2, 'Routes', '10 routers, about 40 endpoints', null, 'Grouped by feature: auth, sounds, comments, games, friends, notifications, users.'],
    ['mdl', 'server', 3, 'Mongoose models', '11 schemas with indexes', 'mongoose', 'Schemas and indexes live in code: unique pairs, TTL clean-up and 2dsphere for the map.'],
    ['mail', 'server', 4, 'Mailer', 'nodemailer', null, 'Sends password reset and email verification links.'],
    ['col', 'data', 0, 'Collections', 'users, sounds, likes, scores…', 'mongodb', 'Flexible documents fit drops, likes and game scores, and Atlas runs the database for us.'],
    ['gfs', 'data', 1, 'GridFS', 'audio and photo files', 'mongodb', 'Audio and photos live in the same database, split into chunks.'],
    ['ggl', 'ext', 0, 'Google Sign-In', '', 'google', 'One-click accounts. Our server checks Google\'s token before trusting it.'],
    ['ofm', 'ext', 1, 'OpenFreeMap tiles', '', null, 'Free map tiles for the globe.'],
    ['smtp', 'ext', 2, 'SMTP email', '', null, 'Any mail provider works. Without it, reset links can\'t be sent, so production requires it.'],
  ];
  const CI = [['gh', 190, 300, 'GitHub', '2 repos, issues, pull requests', 'github', 'Two repos, issues as our to-do list, and a pull request for every change.'],
    ['act', 540, 420, 'GitHub Actions', 'lint · tests · CSS · game data · build', 'githubactions', 'Five checks run on every pull request. Red means it doesn\'t merge.'],
    ['dep', 1040, 350, 'Vercel + Render', 'deploy the app and the API', 'vercel', 'Merging to main rebuilds the app on Vercel and redeploys the API on Render.']];
  const E = [['api', 'exp', 'HTTPS + JWT', 452], ['exp', 'mid', ''], ['mid', 'rt', ''], ['rt', 'mdl', ''],
    ['mdl', 'col', 'queries', 946], ['rt', 'gfs', '', 966], ['rt', 'ggl', '', 986],
    ['mail', 'smtp', '', 956], ['map', 'ofm', 'map tiles', 0], ['gh', 'act', ''], ['act', 'dep', 'merge to main']];
  const defs = sv('defs', {}, svg);
  const mar = sv('marker', { id: 'gdh', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs);
  sv('path', { d: 'M0 0L10 5 0 10z', fill: '#8a8d9e' }, mar);
  const groups = {};
  G.forEach(g => {
    groups[g.id] = g;
    sv('rect', { x: g.x, y: g.y, width: g.w, height: g.h, rx: 16, fill: g.fill, stroke: g.st, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, svg);
    if (g.name) { sv('text', { x: g.x + 18, y: g.y + 28, 'font-family': 'Fredoka', 'font-weight': 600, 'font-size': 22, fill: g.ac }, svg, g.name); if (g.host) sv('text', { x: g.x + g.w - 18, y: g.y + 28, 'text-anchor': 'end', 'font-size': 18, fill: '#505366' }, svg, g.host); }
  });
  sv('text', { x: 20, y: 412, 'font-family': 'Fredoka', 'font-weight': 600, 'font-size': 20, fill: '#b8892b' }, svg, 'Build and deploy');
  const box = {}, edgeLayer = sv('g', {}, svg), nodeLayer = sv('g', {}, svg);
  const node = (id, x, y, w, h, title, sub, logo, ac, text) => {
    const g = sv('g', { class: 'node', 'data-id': id }, nodeLayer);
    sv('rect', { class: 'b', x, y, width: w, height: h, rx: 10, fill: '#fffdf8', stroke: ac, 'stroke-width': 1.5 }, g);
    sv('rect', { x, y: y + 8, width: 4, height: h - 16, rx: 2, fill: ac }, g);
    const tx = x + 46;
    if (logo) sv('image', { href: `assets/logos/${logo}.svg`, x: x + 14, y: y + h / 2 - 11, width: 22, height: 22 }, g);
    else sv('circle', { cx: x + 25, cy: y + h / 2, r: 6, fill: ac }, g);
    if (sub && h >= 46) { sv('text', { x: tx, y: y + 21, 'font-family': 'Fredoka', 'font-weight': 600, 'font-size': 20, fill: '#2e3040' }, g, title); sv('text', { x: tx, y: y + 41, 'font-size': 17, fill: '#505366' }, g, sub); }
    else sv('text', { x: tx, y: y + h / 2 + 7, 'font-family': 'Fredoka', 'font-weight': 600, 'font-size': 20, fill: '#2e3040' }, g, title);
    box[id] = { x, y, w, h, text, title, logo, el: g };
    g.addEventListener('click', () => pick(id));
  };
  N.forEach(([id, gid, i, t, s, logo, txt]) => {
    const g = groups[gid];
    if (gid === 'data') node(id, g.x + 18, g.y + 44 + i * 54, g.w - 36, 46, t, s, logo, g.ac, txt);
    else if (gid === 'ext') node(id, g.x + 18, g.y + 42 + i * 46, g.w - 36, 38, t, s, logo, g.ac, txt);
    else node(id, g.x + 18, g.y + 44 + i * 60, g.w - 36, 50, t, s, logo, g.ac, txt);
  });
  CI.forEach(([id, x, w, t, s, logo, txt]) => node(id, x, 383, w, 46, t, s, logo, '#b8892b', txt));
  const edges = [];
  E.forEach(([a, b, label, vx]) => {
    const A = box[a], B = box[b]; let pts;
    if (A.x === B.x) pts = [[A.x + A.w / 2, A.y + A.h], [B.x + B.w / 2, B.y]];
    else if (A.y === B.y) pts = [[A.x + A.w, A.y + A.h / 2], [B.x, B.y + B.h / 2]];
    else if (a === 'map') pts = [[A.x + A.w, A.y + A.h / 2], [440, A.y + A.h / 2], [440, 361], [926, 361], [926, B.y + B.h / 2], [B.x, B.y + B.h / 2]];
    else { const y0 = A.y + A.h / 2, y1 = B.y + B.h / 2; pts = [[A.x + A.w, y0], [vx, y0], [vx, y1], [B.x, y1]]; }
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x, y] = pts[i], [px, py] = pts[i - 1], nx = pts[i + 1];
      if (nx) { const r = Math.min(10, Math.abs(y - py) / 2 || 10, Math.abs(nx[1] - y) / 2 || 10), dx1 = Math.sign(x - px), dy1 = Math.sign(y - py), dx2 = Math.sign(nx[0] - x), dy2 = Math.sign(nx[1] - y);
        if (!(dx1 === dx2 && dy1 === dy2)) { d += ` L${x - dx1 * r} ${y - dy1 * r} Q${x} ${y} ${x + dx2 * r} ${y + dy2 * r}`; continue; } }
      d += ` L${x} ${y}`;
    }
    const p = sv('path', { d, fill: 'none', stroke: '#8a8d9e', 'stroke-width': 2, 'marker-end': 'url(#gdh)', class: 'edge' }, edgeLayer);
    const e = { a, b, p, lab: null };
    if (label) {
      let lx, ly;
      if (a === 'map') { lx = 683; ly = 361; } else if (pts.length === 2) { lx = (pts[0][0] + pts[1][0]) / 2; ly = pts[0][1]; } else { lx = pts[1][0]; ly = (pts[1][1] + pts[2][1]) / 2; }
      const lg = sv('g', { class: 'edge' }, edgeLayer), tw = label.length * 8.4 + 22;
      sv('rect', { x: lx - tw / 2, y: ly - 14, width: tw, height: 28, rx: 14, fill: '#fffdf8', stroke: '#d6d2c8' }, lg);
      sv('text', { x: lx, y: ly + 5, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 600, fill: '#505366' }, lg, label);
      e.lab = lg;
    }
    edges.push(e);
  });
  const pick = id => {
    const b = box[id]; svg.classList.add('focus');
    $$('.node', svg).forEach(n => { n.classList.toggle('on', n.dataset.id === id); n.classList.remove('hot'); });
    edges.forEach(e => { const on = e.a === id || e.b === id; e.p.classList.toggle('hot', on); e.lab?.classList.toggle('hot', on); if (on) box[e.a === id ? e.b : e.a].el.classList.add('hot'); });
    why.innerHTML = `${b.logo ? `<img src="assets/logos/${b.logo}.svg" alt="">` : ''}<b>${b.title}</b><span>${b.text}</span>`;
    tone(520, 0, .06, 'sine', .05);
  };
  const reset = () => { svg.classList.remove('focus'); $$('.node', svg).forEach(n => n.classList.remove('on', 'hot')); edges.forEach(e => { e.p.classList.remove('hot'); e.lab?.classList.remove('hot'); }); why.innerHTML = '<b>Read it left to right.</b><span>The browser talks to our API, and the API talks to the database. Click any box to see why we picked it.</span>'; };
  svg.addEventListener('click', e => { if (e.target === svg) reset(); });
  reset();
  hook('s-stack', { enter: reset });
}

/* 9 · architecture: a paper plane and passport stamps */
{
  const art = {
    artB: `<svg viewBox="0 0 330 250"><ellipse cx="165" cy="244" rx="130" ry="10" fill="rgba(40,70,30,.18)"/><rect x="65" y="110" width="200" height="134" rx="8" fill="#fbf0dc"/><path d="M45 116 165 30 285 116z" fill="#c45c3e"/><rect x="95" y="140" width="140" height="80" rx="8" fill="#3d4a58"/><circle cx="165" cy="180" r="30" fill="#9fd3f0"/><path d="M142 170c10-6 18 2 26-4s14 4 20 0M140 188c12 4 20-4 30 2s12-2 18 0" stroke="#86c062" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="150" y="222" width="30" height="22" fill="#8a5a3c"/></svg>`,
    artA: `<svg viewBox="0 0 330 250"><ellipse cx="165" cy="244" rx="140" ry="10" fill="rgba(40,70,30,.18)"/><rect x="45" y="90" width="240" height="154" rx="6" fill="#e9ddc4"/><rect x="35" y="76" width="260" height="22" rx="6" fill="#4f8fc4"/><rect x="120" y="30" width="90" height="52" rx="8" fill="#fffaf0" stroke="#4f8fc4" stroke-width="4"/><text x="165" y="66" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="28" fill="#2b2a3d">API</text><rect x="135" y="160" width="60" height="84" rx="30" fill="#8a5a3c" id="apiDoor"/><rect x="65" y="120" width="44" height="40" rx="6" fill="#9fd3f0"/><rect x="221" y="120" width="44" height="40" rx="6" fill="#9fd3f0"/><rect x="285" y="40" width="4" height="60" fill="#6b4b3a"/><path d="M289 40l30 8-30 8z" fill="#f2c46b"/></svg>`,
    artD: `<svg viewBox="0 0 330 250"><ellipse cx="165" cy="244" rx="140" ry="10" fill="rgba(40,70,30,.18)"/><path d="M30 92 165 30 300 92z" fill="#d9c59a"/><rect x="40" y="92" width="250" height="140" fill="#efe3c8"/>${[0, 1, 2, 3, 4].map(i => `<rect x="${56 + i * 48}" y="104" width="18" height="128" fill="#fffaf0"/>`).join('')}<rect x="30" y="230" width="270" height="14" fill="#cdb78a"/><g fill="#c45c3e"><rect x="80" y="62" width="40" height="8" rx="3"/><rect x="140" y="58" width="50" height="8" rx="3" fill="#4f8fc4"/><rect x="210" y="62" width="34" height="8" rx="3" fill="#6fb25a"/></g></svg>`,
  };
  for (const k in art) $('#' + k).innerHTML = art[k];
  const STAMPS = ['CORS', 'JSON', 'session', 'rate limit', 'login'];
  const stamps = $('#stamps');
  stamps.innerHTML = STAMPS.map(s => `<span class="st">${s}</span>`).join('');
  const fly = $('#fly');
  const trail = sv('path', { d: '', fill: 'none', stroke: '#c8694c', 'stroke-width': 3, 'stroke-dasharray': '2 10', 'stroke-linecap': 'round' }, fly);
  const plane = sv('g', { opacity: 0 }, fly);
  sv('path', { d: 'M-26-10 26 0-26 12-16 1z', fill: '#fffaf0', stroke: '#2b2a3d', 'stroke-width': 2, 'stroke-linejoin': 'round' }, plane);
  sv('path', { d: 'M-16 1 26 0-12 6z', fill: '#e8ddc6' }, plane);
  const PT = { B: [165, 100], A: [704, 100], D: [1243, 100] };
  const log = $('#alog');
  const FLOW = {
    drop: [['B', 'You record rain. YAMNet suggests "Rain".'], ['A', 'POST /sounds with the audio and your token'], ['$', 'CORS', 'JSON', 'session', 'login'], ['=', 'multer reads the audio file'], ['D', 'audio saved in GridFS, the Toone saved with its map point, +40 XP'], ['B', '201 Created. A new pin appears on the globe.']],
    game: [['B', 'You finish 5 rounds of a daily game'], ['A', 'POST /games/:game/scores'], ['$', 'CORS', 'JSON', 'session', 'rate limit', 'login'], ['D', 'one daily score per game (a unique index), +15 XP'], ['B', 'Leaderboard and streak update']],
    google: [['B', 'You press "Continue with Google"'], ['A', 'POST /auth/google with Google\'s ID token'], ['$', 'CORS', 'JSON', 'rate limit'], ['=', 'the server checks the token with Google'], ['D', 'find or create your account'], ['B', 'You get our JWT, sent with every request after']],
  };
  let run = 0, pts = [];
  const flyTo = (a, b, my) => new Promise(res => {
    const [x0, y0] = a, [x1, y1] = b;
    const cx = (x0 + x1) / 2, cy = Math.min(y0, y1) - 110, t0 = performance.now(), dur = 1300;
    const f = t => { if (my !== run) return res(); const k = Math.min(1, (t - t0) / dur), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      const x = (1 - e) ** 2 * x0 + 2 * (1 - e) * e * cx + e * e * x1, y = (1 - e) ** 2 * y0 + 2 * (1 - e) * e * cy + e * e * y1;
      const dx = 2 * (1 - e) * (cx - x0) + 2 * e * (x1 - cx), dy = 2 * (1 - e) * (cy - y0) + 2 * e * (y1 - cy);
      plane.setAttribute('transform', `translate(${x} ${y}) rotate(${Math.atan2(dy, dx) * 180 / Math.PI})`);
      pts.push(`${x.toFixed(1)} ${y.toFixed(1)}`); trail.setAttribute('d', 'M' + pts.join(' L'));
      k < 1 ? requestAnimationFrame(f) : res(); };
    requestAnimationFrame(f);
  });
  async function flow(k) {
    const my = ++run; pts = []; trail.setAttribute('d', ''); $$('.st', stamps).forEach(s => s.classList.remove('on'));
    let at = PT.B; plane.setAttribute('opacity', 1); plane.setAttribute('transform', `translate(${at[0]} ${at[1]})`);
    for (const step of FLOW[k]) {
      if (my !== run) return;
      if (step[0] === '$') { for (const s of step.slice(1)) { if (my !== run) return; $$('.st', stamps)[STAMPS.indexOf(s)].classList.add('on'); stampSnd(); log.textContent = `checked: ${s}`; await wait(420); } continue; }
      if (step[0] === '=') { log.textContent = step[1]; await wait(1100); continue; }
      const to = PT[step[0]];
      if (to !== at) { await flyTo(at, to, my); at = to; }
      log.textContent = step[1]; tone(620, 0, .08, 'sine', .08); await wait(1100);
    }
    if (my === run) plane.setAttribute('opacity', 0);
  }
  $$('.s-arch [data-f]').forEach(b => b.onclick = () => { $$('.s-arch [data-f]').forEach(x => x.classList.toggle('soft', x !== b)); flow(b.dataset.f); });
  hook('s-arch', { leave() { run++; plane.setAttribute('opacity', 0); } });
}

/* 10 · database card catalog */
{
  const D = [
    ['users', ['email · unique', 'username · unique', 'displayName', 'passwordHash', 'googleId', 'xp, emailVerified', 'bio, look'], '', 'Accounts. XP and levels live here.'],
    ['sounds', ['userId → users', 'title, description', 'category, tags', 'location · GeoJSON point', 'audio → GridFS', 'photos → GridFS', 'like and comment counts'], 'g', 'Every Toone. The 2dsphere index finds what is near a spot on the map.'],
    ['likes', ['userId → users', 'soundId → sounds'], 'u', 'One like per person per Toone.'],
    ['listens', ['userId → users', 'soundId → sounds'], 'u', 'Only the first listen gives XP.'],
    ['comments', ['soundId → sounds', 'userId → users', 'text'], '', 'Comments under a Toone.'],
    ['follows', ['followerId → users', 'followingId → users'], 'u', 'Friends, for leaderboards and the bell.'],
    ['gamescores', ['userId → users', 'game, mode, score', 'day (UTC)'], 'u', 'One ranked run per game per day.'],
    ['gamechallenges', ['fromId → users', 'toId → users', 'game, seed', 'both scores'], '', 'Both players get the same seed.'],
    ['notifications', ['userId → users', 'actorId → users', 'type, soundId', 'readAt'], 't', 'Delete themselves after 60 days.'],
    ['passwordresets', ['userId → users', 'tokenHash', 'expiresAt'], 't', 'Only a hash is stored, and the link expires.'],
    ['emailverifications', ['userId → users', 'tokenHash', 'expiresAt'], 't', 'Same idea as password resets.'],
    ['GridFS', ['audio files in chunks', 'photo files in chunks'], '', 'Big files are split into chunks inside MongoDB.'],
  ];
  const TG = { g: ['2dsphere', '#d5ebc9'], u: ['unique', '#d9e7f6'], t: ['TTL', '#fbedc2'] };
  const cab = $('#cab'), ic = $('#icard');
  cab.innerHTML = D.map((d, i) => `<button class="dr" data-i="${i}"><span class="lb">${d[0]}</span><span class="knob"></span>${d[2] ? `<span class="tg" style="background:${TG[d[2]][1]}">${TG[d[2]][0]}</span>` : ''}</button>`).join('');
  const pick = i => {
    const d = D[i], refs = d[1].map(f => (f.match(/→ (\w+)/) || [])[1]).filter(Boolean);
    $$('.dr', cab).forEach((b, j) => { b.classList.toggle('on', j === i); b.classList.toggle('ref', refs.includes(D[j][0])); });
    ic.innerHTML = `<h3>${d[0]}</h3>${d[1].map(f => `<p>${esc(f).replace(/→ (\w+)/, '<i>→ $1</i>')}</p>`).join('')}<p class="w">${d[3]}</p>`;
    ic.animate([{ transform: 'translateY(20px)', opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 400, easing: 'cubic-bezier(.3,1.4,.5,1)' });
    tone(300, 0, .06, 'square', .03);
  };
  $$('.dr', cab).forEach(b => b.onclick = () => pick(+b.dataset.i));
  pick(1);
}

/* 11 · security: guess a password */
{
  const door = $('#door'), pad = $('#pad'), tally = $('#tally'), resp = $('#resp'), gs = $('#guess');
  const GUESS = ['password', '123456', 'toones2026', 'qwerty', 'letmein', 'rahul123', 'iloveyou', 'caldwell', 'sunshine', 'hunter2', 'pleasework', 'admin'];
  let n = 0;
  const draw = () => {
    let s = '<svg width="300" height="50" viewBox="0 0 300 50" style="display:block">';
    for (let i = 0; i < Math.min(n, 11); i++) { const g = Math.floor(i / 5), j = i % 5, x = g * 80 + j * 12 + 6;
      s += j === 4 ? `<path d="M${g * 80 + 1} 38 L${g * 80 + 56} 10" stroke="#2b2a3d" stroke-width="3.5" stroke-linecap="round"/>` : `<path d="M${x} ${8 + (i * 7 % 4)} L${x + 2} 44" stroke="#2b2a3d" stroke-width="3.5" stroke-linecap="round"/>`; }
    tally.innerHTML = s + '</svg>';
  };
  $('#tryBtn').onclick = () => {
    gs.textContent = GUESS[n % GUESS.length]; n++; draw();
    pad.classList.add('no'); setTimeout(() => pad.classList.remove('no'), 250);
    if (n <= 10) { resp.innerHTML = `<span class="e">401</span> Invalid credentials.<br>${10 - n} tries left`; tone(200, 0, .12, 'square', .05); }
    else { door.classList.add('locked'); pad.classList.add('no'); resp.innerHTML = `<span class="e">429</span> Too many login attempts. Try again in 15 minutes.`; stampSnd(); }
  };
  $('#tryReset').onclick = () => { n = 0; draw(); door.classList.remove('locked'); pad.classList.remove('no'); resp.innerHTML = ''; gs.textContent = '••••••••'; };
}

/* 12 · testing signals */
{
  const GT = [['Lint', 'ESLint, no errors'], ['Unit tests', 'Vitest'], ['CSS check', 'every stylesheet builds'], ['Game data', '90 clips, all licensed'], ['Build', 'type-check + build']];
  const road = $('#road'), verdict = $('#verdict');
  const paint = () => { road.innerHTML = GT.map((g, i) => `<div class="sig" style="left:${i * 292}px"><div class="box"><i></i><i></i><i></i></div><div class="pole"></div><b>${g[0]}</b><span>${g[1]}</span></div>`).join(''); verdict.textContent = ''; };
  paint(); let run = 0;
  async function ci(bug) {
    const my = ++run; paint();
    for (let i = 0; i < GT.length; i++) {
      const s = $$('.sig', road)[i]; s.classList.add('run'); await wait(700); if (my !== run) return; s.classList.remove('run');
      if (bug && i === 2) { s.classList.add('bad'); verdict.innerHTML = '<span style="color:#b8452c">Stopped. Fix it before merging.</span>'; tone(160, 0, .4, 'sawtooth', .05); return; }
      s.classList.add('ok'); tone(560 + i * 90, 0, .1, 'sine', .08);
    }
    verdict.innerHTML = '<span style="color:#4f8a43">All green, ready to merge.</span>';
  }
  $('#ciGo').onclick = () => ci(false);
  hook('s-test', { enter() { run++; paint(); }, leave() { run++; } });
}

/* 13 · deployment train */
{
  const svg = $('#rail');
  const MAIN = 270, BR = 92;
  const track = (d, w = 1) => { sv('path', { d, fill: 'none', stroke: '#d3bea0', 'stroke-width': 26 * w, 'stroke-dasharray': '6 14', 'stroke-linecap': 'butt' }, svg); sv('path', { d, fill: 'none', stroke: '#9aa2ad', 'stroke-width': 4, transform: 'translate(0 -8)' }, svg); sv('path', { d, fill: 'none', stroke: '#9aa2ad', 'stroke-width': 4, transform: 'translate(0 8)' }, svg); };
  const bpath = `M200 ${MAIN} C280 ${MAIN} 260 ${BR} 360 ${BR} H1000 C1100 ${BR} 1080 ${MAIN} 1180 ${MAIN}`;
  track(`M0 ${MAIN} H1408`); track(bpath);
  const T = (x, y, s, o = {}) => sv('text', { x, y, 'font-family': o.f || 'Fredoka', 'font-weight': o.w || 600, 'font-size': o.s || 24, fill: o.c || '#2b2a3d', 'text-anchor': o.a || 'middle' }, svg, s);
  T(0, MAIN + 50, 'main branch', { s: 20, c: '#636678', a: 'start' });
  T(370, BR - 36, 'feature branch', { s: 20, c: '#c8694c', a: 'start' });
  // CI signal
  const sig = sv('g', { transform: `translate(600 ${BR - 30})` }, svg);
  sv('rect', { x: -4, y: -10, width: 8, height: 40, fill: '#5f6b7d' }, sig); sv('rect', { x: -16, y: -90, width: 32, height: 82, rx: 10, fill: '#3d4a58' }, sig);
  const lights = ['#ff6b5b', '#f6c344', '#7ed37f'].map((c, i) => sv('circle', { cx: 0, cy: -76 + i * 25, r: 9, fill: 'rgba(255,255,255,.15)', 'data-c': c }, sig));
  T(600, BR + 66, 'CI checks', { s: 22 });
  // review booth
  const rv = sv('g', { transform: `translate(830 ${BR - 30})` }, svg);
  sv('rect', { x: -40, y: -50, width: 80, height: 50, rx: 6, fill: '#fbf0dc' }, rv); sv('path', { d: 'M-50-48 0-80 50-48z', fill: '#4f8fc4' }, rv);
  T(830, BR + 66, 'review', { s: 22 });
  const ok = sv('text', { x: 830, y: BR - 94, 'text-anchor': 'middle', 'font-family': 'Fredoka', 'font-weight': 600, 'font-size': 22, fill: '#4f8a43', opacity: 0 }, svg, 'Approved ✓');
  // stations
  const st = [[1230, 'Vercel', 'the app'], [1342, 'Render', 'the API']].map(([x, n, s]) => { const g = sv('g', { transform: `translate(${x} ${MAIN - 34})`, opacity: .45 }, svg);
    sv('rect', { x: -48, y: -70, width: 96, height: 70, rx: 8, fill: '#fffaf0', stroke: '#c9b48f', 'stroke-width': 3 }, g); sv('path', { d: 'M-56-66 0-104 56-66z', fill: '#c45c3e' }, g);
    sv('text', { y: -34, 'text-anchor': 'middle', 'font-family': 'Fredoka', 'font-weight': 600, 'font-size': 22, fill: '#2b2a3d' }, g, n);
    sv('text', { y: -12, 'text-anchor': 'middle', 'font-size': 16, fill: '#636678' }, g, s); return g; });
  const live = T(1286, MAIN + 62, 'Live', { s: 28, c: '#4f8a43' }); live.setAttribute('opacity', 0);
  const merged = T(1180, MAIN - 40, 'Merged', { s: 22, c: '#c8694c' }); merged.setAttribute('opacity', 0);
  // the train
  const route = sv('path', { d: `M-200 ${MAIN} H200 ` + bpath.slice(bpath.indexOf('C')) + ` H1286`, fill: 'none', stroke: 'none' }, svg);
  const L = route.getTotalLength();
  const cars = [0, 1, 2, 3].map(i => { const g = sv('g', {}, svg);
    if (i === 0) { sv('rect', { x: -34, y: -38, width: 68, height: 30, rx: 8, fill: '#c45c3e' }, g); sv('rect', { x: -30, y: -60, width: 30, height: 26, rx: 5, fill: '#9a3f28' }, g); sv('rect', { x: 12, y: -56, width: 12, height: 20, rx: 3, fill: '#2b2a3d' }, g); }
    else { sv('rect', { x: -28, y: -34, width: 56, height: 26, rx: 6, fill: ['#f6c344', '#4f8fc4', '#6fb25a'][i - 1] }, g); sv('circle', { cx: 0, cy: -21, r: 6, fill: '#fffaf0' }, g); }
    sv('circle', { cx: -16, cy: -6, r: 7, fill: '#2b2a3d' }, g); sv('circle', { cx: 16, cy: -6, r: 7, fill: '#2b2a3d' }, g); return g; });
  const place = s => cars.forEach((g, i) => { const d = Math.max(0, Math.min(L, s - i * 72)), p = route.getPointAtLength(d), q = route.getPointAtLength(Math.min(L, d + 2)); g.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI})`); });
  const at = x => { let lo = 0, hi = L; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; route.getPointAtLength(m).x < x ? lo = m : hi = m; } return lo; };
  let run = 0, s = 0;
  const roll = (to, my, sp = .5) => new Promise(res => { const f = () => { if (my !== run) return res(); s = Math.min(to, s + sp * 16); place(s); s < to ? requestAnimationFrame(f) : res(); }; f(); });
  const setSig = k => lights.forEach((l, i) => l.setAttribute('fill', i === k ? l.dataset.c : 'rgba(255,255,255,.15)'));
  async function ship() {
    const my = ++run; s = 0; place(0); setSig(0); ok.setAttribute('opacity', 0); merged.setAttribute('opacity', 0); live.setAttribute('opacity', 0); st.forEach(g => g.setAttribute('opacity', .45));
    await wait(400); await roll(at(560) + 60, my); if (my !== run) return;
    setSig(1); tick(); await wait(700); setSig(2); tone(700, 0, .12, 'sine', .08); await wait(400);
    await roll(at(830) + 60, my); if (my !== run) return; ok.setAttribute('opacity', 1); stampSnd(); await wait(600);
    await roll(at(1180) + 60, my); merged.setAttribute('opacity', 1); tone(523, 0, .1); await wait(300);
    await roll(L, my); if (my !== run) return;
    st.forEach(g => g.setAttribute('opacity', 1)); live.setAttribute('opacity', 1); window.sing(523);
  }
  $('#shipGo').onclick = ship;
  place(0); setSig(0);
  hook('s-ship', { enter() { setTimeout(ship, 900); }, leave() { run++; } });
}

/* 14 · code */
{
  const row = ([a, b]) => `<div class="row"><b>${a}</b><span>${b}</span></div>`;
  $('#fe').innerHTML = [['features/home', 'globe, record, bell'], ['features/feed', 'nearby, new, saved, inbox'], ['features/games', '3 games, scores, challenges'], ['features/auth', 'sign-in, sign-up, Google'], ['features/friends', 'friends and profiles'], ['characters', 'the Toonies, drawn in code'], ['lib', 'API client, YAMNet, XP'], ['styles', 'colors for day and night'], ['scripts', 'game data and CSS checks']].map(row).join('');
  $('#be').innerHTML = [['routes', '10 routers, about 40 endpoints'], ['models', '11 Mongoose schemas'], ['middleware', 'login, rate limits, sessions'], ['lib', 'XP, notifications, email, GridFS'], ['config, db', 'settings and connection'], ['tests/unit', '18 files, 124 tests'], ['docs/TESTING.md', 'the test plan, 51 cases'], ['.github/workflows', 'tests on every pull request'], ['render.yaml', 'how Render runs it']].map(row).join('');
}

/* 15 · docs notebook */
{
  const P = [['Technical', '#e4eff7', 'For whoever works on the code next.', [['README in each repo', 'how to run it, settings, deploying'], ['Backend test plan', '51 test cases with IDs'], ['render.yaml', 'describes the server setup']]],
    ['Decisions', '#fbf0cd', 'Why things are the way they are.', [['82 GitHub issues', 'bugs, ideas, what is in or out'], ['49 pull requests', 'each says what changed and why'], ['Code comments', 'only where the code is not obvious']]],
    ['Product', '#f9e5db', 'For people using the app or judging it.', [['This deck and its script', 'plus the trailer'], ['Sound credits page', 'inside the app'], ['Game data', 'every clip has its source and license']]]];
  const L = $('#docL'), R = $('#docR'), tabs = $('#docTabs');
  tabs.innerHTML = P.map((p, i) => `<button style="--c:${p[1]}" data-i="${i}">${p[0]}</button>`).join('');
  const show = i => { const p = P[i]; $$('button', tabs).forEach(b => b.classList.toggle('on', +b.dataset.i === i));
    L.innerHTML = `<h3>${p[0]}</h3><p class="who">${p[2]}</p>`; L.style.background = `linear-gradient(90deg,${p[1]} 88%,#efe8da)`; R.innerHTML = p[3].map(x => `<div class="item"><b>${x[0]}</b><span>${x[1]}</span></div>`).join('');
    R.animate([{ opacity: 0, transform: 'perspective(900px) rotateY(-25deg)', transformOrigin: 'left' }, { opacity: 1, transform: 'none', transformOrigin: 'left' }], { duration: 500, easing: 'ease-out' }); tone(900, 0, .05, 'sine', .04); };
  $$('button', tabs).forEach(b => b.onclick = () => show(+b.dataset.i));
  show(0);
}

/* 16 · progress garden */
{
  const W = [['Sep 28', 13, 'Started both repos, the first layout and login'], ['Oct 5', 5, 'Database schemas: users, sounds, XP, follows'], ['Oct 12', 0, 'No commits this week'],
    ['Oct 19', 17, 'Landing globe, sign-in pages, profile editor, friends'], ['Oct 26', 33, 'Real Toones on the globe, feed photos, friends and profiles'],
    ['Nov 2', 39, 'Sound tagging, Google sign-in, password reset, tests and CI'], ['Nov 9', 1, 'One package update'], ['Nov 16', 17, 'All three games, likes and comments'],
    ['Nov 23', 9, 'Fixes for the live site on Vercel and Render'], ['Nov 30', 8, 'The full list of sound tags, email fixes'], ['Dec 7', 46, 'Big UI update: one style system, bell and inbox, CI fixed']];
  const g = $('#garden'), pk = $('#pk');
  g.innerHTML = W.map((w, i) => `<div class="fl${w[1] < 3 ? ' sprout' : ''}" data-i="${i}" style="left:${46 + i * 91.8}px"><div class="stem" data-h="${Math.max(8, w[1] / 46 * 300)}"></div><div class="hd"></div><em>${w[1]}</em><div class="pot"><b>${w[0]}</b></div></div>`).join('');
  $$('.fl', g).forEach(f => { const i = +f.dataset.i; f.onmouseenter = f.onclick = () => { $$('.fl', g).forEach(x => x.classList.toggle('on', x === f)); pk.innerHTML = `<h3>Week ${i + 1} · ${W[i][1]} commits</h3><p>${W[i][2]}</p>`; tone(400 + W[i][1] * 12, 0, .1, 'sine', .06); }; });
  const grow = on => $$('.fl', g).forEach((f, i) => { const st = $('.stem', f), hd = $('.hd', f), em = $('em', f), h = on ? +st.dataset.h : 0;
    setTimeout(() => { st.style.height = h + 'px'; hd.style.bottom = (52 + h - 6) + 'px'; hd.style.transform = on ? 'scale(1)' : 'scale(0)'; em.style.bottom = (52 + h + 56) + 'px'; }, on ? 600 + i * 90 : 0); });
  hook('s-prog', { enter() { grow(false); requestAnimationFrame(() => grow(true)); pk.innerHTML = '<h3>188 commits in 11 weeks</h3><p>Point at a flower to see what we did that week.</p>'; } });
}

/* 17 · lessons in envelopes */
{
  const LS = [['Too big for a semester', 'Our first idea was a VR game in procedurally generated places, where you walk around and find where sounds come from. We talked it through, saw it was out of scope, and built the map instead.'],
    ['Two copies of the data', 'The feed saved drops to the cloud and the globe saved them in the browser, so they showed different Toones. We moved both to read from the API.'],
    ['The black square', 'For a while the globe showed a black square and no error at all. It was loading before its box had a size. That one took us way too long to find.'],
    ['We ignored red CI', 'Lint failed in CI for days and we kept ignoring it. An actual test failure got buried under it, so now nothing merges until CI passes.']];
  const box = $('#envs'), sl = $('.s-less');
  LS.forEach((l, i) => { const b = document.createElement('button'); b.className = 'env rv'; b.style.cssText = `left:${96 + i * 358.7}px;--i:${2 + i}`;
    b.innerHTML = `<div class="back"></div><div class="letter"><b>${l[0]}</b><p>${l[1]}</p></div><div class="front"><i>${i + 1}</i><em>${l[0]}</em></div><div class="flap"></div>`;
    b.onclick = () => { b.classList.toggle('open'); tone(500 + i * 60, 0, .12, 'sine', .07); }; sl.appendChild(b); });
  hook('s-less', {
    enter(e, back) { $$('.env', sl).forEach(x => x.classList.toggle('open', back)); },
    next() { const f = $$('.env', sl).find(x => !x.classList.contains('open')); if (f) { f.click(); return true; } return false; },
  });
}


/* user testing (sample data) */
{
  const T = [['Sign in', 'email or Google', 8], ['Find a sound near you', 'search and zoom the globe', 7], ['Drop a Toone', 'record, tag, pin', 6], ['Play a daily game', 'one full round', 8], ['Challenge a friend', 'from the games page', 4]];
  const rows = $('#utRows');
  rows.innerHTML = T.map(t => `<div class="row${t[2] < 6 ? ' low' : ''}"><b>${t[0]}<small>${t[1]}</small></b><span class="track"><i data-w="${t[2] / 8 * 100}" style="--c:${t[2] < 6 ? '#e0a08a' : '#9cc68a'}"></i></span><em>${t[2]}/8</em></div>`).join('');
  hook('s-ut', { enter() { const b = $$('.track i', rows); b.forEach(i => i.style.width = 0); setTimeout(() => b.forEach((i, k) => setTimeout(() => i.style.width = i.dataset.w + '%', k * 120)), 700); } });
  const Q = [['sol', "So many things as soon as I login. Don't know what to do.", 'Tester 2, first time on Toones'], ['ned', 'I made a mistake, and now I cannot even delete my post.', 'Tester 5, sang and messed up a note'], ['moss', "It is so boring to just play the game alone and win everytime.", 'Tester 13, our most frequent player']];
  const qs = $('#ufQuotes');
  Q.forEach(([c, q, who], i) => {
    const d = document.createElement('div'); d.className = 'card q rv'; d.style.setProperty('--i', 2 + i);
    const av = document.createElement('div'); av.className = 'av';
    const t = document.createElementNS(NS, 'svg'); t.setAttribute('class', 'toonie'); Object.assign(t.dataset, { color: c === 'sol' ? '#7A5424' : c, w: 46, h: 52, face: i === 1 ? 'happy' : 'look' }); window.drawToonie(t);
    av.appendChild(t); d.appendChild(av);
    d.insertAdjacentHTML('beforeend', `<p>"${esc(q)}"<small>${esc(who)}</small></p>`);
    qs.appendChild(d);
  });
}

/* 19 · thanks */
hook('s-end', { enter() { setTimeout(() => window.Deck.confetti(800, 160, 120), 1300); } });
})();
