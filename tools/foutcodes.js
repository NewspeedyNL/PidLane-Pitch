#!/usr/bin/env node
/* ══════════════════════════════════════════════════════════════════
   tools/foutcodes.js — de zoekpagina's van pidlane.nl (14-11-2026,
   uitgebreid 24-12-2026 met /lampje/, /kosten/, /klacht/ en /gids/)
   ──────────────────────────────────────────────────────────────────
   WAAROM. Wie een foutcode op zijn dashboard of in een uitleesapp ziet,
   zoekt "P0420 betekenis". Een eigen pagina per code met de uitleg uit de
   app brengt die zoekers naar PidLane. Hetzelfde geldt voor "motorlampje
   brandt" en "katalysator vervangen kosten". GitHub Pages serveert alleen
   statische bestanden, dus de pagina's worden hier gegenereerd en
   meegecommit — er is geen buildstap bij het deployen.

   DE BRON zijn vijf modules van de app (BRONNEN). Die worden NIET nagebouwd
   maar uitgevoerd in een vm, zodat de site zegt wat de app zegt. Het
   uittreksel staat in foutcode/bron.json en tools/bron-gids.json; de
   pagina's volgen daar en uit tools/teksten.js volledig uit.

   GEBRUIK
     node tools/foutcodes.js                          bron: ../PidLane/public/, anders https://app.pidlane.nl/
     node tools/foutcodes.js --bron <map of url>      een andere bron
     node tools/foutcodes.js --snapshot               alleen opnieuw opbouwen uit de twee bronbestanden
   Daarna committen: foutcode/ lampje/ kosten/ klacht/ gids/ tools/bron-gids.json sitemap.xml.
   tools/test-foutcodes.js controleert dat de pagina's bij de bron horen.
   ══════════════════════════════════════════════════════════════════ */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const B = require('./blad.js');
const T = require('./teksten.js');
const Gids = require('./gids.js');
const { esc, SITE, APP, sjabloon } = B;

const WORTEL = path.join(__dirname, '..');
const MAP = 'foutcode';
const GIDSBRON = 'tools/bron-gids.json';
const BRONNEN = ['pidlane-data.js', 'pidlane-kostencodes.js', 'pidlane-kosten.js', 'pidlane-lampjes.js', 'pidlane-onderzoek.js'];

// ── puur ───────────────────────────────────────────────────────────
const LETTER = { P: 'Aandrijving (motor en versnellingsbak)', C: 'Chassis (remmen, ABS, sturing)', B: 'Carrosserie (airbags, comfort, verlichting)', U: 'Netwerk (communicatie tussen regelapparaten)' };
const P_GROEP = {
  0: 'brandstof, lucht en emissieregeling', 1: 'brandstof- en luchtmeting', 2: 'brandstof- en luchtmeting (injectoren)',
  3: 'ontsteking en overslaan (misfire)', 4: 'emissieregeling (katalysator, EGR, EVAP)', 5: 'snelheid, stationair en hulpingangen',
  6: 'regelapparaat en uitgangen', 7: 'versnellingsbak', 8: 'versnellingsbak', 9: 'versnellingsbak', A: 'hybride-aandrijving'
};
/* Hoe de code is opgebouwd. Puur. */
function opbouw(code) {
  const c = String(code).toUpperCase();
  const l = c[0], d1 = c[1], d2 = c[2];
  const generiek = d1 === '0' || d1 === '2';
  const regels = [];
  regels.push(['Eerste letter ' + l, LETTER[l] || 'onbekend systeem']);
  regels.push(['Tweede teken ' + d1, (d1 === '0' || d1 === '2') ? 'generieke code (SAE): op elke auto dezelfde betekenis' : 'fabrikantcode: de betekenis kan per merk verschillen']);
  if (l === 'P' && P_GROEP[d2] && (d1 === '0' || d1 === '2')) regels.push(['Derde teken ' + d2, P_GROEP[d2]]);
  return { generiek, regels };
}
const ERNST = {
  stop: { kop: 'Niet doorrijden', tekst: '' },
  high: { kop: 'Ernstig', tekst: 'Laat dit snel nakijken en rijd niet verder dan nodig. Knippert het motorlampje, of zie je een temperatuur- of oliedrukwaarschuwing, stop dan zodra het veilig kan.' },
  med: { kop: 'Aandacht nodig', tekst: 'Doorrijden kan meestal, maar laat het binnenkort controleren. Blijft het motorlampje branden, dan kan de auto ook afgekeurd worden bij de APK.' },
  low: { kop: 'Licht', tekst: 'Geen haast, wel in de gaten houden. Komt de code terug, laat dan de oorzaak zoeken.' }
};
function ernstVan(sev, code) {
  if (code && T.STOP[code]) return { klasse: 'high', kop: ERNST.stop.kop, tekst: T.STOP[code] };
  const k = sev === 'high' || sev === 'low' ? sev : 'med';
  return { klasse: k, kop: ERNST[k].kop, tekst: ERNST[k].tekst };
}

/* De betekenis uit de app zonder werkplaatsafkortingen. De originele naam blijft
   als "Technische naam" op de pagina staan. */
const GEWOON = [
  [/^Cilinder (\d+) ontsteking gemist$/, 'Cilinder $1 slaat over'], [/^Misfire cilinder (\d+)$/, 'Cilinder $1 slaat over'],
  [/^Communicatie TCM verloren$/, 'Geen communicatie met de versnellingsbakcomputer'],
  [/^Ingangs\/turbine speed sensor$/, 'Toerentalsensor ingaande as (automaat)'], [/^Uitgangs speed sensor$/, 'Toerentalsensor uitgaande as (automaat)'],
  [/^Koelwater temp sensor/, 'Koelvloeistoftemperatuursensor'], [/^Koelwater temp /, 'Koelvloeistoftemperatuur '], [/^Koelant temp /, 'Koelvloeistoftemperatuur '],
  [/^Inlaatlucht temp sensor/, 'Inlaatluchttemperatuursensor'], [/^MAF (sensor )?circuit/, 'Luchtmassameter (MAF): circuit'],
  [/O2 sensor/g, 'lambdasonde'], [/\bintake B(\d)\b/, 'inlaat, bank $1'], [/ B(\d)S(\d)\b/, ' (bank $1, sensor $2)'], [/ B(\d)$/, ' (bank $1)']
];
function gewoon(desc) {
  return B.hoofdletter(GEWOON.reduce((s, r) => s.replace(r[0], r[1]), String(desc)));
}
function kopVan(code, r) { const v = T.VERDIEPING[code]; return v && v.kop ? B.hoofdletter(T.VERDIEPING[code].kop) : gewoon(r.desc); }

/* Voert de appmodules uit en geeft { codes: {...}, gids: {...} }. bronnen: [[naam, broncode]..]. */
function uittreksel(bronnen, datum) {
  const c = { console: { log() {}, warn() {}, error() {}, info() {} }, localStorage: { getItem() { return null; }, setItem() {} }, addEventListener() {},
    document: { readyState: 'loading', getElementById() { return null; }, addEventListener() {} } };
  c.window = c; c.globalThis = c;
  vm.createContext(c);
  bronnen.forEach((b) => vm.runInContext(b[1], c, { filename: b[0] }));
  if (!c.DTCDB || !c.DTC_OMSCHRIJVING || typeof c.dtcPlan !== 'function' || !c.PLKosten) throw new Error('DTCDB, DTC_OMSCHRIJVING, dtcPlan of PLKosten ontbreekt in de bron');
  const codes = {};
  const neem = (tabel) => Object.keys(tabel).forEach((k) => {
    if (!/^[PCBU][0-9A-F]{4}$/.test(k) || codes[k]) return;   // DTCDB wint, zoals dtcInfo() in de app
    const r = tabel[k] || {}, p = c.dtcPlan(k), o = c.PLKosten.voorCode(k), kost = c.PLKosten.kostCode(k);
    codes[k] = {
      desc: String(r.desc || ''), body: String(r.body || ''), sev: String(r.sev || 'med'),
      onderdeel: o && o.onderdeel || null, kost: Array.isArray(kost) ? kost.slice(0, 2) : null,
      plan: p ? { wie: (c.DTC_PLAN_WIE || {})[p.wie] || '', stappen: (p.stappen || []).map(String) } : null
    };
  });
  neem(c.DTCDB); neem(c.DTC_OMSCHRIJVING);
  const gesorteerd = {};
  Object.keys(codes).sort().forEach((k) => { gesorteerd[k] = codes[k]; });
  return { codes: { gegenereerd: datum, codes: gesorteerd }, gids: Gids.uittreksel(c, datum) };
}

/* De codes zoals de site ze toont: de bron met T.CORRECTIE eroverheen. */
function verbeterd(codes, gids) {
  const uit = {};
  Object.keys(codes).forEach((k) => {
    const r = Object.assign({}, codes[k]), c = T.CORRECTIE[k];
    if (c) {
      if (c.desc) r.desc = c.desc;
      if ('plan' in c) r.plan = c.plan ? codes[c.plan.slice(4)].plan : null;
      if ('onderdeel' in c) { r.onderdeel = c.onderdeel; if (c.onderdeel) r.kost = gids.kosten[c.onderdeel].totaal; else if ('plan' in c) r.kost = null; }
    }
    uit[k] = r;
  });
  return uit;
}

/* Codes om door te klikken: eerst dezelfde groep, daarna hetzelfde onderdeel. */
function verwantVan(code, alle) {
  const ks = Object.keys(alle).filter((k) => k !== code), o = alle[code].onderdeel;
  const eerst = ks.filter((k) => k.slice(0, 4) === code.slice(0, 4));
  const dan = o ? ks.filter((k) => alle[k].onderdeel === o && !eerst.includes(k)) : [];
  return eerst.concat(dan).slice(0, 10);
}
/* Klachtpagina's waar deze code op staat, of waar zijn onderdeel een verdachte is. */
function klachtenBij(code, r, gids) {
  const kp = r.onderdeel && Gids.kostenPagina(r.onderdeel);
  return Object.keys(T.KLACHT).filter((id) => T.KLACHT[id].codes.includes(code) || (kp && gids.klachten[id].h.some((v) => T.VERDENKING_KOSTEN[v] === kp[0]))).slice(0, 5);
}

function codePagina(code, alle, gids, s) {
  const r = alle[code], e = ernstVan(r.sev, code), ob = opbouw(code), v = T.VERDIEPING[code], kop = kopVan(code, r), url = SITE + '/' + MAP + '/' + code;
  const lang = code + ': ' + kop + (r.kost ? ' – oorzaak en kosten' : ' – oorzaak en oplossing');
  const titel = B.titelMet(lang.length <= 68 ? lang : code + ': ' + kop);
  const oorzaak = r.body.replace(/\.$/, '');
  const beschrijving = B.kap('Foutcode ' + code + ': ' + kop + '. ' + (oorzaak ? 'Vaak: ' + oorzaak + '. ' : '') + 'Kun je doorrijden, wat controleer je zelf' + (r.kost ? ' en wat kost het?' : ' en hoe los je het op?'), 158);
  const vragen = [
    { q: 'Wat betekent foutcode ' + code + '?', a: kop + '. ' + (v ? v.uitleg : r.body) },
    { q: 'Kan ik doorrijden met ' + code + '?', a: e.kop + '. ' + e.tekst }
  ];
  if (r.plan && r.plan.stappen.length) vragen.push({ q: 'Hoe los ik ' + code + ' op?', a: r.plan.stappen.join('. ') + '.' });
  if (r.kost) vragen.push({ q: 'Wat kost het om ' + code + ' te verhelpen?', a: 'Reken op ' + B.bereik(r.kost) + ' inclusief onderdelen, arbeid en btw. Dit is een indicatie, geen offerte.' });
  let h = B.begin({ titel, beschrijving, url, vragen, pad: [['/', 'PidLane'], ['/' + MAP + '/', 'Foutcodes'], ['/' + MAP + '/' + code, code]] }, s);
  h += '    <p class="kick"><b>Foutcode</b> ' + esc(LETTER[code[0]].split(' (')[0]) + ' · ' + (ob.generiek ? 'generiek' : 'fabrikant') + '</p>\n';
  h += '    <h1 class="d2 fc-h1"><span class="fc-code">' + esc(code) + '</span> ' + esc(kop) + '</h1>\n';
  if (v) h += '    <p class="lead">' + esc(v.uitleg) + '</p>\n';
  if (r.body) h += '    <p class="' + (v ? 'fc-tekst' : 'lead') + '"><b>Meest voorkomende oorzaak:</b> ' + esc(r.body) + '</p>\n';
  h += '    <div class="fc-ernst fc-' + e.klasse + '"><b>Doorrijden met ' + esc(code) + '? ' + esc(e.kop) + '</b><span>' + esc(e.tekst) + '</span></div>\n';
  if (v) h += '    <div class="fc-tip"><b>Let hierop</b><p>' + esc(v.valkuil) + '</p></div>\n';
  if (r.plan && r.plan.stappen.length) h += B.h2('Wat kun je doen bij ' + code + '?') + B.stappen(r.plan.stappen);
  const k = r.onderdeel && gids.kosten[r.onderdeel], kp = k && Gids.kostenPagina(r.onderdeel);
  if (k) {
    h += B.h2('Hieraan kun je het merken') + B.lijst(T.SYMPTOMEN[r.onderdeel]);
    if (kp) h += B.h2('Om welk onderdeel gaat het?') + '    <p class="fc-tekst"><b>' + esc(k.naam) + '.</b> ' + esc(k.wat) + '</p>\n    <p class="fc-tekst"><b>Als je wacht:</b> ' + esc(k.gevolg) + '</p>\n';
  }
  if (r.kost || (r.plan && r.plan.wie)) {
    const rij = [];
    if (r.kost) rij.push(['Indicatie kosten', B.bereik(r.kost), 'onderdelen en arbeid bij een universele garage in Nederland; een indicatie, geen offerte']);
    if (k && k.alt) rij.push(['Goedkoper', k.alt.tekst, k.alt.totaal[1] ? B.bereik(k.alt.totaal) : 'kost niets']);
    if (r.plan && r.plan.wie) rij.push(['Wie', r.plan.wie]);
    h += B.h2('Wat kost het?') + B.feiten(rij);
    if (kp) h += '    <p class="fc-tekst"><a href="/kosten/' + kp[0] + '">Bekijk hoe deze prijs is opgebouwd: ' + esc(kp[1]) + '</a></p>\n';
  }
  const kl = klachtenBij(code, r, gids).map((id) => ['/klacht/' + T.KLACHT[id].slug, '', T.KLACHT[id].h1]);
  const lampjes = Object.keys(T.LAMPJE).filter((id) => T.LAMPJE[id].codes.includes(code));
  if (code[0] === 'P' && !lampjes.includes('motor')) lampjes.unshift('motor');
  const door = lampjes.map((id) => ['/lampje/' + T.LAMPJE[id].slug, '', T.LAMPJE[id].h1]).concat(kl);
  if (door.length) h += B.h2('Lampjes en klachten die hierbij passen') + B.linklijst(door);
  if (ob.generiek) h += B.h2(code + ' per merk') + '    <p class="fc-tekst">' + esc(T.MERKEN[code] ? 'Of je nu een ' + T.MERKEN[code] + ' hebt: ' + code + ' betekent op elk merk hetzelfde.' : code + ' betekent op elk merk hetzelfde.') + ' Waar het onderdeel zit en wat het kost, verschilt wel. Staan er nog twee tekens achter, zoals ' + esc(code) + '-00? Lees dan <a href="/gids/foutcode-toevoeging">wat die toevoeging betekent</a>.</p>\n';
  h += B.h2('Zo is ' + code + ' opgebouwd') + B.feiten(ob.regels.concat([['Technische naam', r.desc]]));
  h += B.cta();
  const verwant = verwantVan(code, alle);
  if (verwant.length) h += B.h2('Verwante codes') + B.linklijst(verwant.map((x) => ['/' + MAP + '/' + x, x, kopVan(x, alle[x])]));
  h += '    <p class="fc-fijn">De algemene betekenis van ' + esc(code) + ' volgens de OBD2-norm en de kennisbank van de PidLane-app. Per merk en model kan de oorzaak afwijken; dit vervangt geen onderzoek in de werkplaats. Zie ook: <a href="/gids/foutcode-wissen">foutcode wissen</a> · <a href="/gids/motorlampje-apk">motorlampje en APK</a> · <a href="/' + MAP + '/">alle foutcodes</a></p>\n';
  return h + B.eind(s);
}

function indexPagina(alle, s) {
  const n = Object.keys(alle).length, link = (k) => ['/' + MAP + '/' + k, k, kopVan(k, alle[k])];
  let h = B.begin({ titel: 'OBD2-foutcodes: lijst met betekenis in het Nederlands', beschrijving: 'Zoek je foutcode op, zoals P0420 of P0171. ' + n + ' OBD2-foutcodes in gewone taal: wat hij betekent, of je mag doorrijden, wat je zelf doet en wat het kost.', url: SITE + '/' + MAP + '/', pad: [['/', 'PidLane'], ['/' + MAP + '/', 'Foutcodes']] }, s);
  h += '    <p class="kick"><b>Foutcodes</b> uitleg in gewone taal</p>\n    <h1 class="d2 fc-h1">Foutcodes <i>opzoeken</i></h1>\n';
  h += '    <p class="lead">Brandt het motorlampje? Dan staat er een code in de motorcomputer. Typ de code, of een woord zoals <b>turbo</b> of <b>katalysator</b>. Of blader door de lijst met alle ' + n + ' OBD2-foutcodes in het Nederlands.</p>\n';
  h += '    <form class="fc-zoek" id="fc-zoek" role="search"><label for="fc-c" class="sr">Foutcode of onderdeel</label><input id="fc-c" name="c" maxlength="30" placeholder="bijv. P0420" spellcheck="false" autocomplete="off"><button class="btn btn-p" type="submit">Zoek <span class="ar">→</span></button></form>\n    <div class="fc-uit" id="fc-uit" aria-live="polite"></div>\n';
  h += B.h2('Veelvoorkomende foutcodes') + B.linklijst(T.VEEL.filter((k) => alle[k]).map(link));
  h += B.h2('Geen code, wel een probleem?') + B.linklijst([['/lampje/', '', 'Welk lampje brandt er?'], ['/klacht/', '', 'Wat merk je aan de auto?'], ['/kosten/', '', 'Wat kost de reparatie?'], ['/gids/auto-zelf-uitlezen', '', 'Zelf de foutcode uitlezen']]);
  const groepen = {};
  Object.keys(alle).forEach((k) => {
    const g = k[0] === 'P' ? 'P' + k[1] + k[2] : k[0];
    const naam = k[0] !== 'P' ? k[0] + ': ' + LETTER[k[0]] : k.slice(0, 3) + 'xx: ' + P_GROEP[k[2]];
    (groepen[g] = groepen[g] || { naam, ks: [] }).ks.push(k);
  });
  h += '    <div id="fc-alles">\n' + Object.keys(groepen).sort((a, b) => (a[0] === 'P' ? 0 : 1) - (b[0] === 'P' ? 0 : 1) || (a < b ? -1 : 1)).map((g) => B.h2(groepen[g].naam) + B.linklijst(groepen[g].ks.map(link))).join('') + '    </div>\n';
  return h + B.cta() + B.eind(s);
}

/* De sitemap. Pagina's buiten onze mappen blijven zoals ze zijn. Van de onze
   krijgt alleen wat veranderde (of nieuw is) een nieuwe datum: een lastmod die
   bij elke bouw meeverandert, gelooft Google na een tijdje niet meer. */
function sitemap(oud, paden, gewijzigd, datum) {
  const onze = new RegExp('^' + SITE.replace(/\./g, '\\.') + '/(' + [MAP].concat(Gids.MAPPEN).join('|') + ')/');
  const was = {}, vast = [];
  oud.split('\n').forEach((r) => {
    const m = /<loc>([^<]+)<\/loc><lastmod>([^<]+)</.exec(r);
    if (!m) return;
    if (onze.test(m[1])) was[m[1]] = m[2]; else vast.push(r);
  });
  const nieuw = paden.map((p) => { const u = SITE + p; return '  <url><loc>' + u + '</loc><lastmod>' + (was[u] && !gewijzigd.has(p) ? was[u] : datum) + '</lastmod></url>'; });
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + vast.concat(nieuw).join('\n') + '\n</urlset>\n';
}
/* "foutcode/P0420.html" → "/foutcode/P0420", "lampje/index.html" → "/lampje/". */
function adres(bestand) { return '/' + bestand.replace(/index\.html$/, '').replace(/\.html$/, ''); }

/* Alle pagina's als { pad: inhoud }. Puur gegeven de invoer. */
function paginas(bron, gids, sjabloonHtml) {
  const s = sjabloon(sjabloonHtml), alle = verbeterd(bron.codes, gids), uit = {};
  uit[MAP + '/index.html'] = indexPagina(alle, s);
  Object.keys(alle).forEach((k) => { uit[MAP + '/' + k + '.html'] = codePagina(k, alle, gids, s); });
  return Object.assign(uit, Gids.bouw(gids, alle, (k) => kopVan(k, alle[k]), s));
}
/* Gegenereerde bestanden die niet meer bij de bron horen. bestanden(map) geeft de namen. */
function verouderd(uit, bestanden) {
  return [].concat(...[MAP].concat(Gids.MAPPEN).map((m) => bestanden(m).filter((f) => /\.html$/.test(f) && !uit[m + '/' + f]).map((f) => m + '/' + f)));
}

async function leesBronnen(waar) {
  return Promise.all(BRONNEN.map(async (f) => {
    if (!/^https?:\/\//.test(waar)) return [f, fs.readFileSync(path.join(waar, f), 'utf8')];
    const r = await fetch(waar.replace(/\/$/, '') + '/' + f, { cache: 'no-store' });
    if (!r.ok) throw new Error(f + ' niet op te halen: HTTP ' + r.status);
    return [f, await r.text()];
  }));
}

async function hoofdprogramma(argv) {
  const vol = (f) => path.join(WORTEL, f), lees = (f) => fs.readFileSync(vol(f), 'utf8'), vandaag = new Date().toISOString().slice(0, 10);
  if (!argv.includes('--snapshot')) {
    const i = argv.indexOf('--bron'), lokaal = path.join(WORTEL, '..', 'PidLane', 'public');
    const waar = i >= 0 ? argv[i + 1] : (fs.existsSync(lokaal) ? lokaal : APP);
    const u = uittreksel(await leesBronnen(waar), vandaag);
    fs.writeFileSync(vol(MAP + '/bron.json'), JSON.stringify(u.codes, null, 1) + '\n');
    fs.writeFileSync(vol(GIDSBRON), JSON.stringify(u.gids, null, 1) + '\n');
    console.log('bron: ' + waar);
  }
  const uit = paginas(JSON.parse(lees(MAP + '/bron.json')), JSON.parse(lees(GIDSBRON)), lees('consument.html'));
  [MAP].concat(Gids.MAPPEN).forEach((m) => fs.mkdirSync(vol(m), { recursive: true }));
  verouderd(uit, (m) => fs.readdirSync(vol(m))).forEach((f) => { fs.unlinkSync(vol(f)); console.log('weg: ' + f); });
  const gewijzigd = new Set(Object.keys(uit).filter((f) => !fs.existsSync(vol(f)) || lees(f) !== uit[f]).map(adres));
  Object.keys(uit).forEach((f) => fs.writeFileSync(vol(f), uit[f]));
  fs.writeFileSync(vol('sitemap.xml'), sitemap(lees('sitemap.xml'), Object.keys(uit).map(adres), gewijzigd, vandaag));
  console.log(Object.keys(uit).length + ' pagina\'s, waarvan ' + gewijzigd.size + ' gewijzigd; sitemap bijgewerkt');
}

module.exports = { opbouw, ernstVan, gewoon, uittreksel, verbeterd, codePagina, sitemap, adres, paginas, verouderd, MAP, GIDSBRON, SITE };
if (require.main === module) hoofdprogramma(process.argv.slice(2)).catch((e) => { console.error('FOUT ' + (e && e.message || e)); process.exit(1); });
