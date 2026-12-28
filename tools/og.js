// tools/og.js — het deelplaatje (WhatsApp, Facebook, Google): og-image.png, 1200×630
//   node tools/og.js      (nodig: playwright)
'use strict';
const path = require('path'), { chromium } = require('playwright');
const HIER = path.join(__dirname, '..'), u = p => 'file://' + path.join(HIER, p);
(async () => {
  const b = await chromium.launch(), g = await b.newPage({ viewport: { width: 1200, height: 630 } });
  const os = require('os'), fs = require('fs'), f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pl-og-')), 'og.html');
  fs.writeFileSync(f, `<meta charset="utf-8"><style>@font-face{font-family:F;src:url(${u('letters/figtree.woff2')});font-weight:300 900}
    *{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;font-family:F;color:#fff;background:linear-gradient(90deg,rgba(8,13,28,.8),transparent 75%),url(${u('img/weg/licht-breed.webp')}) center/cover}
    div{position:absolute;left:72px;top:150px}h1{font-size:92px;line-height:1.02;letter-spacing:-.035em}h1 i{font-style:normal;font-weight:300}p{font-size:31px;line-height:1.35;margin-top:26px;width:520px;color:#e6ebf5}
    b.l{position:absolute;left:72px;top:58px;font-size:38px;letter-spacing:-.03em;display:flex;gap:14px;align-items:center}b.l span{font-weight:300;margin-left:-14px}b.l img{width:56px;border-radius:14px}
    .t{position:absolute;right:78px;top:52px;width:330px;border-radius:46px;border:10px solid #10182a;box-shadow:0 0 0 2px rgba(255,255,255,.25),0 30px 80px #000}</style>
    <b class="l"><img src="${u('img/icoon.webp')}">Pid<span>Lane</span></b><div><h1>Jouw auto praat.<br><i>PidLane vertaalt.</i></h1><p>Foutcodes in gewone taal, je auto live op je telefoon.</p></div><img class="t" src="${u('img/scherm/home.webp')}">`);
  await g.goto('file://' + f, { waitUntil: 'load' }); await g.evaluate(() => document.fonts.ready);
  await g.screenshot({ path: path.join(HIER, 'og-image.png') }); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
