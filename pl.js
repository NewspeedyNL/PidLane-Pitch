// pl.js — gedrag van www.pidlane.nl (30-10-2026): navigatie, onthullen, de
// nachtweg, de rit door de app, eerst en nu, de scènekiezer, de
// banden×weer-proef en de meekijk-demo. Elk blok zoekt zijn eigen element en
// doet niets als dat er niet is, zodat elke pagina hetzelfde bestand laadt.
'use strict';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, el) => (el || document).querySelector(s);
const $$ = (s, el) => [...(el || document).querySelectorAll(s)];
const nl = (x, d) => x.toLocaleString('nl-NL', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });

// ── Navigatie, burger en mobiele actiebalk ──
(function () {
  const nav = $('#nav'), mbar = $('#mbar'), burg = $('.burg');
  const doel = mbar && document.getElementById(mbar.dataset.doel || 'download');
  function upd() {
    const y = scrollY;
    if (nav) nav.classList.toggle('sc', y > 30);
    if (mbar) { const r = doel && doel.getBoundingClientRect(); mbar.classList.toggle('on', y > 700 && !(r && r.top < innerHeight && r.bottom > 0)); }
  }
  addEventListener('scroll', upd, { passive: true }); upd();
  if (burg) burg.addEventListener('click', () => {
    const open = nav.classList.toggle('open'); burg.setAttribute('aria-expanded', open);
  });
  $$('.nav-l a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); burg && burg.setAttribute('aria-expanded', false); }));
})();

// ── Onthullen bij scrollen ──
(function () {
  const els = $$('.rv');
  if (RM || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('on')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: .1, rootMargin: '0px 0px -40px 0px' });
  els.forEach(e => io.observe(e));
})();

// ── De nachtweg: echte lichten over het berekende beeld ──
// Het beeld (tools/weg.py) en deze lichten gebruiken dezelfde kijkhoek, dus een
// lampje volgt precies de bocht van de weg. [breedte, hoogte, horizon, f].
const WEG = { breed: [2400, 1350, 675, 1400], staand: [1080, 2400, 1236, 900] };
$$('[data-weg]').forEach(doos => {
  const cv = $('canvas', doos), img = $('img', doos), c = cv && cv.getContext('2d');
  if (RM || !c) return;
  const trap = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const bocht = z => .5 + 30.6 * Math.sin(Math.min(z, 420) / 88 - .25) * trap(5, 150, z);
  const H0 = 7.5, VER = 330;
  let M = WEG.breed, k = 1, ox = 0, oy = 0, dpr = 1, zicht = false, raf = 0, vorig = 0;
  function maat() {
    const b = doos.clientWidth, h = doos.clientHeight;
    M = matchMedia('(max-aspect-ratio:3/4)').matches ? WEG.staand : WEG.breed;
    k = Math.max(b / M[0], h / M[1]);
    const p = getComputedStyle(img).objectPosition.split(' ').map(v => parseFloat(v) / 100);
    ox = (b - M[0] * k) * p[0]; oy = (h - M[1] * k) * p[1];
    dpr = Math.min(devicePixelRatio || 1, 1.5); cv.width = b * dpr; cv.height = h * dpr;
  }
  const punt = (u, h, z) => [ox + k * (M[0] / 2 + M[3] * (u + bocht(z)) / z), oy + k * (M[2] + (H0 - h) * M[3] / z)];
  const nieuw = (a, z) => {
    a.rood = Math.random() < .5;
    const baan = [2, 4.9, 8][Math.floor(Math.random() * 3)];
    a.u = (a.rood ? baan : -baan) + (Math.random() - .5) * .5;
    a.v = a.rood ? 26 + Math.random() * 16 : 34 + Math.random() * 20;
    a.z = z != null ? z : a.rood ? 5 : VER;
    return a;
  };
  const autos = Array.from({ length: innerWidth < 700 ? 9 : 15 }, () => nieuw({}, 6 + Math.random() * VER));
  function beeld(nu) {
    const dt = Math.min(.05, (nu - vorig) / 1000); vorig = nu;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, cv.width, cv.height);
    c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (const a of autos) {
      a.z += (a.rood ? a.v : -a.v) * dt;
      if (a.z < 4 || a.z > VER) nieuw(a);
      const ver = trap(VER, VER * .6, a.z), staart = a.rood ? -9 : 9;
      const kleur = (rood, wit, d) => 'rgba(' + (a.rood ? rood : wit) + ',' + (d * ver).toFixed(3) + ')';
      for (const s of [-.72, .72]) {
        const p = punt(a.u + s, .7, a.z), dik = Math.max(.9, .11 * M[3] * k / a.z);
        let vo = p;
        for (let i = 1; i <= 6; i++) {
          const q = punt(a.u + s, .7, Math.max(3.5, a.z + staart * i / 6));
          c.strokeStyle = kleur('255,60,44', '235,242,255', .5 * (1 - i / 7));
          c.lineWidth = dik; c.beginPath(); c.moveTo(vo[0], vo[1]); c.lineTo(q[0], q[1]); c.stroke();
          vo = q;
        }
        const r = Math.min(60, dik * 5), g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
        g.addColorStop(0, kleur('255,150,120', '255,255,255', 1));
        g.addColorStop(.25, kleur('255,50,40', '210,228,255', .45));
        g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g; c.fillRect(p[0] - r, p[1] - r, 2 * r, 2 * r);
      }
    }
    raf = zicht && !document.hidden ? requestAnimationFrame(beeld) : 0;
  }
  const start = () => { if (!raf && zicht && !document.hidden) { vorig = performance.now(); raf = requestAnimationFrame(beeld); } };
  addEventListener('resize', maat); maat();
  new IntersectionObserver(es => { zicht = es[es.length - 1].isIntersecting; start(); }).observe(doos);
  document.addEventListener('visibilitychange', start);
});

// ── De telefoon kantelt een beetje mee met de muis ──
(function () {
  const el = $('.kantel');
  if (!el || RM || !matchMedia('(hover:hover)').matches) return;
  addEventListener('pointermove', e => {
    el.style.setProperty('--kx', (e.clientX / innerWidth * 2 - 1).toFixed(3));
    el.style.setProperty('--ky', (e.clientY / innerHeight * 2 - 1).toFixed(3));
  }, { passive: true });
})();

// ── De rit door de app: het scherm en de ring volgen de stap in beeld ──
(function () {
  const pod = $('.podium'), st = $$('.stap');
  if (!pod || !st.length) return;
  const N = 72, tel = document.createElement('div'); tel.className = 'tel';
  let ring = '<svg viewBox="0 0 400 400">';
  for (let i = 0; i < N; i++) ring += '<line x1="200" y1="8" x2="200" y2="24" transform="rotate(' + i * 360 / N + ' 200 200)"/>';
  pod.innerHTML = ring + '</svg>'; pod.append(tel);
  const beelden = st.map(s => { const i = $('img', s).cloneNode(); i.alt = ''; i.loading = 'eager'; return i; });
  const streep = $$('line', pod);
  let nu = -1, wacht = 0;
  function upd() {
    wacht = 0;
    const q = pod.parentElement.getBoundingClientRect();
    if (!pod.offsetParent || q.top > innerHeight * 1.5 || q.bottom < -200) return;
    const m = innerHeight / 2, r = st.map(s => s.getBoundingClientRect());
    let n = 0; r.forEach((x, i) => { if (x.top < m) n = i; });
    if (n !== nu) {
      if (nu < 0) tel.append(...beelden);   // pas laden als de telefoon bijna in beeld is
      nu = n;
      st.forEach((s, i) => s.classList.toggle('aan', i === n));
      beelden.forEach((b, i) => b.classList.toggle('aan', i === n));
      pod.style.setProperty('--k', getComputedStyle(st[n]).getPropertyValue('--k'));
    }
    const deel = (m - r[0].top) / (r[r.length - 1].bottom - r[0].top);
    streep.forEach((l, i) => l.classList.toggle('aan', i / N < deel));
  }
  const vraag = () => { if (!wacht) wacht = requestAnimationFrame(upd); };
  addEventListener('scroll', vraag, { passive: true }); addEventListener('resize', vraag); vraag();
})();

// ── Eerst en nu ──
$$('.veeg').forEach(v => {
  const inp = $('input', v);
  const zet = () => { v.style.setProperty('--p', inp.value + '%'); v.style.setProperty('--n', inp.value / 100); };
  inp.addEventListener('input', zet); zet();
});

// ── Video's alleen afspelen als ze in beeld zijn (en nooit bij minder beweging) ──
(function () {
  const vs = $$('video[data-auto]'); if (!vs.length) return;
  if (RM || !('IntersectionObserver' in window)) { vs.forEach(v => { v.removeAttribute('autoplay'); v.controls = true; }); return; }
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { const p = v.play(); if (p) p.catch(err => console.warn('pl: video speelt niet af', err)); } else v.pause();
  }), { threshold: .25 });
  vs.forEach(v => io.observe(v));
})();

// ── Scènekiezer ──
(function () {
  const box = $('.scenes'); if (!box) return;
  const img = $('.sc-view img', box), nr = $('[data-sc="nr"]', box), tt = $('[data-sc="t"]', box), tx = $('[data-sc="p"]', box);
  const bs = $$('.sc-list button', box);
  // vooraf laden zodat wisselen niet knippert
  bs.forEach(b => { const i = new Image(); i.src = b.dataset.img; });
  function kies(b) {
    bs.forEach(x => x.setAttribute('aria-pressed', x === b));
    img.style.opacity = .25;
    setTimeout(() => { img.src = b.dataset.img; img.alt = 'Hyperlane, scène ' + b.dataset.t; img.style.opacity = 1; }, RM ? 0 : 160);
    nr.textContent = b.querySelector('span').textContent; tt.textContent = b.dataset.t; tx.textContent = b.dataset.p;
    box.style.setProperty('--sc', b.style.getPropertyValue('--c'));
  }
  bs.forEach(b => b.addEventListener('click', () => kies(b)));
  kies(bs[0]);
})();

// ── Banden: het oordeel is relatief aan de mediaan van de vier ──
// Zelfde drempels als PLBanden (pidlane-banden.js): 10% onder de mediaan
// oranje, 20% rood. De voorgeschreven druk kent de app niet.
(function () {
  const box = $('[data-banden]'); if (!box) return;
  const sl = $('input[type=range]', box), W = { lv: 2.4, rv: 2.4, la: 2.3, ra: 2.4 };
  const KL = { ok: '#1fb47a', w: '#e08a00', x: '#e0263c' };
  function mediaan(a) { const s = a.slice().sort((x, y) => x - y); return (s[1] + s[2]) / 2; }
  function upd() {
    W.rv = Number(sl.value);
    const md = mediaan(Object.values(W));
    let slecht = null;
    Object.keys(W).forEach(k => {
      const af = (md - W[k]) / md, st = af >= .2 ? 'x' : af >= .1 ? 'w' : 'ok';
      const el = $('[data-w="' + k + '"]', box);
      el.className = 'wiel' + (k[0] === 'r' ? ' r' : '') + (st !== 'ok' ? ' ' + st : '');
      $('b', el).innerHTML = nl(W[k], 1) + '<u>bar</u>';
      $('span', el).textContent = st === 'ok' ? 'gelijk' : '−' + nl(af * 100) + '% t.o.v. de rest';
      $('[data-t="' + k + '"]', box).setAttribute('fill', KL[st]);
      if (st !== 'ok' && (!slecht || st === 'x')) slecht = st;
    });
    const o = $('.oordeel', box);
    o.className = 'oordeel' + (slecht ? ' ' + slecht : '');
    $('p', o).textContent = slecht === 'x' ? 'Rechtsvoor staat ruim onder de andere drie. Stop en kijk de band na: dit is het patroon van een band die leegloopt.'
      : slecht === 'w' ? 'Rechtsvoor loopt achter op de rest. Nog niet gevaarlijk, wel iets om bij de volgende tankbeurt na te meten.'
      : 'Vier banden binnen 10% van elkaar. Of ze samen op de goede druk staan, zegt de deurstijl, niet de app.';
  }
  sl.addEventListener('input', upd); upd();
})();

// ── Winter: profiel + verwachting → hoogstens één advies ──
(function () {
  const box = $('[data-winter]'); if (!box) return;
  const P = { band: 'zomer', sproei: 'zomer' };
  const MIN = -4, MAX = 5;
  function upd() {
    $$('.seg', box).forEach(s => $$('button', s).forEach(b => b.setAttribute('aria-pressed', P[s.dataset.k] === b.dataset.v)));
    let t, bron;
    if (P.sproei === 'zomer' && MIN <= -1) { t = 'Vrijdagnacht −4 °C en in je sproeiertank zit zomervloeistof. Die bevriest: vul vóór vrijdag antivriesvloeistof bij.'; bron = 'profiel + verwachting'; }
    else if (P.band === 'zomer' && MAX < 7) { t = 'De komende drie dagen blijft het onder 7 °C. Een zomerband wordt dan hard en houdt minder grip, vooral op nat wegdek. Tijd voor winterbanden of all-season.'; bron = 'profiel + verwachting + bandentabel (model, geen meting)'; }
    else { t = 'Niets te melden. Banden en sproeier passen bij het weer van de komende dagen.'; bron = 'profiel + verwachting'; }
    $('.advies p', box).textContent = t; $('.advies em', box).textContent = 'bron: ' + bron;
  }
  $$('.seg', box).forEach(s => $$('button', s).forEach(b => b.addEventListener('click', () => { P[s.dataset.k] = b.dataset.v; upd(); })));
  upd();
})();

// ── Meekijk-demo: twee schermen, dezelfde waarden, de meekijker loopt een
//    fractie achter; hij vraagt foutcodes op en zet een sensor bij. ──
(function () {
  const rm = $('.rm'); if (!rm) return;
  const sets = $$('[data-rm-m]', rm), log = $('[data-rm-log]', rm);
  const V = { rpm: [780, 860], koel: [88, 91], volt: [14.0, 14.4], ltft: [10.5, 12.5] };
  const fmt = (k, x) => k === 'volt' ? nl(x, 1) : k === 'ltft' ? '+' + nl(x, 1) : nl(Math.round(x));
  function tick() {
    const nu = {}; Object.keys(V).forEach(k => nu[k] = V[k][0] + Math.random() * (V[k][1] - V[k][0]));
    sets.forEach((set, i) => setTimeout(() => $$('[data-k]', set).forEach(d => { $('b', d).textContent = fmt(d.dataset.k, nu[d.dataset.k]); }), i * 260));
  }
  function regel(html, cls) { const d = document.createElement('div'); d.innerHTML = html; if (cls) d.className = cls; log.appendChild(d); while (log.children.length > 3) log.removeChild(log.firstChild); }
  let stap = 0;
  function verhaal() {
    stap++;
    if (stap === 1) regel('Meekijker verbonden via <b>code 482 913</b>');
    if (stap === 2) { regel('Volgt nu ook: <b>lange brandstoftrim</b>');
      sets.forEach(set => { if ($('[data-k="ltft"]', set)) return; const d = document.createElement('div'); d.className = 'new'; d.dataset.k = 'ltft'; d.innerHTML = '<small>Lange trim %</small><b>—</b>'; set.appendChild(d); }); }
    if (stap === 3) regel('Foutcodes opgevraagd: <b>P0171</b> systeem te arm', 'rd');
    if (stap === 4) regel('Expert: <b>"Valse lucht. Kijk de inlaatslang na."</b>');
    if (stap >= 6) { stap = 0; $$('[data-k="ltft"].new', rm).forEach(e => e.remove()); log.innerHTML = ''; }
  }
  tick(); verhaal();
  if (RM) { verhaal(); verhaal(); verhaal(); tick(); return; }
  let t1, t2;
  new IntersectionObserver(es => {
    if (es[0].isIntersecting) { if (!t1) { t1 = setInterval(tick, 1300); t2 = setInterval(verhaal, 2600); } }
    else { clearInterval(t1); clearInterval(t2); t1 = t2 = null; }
  }).observe(rm);
})();

// ── Telemetrie: helling en G-spoor als langzame illustratie ──
(function () {
  const h = $('[data-tele="helling"]'), g = $('[data-tele="g"]'); if (!h && !g) return;
  if (RM) return;
  let vis = false, raf = 0;
  const pad = [];
  function f(nu) {
    const t = nu / 1000;
    const hoek = 4.2 * Math.sin(t * .45) + 1.5 * Math.sin(t * 1.1);
    if (h) { $('g', h).setAttribute('transform', 'rotate(' + (-hoek).toFixed(2) + ' 120 80)'); $('text[data-v]', h).textContent = nl(Math.abs(hoek), 1) + '°' + (hoek >= 0 ? ' omhoog' : ' omlaag'); }
    if (g) {
      const x = 60 + 38 * Math.sin(t * .7), y = 65 + 30 * Math.sin(t * 1.3 + 1);
      pad.push([x, y]); if (pad.length > 40) pad.shift();
      $('polyline', g).setAttribute('points', pad.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' '));
      $('circle[data-p]', g).setAttribute('cx', x.toFixed(1)); $('circle[data-p]', g).setAttribute('cy', y.toFixed(1));
      $('text[data-v]', g).textContent = nl(Math.hypot(x - 60, y - 65) / 100, 2) + ' g';
    }
    raf = vis ? requestAnimationFrame(f) : 0;
  }
  const io = new IntersectionObserver(es => { vis = es.some(e => e.isIntersecting); if (vis && !raf) raf = requestAnimationFrame(f); });
  [h, g].filter(Boolean).forEach(e => io.observe(e));
})();

// ── Foutcode zoeken (24-12-2026) ──
// Op /foutcode/ zoekt hij in de lijst op de pagina: op code en op woord. Op
// andere pagina's (de homepage) stuurt hij door naar /foutcode/?q=….
(function () {
  const f = $('#fc-zoek'); if (!f) return;
  const inp = f.elements.c, uit = $('#fc-uit'), alles = $('#fc-alles');
  if (!alles) { f.addEventListener('submit', e => { e.preventDefault(); const q = inp.value.trim(); location.href = '/foutcode/' + (q ? '?q=' + encodeURIComponent(q) : ''); }); return; }
  const rij = $$('a', alles).map(a => ({ a, code: $('b', a).textContent, tekst: a.textContent.toLowerCase() }));
  const SYSTEEM = { P: 'de motor of versnellingsbak', C: 'het onderstel (remmen, ABS, stuur)', B: 'de carrosserie (airbag, comfort, verlichting)', U: 'de communicatie tussen regelapparaten' };
  function p(tekst) { const x = document.createElement('p'); x.textContent = tekst; return x; }
  // "PO134", "P0134-5E" en "P242F97" → de vijf tekens van de foutcode zelf
  function kaleCode(q) {
    const c = q.toUpperCase().replace(/[^A-Z0-9]/g, ''), m = /^([PCBU])([0-3O][0-9A-FO]{3})([0-9A-F]{2})?$/.exec(c);
    return m ? m[1] + m[2].replace(/O/g, '0') : c;
  }
  function zoek(ga) {
    const q = inp.value.trim(), code = kaleCode(q);
    uit.replaceChildren(); if (q.length < 2) return;
    const raak = rij.find(r => r.code === code);
    if (raak && ga) { location.href = raak.a.getAttribute('href'); return; }
    const w = q.toLowerCase().split(/\s+/);
    const ts = rij.filter(r => r.code.startsWith(code) || w.every(x => r.tekst.includes(x)));
    if (ts.length) {
      const ul = document.createElement('ul'); ul.className = 'fc-lijst';
      ts.slice(0, 24).forEach(r => { const li = document.createElement('li'); li.append(r.a.cloneNode(true)); ul.append(li); });
      uit.append(p(ts.length + (ts.length === 1 ? ' foutcode gevonden' : ' foutcodes gevonden') + (ts.length > 24 ? ', de eerste 24:' : ':')), ul);
    } else if (/^[PCBU][0-3][0-9A-F]{3}$/.test(code)) {
      const merk = code[1] === '1' || code[1] === '3';
      uit.append(p(code + ' staat nog niet in deze lijst. De code gaat over ' + SYSTEEM[code[0]] + '. ' + (merk ? 'Het tweede teken wijst op een fabrikantcode: de betekenis verschilt per merk, dus zoek hem samen met je automerk.' : 'De PidLane-app geeft uitleg bij de code op basis van jouw auto.')));
    } else uit.append(p('Niets gevonden. Een foutcode is een letter met vier tekens, zoals P0420. Je kunt ook zoeken op een woord, zoals turbo of lambdasonde.'));
  }
  inp.addEventListener('input', () => zoek(false));
  f.addEventListener('submit', e => { e.preventDefault(); zoek(true); });
  const q = new URLSearchParams(location.search).get('q');
  if (q) { inp.value = q.slice(0, 30); zoek(true); }
})();

// ── iphone.html: de zes stappen, vanzelf of met de knoppen ──
(function () {
  const ip = $('#ip');
  if (!ip) return;
  const sch = $$('.ip-s', ip), li = $$('.ip-l li', ip), bus = $$('.ip-bus i', ip), spl = $('.ip-spl', ip), tekst = $('.ip-bed p', ip);
  const DUUR = 5500;
  let i = -1, speelt = !RM, zicht = false, klok = 0;
  function plan() { clearTimeout(klok); if (speelt && zicht) klok = setTimeout(() => toon(i + 1), DUUR); }
  function toon(n) {
    i = (n + sch.length) % sch.length;
    sch.forEach((s, k) => s.classList.toggle('aan', k === i));
    li.forEach((l, k) => { l.classList.toggle('aan', k === i); const b = $('button', l); if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    bus[0].classList.toggle('aan', i === 1 || i === 5);   // auto ↔ adapter
    bus[1].classList.toggle('aan', i >= 4);               // adapter ↔ iPhone
    tekst.textContent = (i + 1) + ' van ' + sch.length + ' · ' + $('b', li[i]).textContent;
    plan();
  }
  function speel(aan) { speelt = aan; spl.textContent = aan ? '❚❚' : '▶'; spl.setAttribute('aria-label', aan ? 'Animatie pauzeren' : 'Animatie afspelen'); plan(); }
  // Wie zelf een stap kiest, wil hem lezen: dan loopt hij niet door.
  const kies = n => { speel(false); toon(n); };
  $('.ip-vor', ip).addEventListener('click', () => kies(i - 1));
  $('.ip-vol', ip).addEventListener('click', () => kies(i + 1));
  spl.addEventListener('click', () => speel(!speelt));
  li.forEach((l, k) => $('button', l).addEventListener('click', () => kies(k)));
  speel(speelt); toon(0);
  if (!('IntersectionObserver' in window)) { zicht = true; plan(); return; }
  new IntersectionObserver(e => { const z = e[0].isIntersecting; if (z && !zicht && speelt) { zicht = true; toon(i); } zicht = z; plan(); }, { threshold: .3 }).observe($('.ip-tel', ip));
})();
