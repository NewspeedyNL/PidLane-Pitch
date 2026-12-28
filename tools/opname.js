// tools/opname.js — neemt de app-beelden voor de website op (28-12-2026)
//
// De echte app uit ../PidLane, in demomodus (gesimuleerde Mazda CX-5). Geen
// mockup. Verandert een scherm in de app, draai dit dan opnieuw.
//   node tools/opname.js schermen   → img/scherm/*.webp       (412×892, 2×)
//   node tools/opname.js meters     → img/vis/*.webp          (liggend)
//   node tools/opname.js film       → img/film/app.mp4 + app.webp
//   node tools/opname.js eerst      → img/scherm/eerst-*.webp (de app van vóór 3.7)
// Hyperlane heeft zijn eigen opname: PidLane/marketing/hyperlane.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { execSync, execFileSync } = require('child_process');
const APP = path.join(__dirname, '..', '..', 'PidLane'), IMG = path.join(__dirname, '..', 'img');
const { startApp } = require(path.join(APP, 'plbrowser.js'));
const z = ms => new Promise(r => setTimeout(r, ms));
const WERK = fs.mkdtempSync(path.join(os.tmpdir(), 'pl-site-'));
const OUD = '648b8bf';   // main van vóór het nieuwe uiterlijk
// Testbalk, tips en toevallige meldingen horen niet in beeld.
const KAAL = `document.head.insertAdjacentHTML('beforeend','<style>#bronBanner,#plZonderKaart,#corrBanner,.vis-pop,.g-toast,.g-wenk,.g-wenk-hand,.toast,#toast{display:none!important}*::-webkit-scrollbar{display:none}</style>');1`;
const ff = a => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...a], { stdio: 'inherit' });
const webp = (van, naar, breed) => { fs.mkdirSync(path.dirname(naar), { recursive: true }); ff(['-i', van, '-vf', `scale=${breed}:-2:flags=lanczos`, '-quality', '84', naar]); console.log('  ' + path.relative(IMG, naar) + ' ' + Math.round(fs.statSync(naar).size / 1024) + ' KB'); };

// De CX-5 geeft zijn banden via eigen sensoren; de demo heeft die niet.
const BANDEN = `(function(){
  const n={'222A05':'Bandenspanning voor-links','222A06':'Bandenspanning voor-rechts','222A07':'Bandenspanning achter-links','222A08':'Bandenspanning achter-rechts','222A0A':'Bandtemperatuur voor-links','222A0B':'Bandtemperatuur voor-rechts','222A0C':'Bandtemperatuur achter-links','222A0D':'Bandtemperatuur achter-rechts'};
  PLEigen.zet(Object.keys(n).map(c=>({code:c,naam:n[c],ecu:'720',formule:/spanning/.test(n[c])?'((A*1373)/1000)*0.145037738':'A-50',eenheid:/spanning/.test(n[c])?'psi':'°C'})),'CX-5');
  [['222A05',2.33],['222A06',2.33],['222A07',2.40],['222A08',2.40],['222A0A',24],['222A0B',25],['222A0C',23],['222A0D',24]].forEach(x=>updPID(x[0],x[1]));
  PLBanden.open(); })()`;
const DIA = id => `for(let i=0;i<20&&PLRond.staat().dias[PLRond.staat().i].id!=='${id}';i++) PLRond.stap(1)`;

async function app(root, b, h, d) {
  const a = await startApp({ root: root || path.join(APP, 'public') });
  await a.venster(b || 412, h || 892, d || 2); await z(800); await a.ev(KAAL);
  return a;
}
async function demo(a) {
  await a.ev(`document.getElementById('loginOv').classList.add('hidden');document.getElementById('connOv').classList.add('hidden');plDemoZonderLogin();setTimeout(()=>startDemoCar(0),700);1`);
  await z(7000);
}
async function reeks(a, lijst, breed, map, voor) {
  for (const [naam, js, ms] of lijst) {
    try { await a.ev('(async()=>{' + js + '})().then(()=>1)'); } catch (e) { console.log('  FOUT ' + naam + ': ' + e.message); process.exitCode = 1; continue; }
    await z(ms);
    const p = path.join(WERK, naam + '.png'); await a.schermafdruk(p);
    webp(p, path.join(IMG, map, (voor || '') + naam + '.webp'), breed);
  }
}
const DOE = {
  async schermen() {
    const a = await app();
    try {
      await reeks(a, [['verbinden', `document.getElementById('loginOv').classList.add('hidden'); document.getElementById('connOv').classList.remove('hidden')`, 1500]], 640, 'scherm');
      await demo(a);
      await reeks(a, [
        ['home', `PLNav.tab('auto')`, 2500],
        ['slim', `PLNav.tab('live'); setPidView('slim'); ${DIA('motor')}`, 2500],
        ['overzicht', `setPidView('overzicht')`, 2500],
        ['check', `PLNav.tab('auto'); document.getElementById('plCheckBtn').click()`, 11000],
        ['banden', `PLFoutcodes.sluit(); ${BANDEN}`, 1500],
        ['accu', `PLBanden.sluit(); PLNav.tab('live'); PLAccu.open()`, 3500],
        ['sensoren', `PLAccu.sluit(); PLNav.tab('live'); document.getElementById('tbSensoren').click()`, 1800],
      ], 640, 'scherm');
    } finally { await a.stop(); }
  },
  async meters() {
    const a = await app(null, 915, 412, 2);
    try {
      await demo(a);
      await a.ev(`PLHyperlane.zetStand('auto');1`);
      await reeks(a, ['basis', 'temp', 'emissie', 'verbruik', 'motor'].map(p => [p,
        `PLNav.tab('live'); try{PLVisThema.uit()}catch(e){console.warn(e)} PLVisProfiel.bewaar('${p}'); setPidView('overzicht'); await new Promise(r=>setTimeout(r,250)); setPidView('visueel'); await new Promise(r=>setTimeout(r,900)); PLVisThema.aan();`, 5000]), 1100, 'vis');
    } finally { await a.stop(); }
  },
  async eerst() {
    execSync(`git archive ${OUD} public | tar x -C "${WERK}"`, { cwd: APP });
    const a = await app(path.join(WERK, 'public'));
    try { await demo(a); await reeks(a, [['home', `PLNav.tab('auto')`, 2500]], 640, 'scherm', 'eerst-'); } finally { await a.stop(); }
  },
  // Eén doorloop: startscherm → Check mijn auto → uitslag → Slim. Elk beeld
  // houdt zijn eigen tijd; het uitlezen zelf loopt 1,8 keer sneller.
  async film() {
    const a = await app(); const delen = [];
    const clip = async (naam, sec, js, snel) => {
      const map = path.join(WERK, naam); await a.stroomStart(map, 824, 1784);
      if (js) await a.ev('(async()=>{' + js + '})().then(()=>1)');
      await z(sec * 1000); const ms = await a.stroomStop();
      const f = fs.readdirSync(map).filter(x => x.endsWith('.jpg')).sort();
      f.forEach((x, i) => delen.push([path.join(map, x), Math.max(.01, ((i + 1 < f.length ? ms[i + 1] : sec * 1000) - ms[i]) / 1000 / (snel || 1))]));
      console.log('  ' + naam + ': ' + f.length + ' beelden');
    };
    try {
      await demo(a); await a.ev(`PLNav.tab('auto');1`); await z(1500);
      await clip('thuis', 2.2);
      await clip('uitlezen', 9, `document.getElementById('plCheckBtn').click()`, 1.8);
      await clip('uitslag', 2.6);
      await clip('slim', 7, `PLFoutcodes.sluit(); PLNav.tab('live'); setPidView('slim'); ${DIA('motor')}`);
    } finally { await a.stop(); }
    const l = path.join(WERK, 'l.txt');
    fs.writeFileSync(l, 'ffconcat version 1.0\n' + delen.map(d => `file '${d[0]}'\nduration ${d[1].toFixed(3)}`).join('\n') + `\nfile '${delen[delen.length - 1][0]}'\n`);
    fs.mkdirSync(path.join(IMG, 'film'), { recursive: true });
    ff(['-f', 'concat', '-safe', '0', '-i', l, '-vf', 'scale=640:-2:flags=lanczos,fps=30,format=yuv420p', '-c:v', 'libx264', '-crf', '25', '-preset', 'slow', '-movflags', '+faststart', '-an', path.join(IMG, 'film', 'app.mp4')]);
    webp(delen[0][0], path.join(IMG, 'film', 'app.webp'), 640);
    console.log('  film/app.mp4 ' + Math.round(fs.statSync(path.join(IMG, 'film', 'app.mp4')).size / 1024) + ' KB, ' + delen.reduce((s, d) => s + d[1], 0).toFixed(1) + ' s');
  },
};
(async () => {
  for (const w of process.argv.slice(2)) { if (!DOE[w]) throw new Error('onbekend: ' + w + ' (kies uit ' + Object.keys(DOE).join(', ') + ')'); console.log(w); await DOE[w](); }
  fs.rmSync(WERK, { recursive: true, force: true }); process.exit(process.exitCode || 0);
})().catch(e => { console.error(e); process.exit(1); });
