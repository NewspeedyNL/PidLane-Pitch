#!/usr/bin/env node
/* ══════════════════════════════════════════════════════════════════
   tools/test-foutcodes.js — kloppen de zoekpagina's met hun bron?
   (14-11-2026; sinds 24-12-2026 ook /lampje/, /kosten/, /klacht/, /gids/)
   ──────────────────────────────────────────────────────────────────
   WAT HIER ROOD HOORT TE WORDEN
     • een pagina die met de hand is aangepast, of een bron die is
       bijgewerkt zonder de pagina's opnieuw te bouwen (uit de pas);
     • een pagina die niet meer bij de bron hoort (blijft anders in Google);
     • een dode interne link, een dubbele titel, een canonical die niet klopt;
     • tekst uit de bron die als HTML in de pagina komt;
     • een bedrag zonder "indicatie, geen offerte";
     • gevaarlijk advies: een rood stoplampje of te lage oliedruk waarbij
       de pagina zegt dat doorrijden kan.
   Draaien:  node tools/test-foutcodes.js     (exit 0 = goed)
   ══════════════════════════════════════════════════════════════════ */
'use strict';
const fs = require('fs');
const path = require('path');
const F = require('./foutcodes.js');
const T = require('./teksten.js');
const Gids = require('./gids.js');
const B = require('./blad.js');

const W = path.join(__dirname, '..');
let n = 0, fout = 0;
function toets(naam, waar, uitleg) {
  n++;
  if (waar) console.log('  ok    ' + naam);
  else { fout++; console.log('  FOUT  ' + naam + (uitleg ? ' — ' + uitleg : '')); }
}
const leeg = (naam, xs) => toets(naam, xs.length === 0, xs.length + 'x: ' + xs.slice(0, 5).join('; '));
const lees = (f) => fs.readFileSync(path.join(W, f), 'utf8');
const bestaat = (f) => fs.existsSync(path.join(W, f)) && fs.statSync(path.join(W, f)).isFile();

console.log('\n1. De pagina\'s horen bij de bron');
const bron = JSON.parse(lees(F.MAP + '/bron.json')), gids = JSON.parse(lees(F.GIDSBRON));
const codes = Object.keys(bron.codes), uit = F.paginas(bron, gids, lees('consument.html')), P = Object.keys(uit);
toets('de bron heeft codes (' + codes.length + ')', codes.length > 100);
toets('elke code heeft de vorm van een OBD2-code', codes.every((k) => /^[PCBU][0-9A-F]{4}$/.test(k)));
leeg('alles is opnieuw te bouwen tot precies wat er staat (anders: node tools/foutcodes.js --snapshot)', P.filter((p) => !bestaat(p) || lees(p) !== uit[p]));
leeg('geen pagina\'s die niet meer bij de bron horen', F.verouderd(uit, (m) => fs.readdirSync(path.join(W, m))));
toets('  tegenproef: een vreemd bestand valt op', F.verouderd(uit, () => ['P9999.html']).length === 1 + Gids.MAPPEN.length);

console.log('\n2. Elke pagina (' + P.length + ')');
const fouten = [], dood = [], titels = {}, omschrijvingen = {}, ids = [];
/* Bestaat het doel van een interne link? "/x" mag x.html zijn (GitHub Pages). */
function doelBestaat(url) {
  const u = url.replace(/[?#].*$/, '').slice(1);
  return u === '' || (u.endsWith('/') ? bestaat(u + 'index.html') : bestaat(u) || bestaat(u + '.html'));
}
P.forEach((p) => {
  const h = uit[p], url = F.SITE + F.adres(p);
  if ((h.match(/<h1\b/g) || []).length !== 1) fouten.push(p + ': geen of meer dan één h1');
  if (h.indexOf('<link rel="canonical" href="' + url + '">') < 0) fouten.push(p + ': canonical');
  const t = /<title>([^<]+)<\/title>/.exec(h)[1], o = /<meta name="description" content="([^"]+)"/.exec(h)[1];
  (titels[t] = titels[t] || []).push(p); (omschrijvingen[o] = omschrijvingen[o] || []).push(p);
  if (o.replace(/&[^;]+;/g, "'").length > 160) fouten.push(p + ': omschrijving te lang');
  if (/undefined|\[object|NaN|\[\[/.test(h.replace(/<script[\s\S]*?<\/script>/g, ''))) fouten.push(p + ': onaf stuk tekst');
  try {
    const g = JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(h)[1])['@graph'], kruim = g.find((x) => x['@type'] === 'BreadcrumbList');
    if (kruim.itemListElement[kruim.itemListElement.length - 1].item !== url) fouten.push(p + ': kruimelpad eindigt ergens anders');
    if (!p.endsWith('index.html') && !(g.find((x) => x['@type'] === 'FAQPage').mainEntity.length >= 2)) fouten.push(p + ': te weinig vragen');
  } catch (e) { fouten.push(p + ': JSON-LD onleesbaar'); }
  if (/href="(?!https?:|mailto:|data:image|\/|#)/.test(h)) fouten.push(p + ': relatieve link (werkt niet vanuit een submap)');
  (h.match(/href="\/[^"]*"/g) || []).forEach((m) => { if (!doelBestaat(m.slice(6, -1))) dood.push(p + ' → ' + m.slice(6, -1)); });
  if (/€\d/.test(h) && !/een indicatie, geen offerte/.test(h)) ids.push(p);
});
leeg('één h1, canonical, omschrijving, kruimelpad en vragen', fouten);
leeg('geen dode interne links', dood);
toets('  tegenproef: een dode link valt op', !doelBestaat('/lampje/bestaat-niet') && doelBestaat('/lampje/motorlampje'));
leeg('elke titel is uniek', Object.values(titels).filter((x) => x.length > 1).map(String));
leeg('elke omschrijving is uniek', Object.values(omschrijvingen).filter((x) => x.length > 1).map(String));
leeg('elke pagina met een bedrag zegt dat het een indicatie is', ids);
leeg('elke codetitel begint met de code', codes.filter((k) => !new RegExp('<title>' + k + ': ').test(uit[F.MAP + '/' + k + '.html'])));
toets('de index noemt elke code', codes.every((k) => uit[F.MAP + '/index.html'].indexOf('href="/foutcode/' + k + '"') >= 0));

console.log('\n3. De eigen teksten passen op de app');
const alle = F.verbeterd(bron.codes, gids), ken = (id) => gids.lampjes.some((l) => l.id === id);
leeg('elke code in teksten.js bestaat', [].concat(Object.keys(T.CORRECTIE), Object.keys(T.STOP), Object.keys(T.VERDIEPING), Object.keys(T.MERKEN), T.VEEL,
  ...Object.values(T.LAMPJE).map((x) => x.codes), ...Object.values(T.KLACHT).map((x) => x.codes)).filter((k) => !bron.codes[k]));
leeg('elk lampje en elke klacht bestaat in de app', Object.keys(T.LAMPJE).filter((x) => !ken(x)).concat(Object.keys(T.KLACHT).filter((x) => !gids.klachten[x])));
leeg('elk onderdeel uit de app heeft symptomen', Object.keys(gids.kosten).filter((x) => !(T.SYMPTOMEN[x] || []).length));
leeg('elk onderdeel heeft een kostenpagina, behalve de verzamelnamen', Object.keys(gids.kosten).filter((x) => !Gids.kostenPagina(x) && !['sensor', 'communicatie'].includes(x)));
toets('geen bedragen in teksten.js: die komen uit de app', !/€|\beuro\b/.test(lees('tools/teksten.js')));
toets('P2002 krijgt het roetfilterplan, niet dat van de inlaatkleppen', alle.P2002.onderdeel === 'roetfilter' && alle.P2002.plan.stappen[0] === alle.P2463.plan.stappen[0]);

console.log('\n4. Veilig advies');
leeg('een lampje met "niet doorrijden" zegt dat ook op zijn pagina', Object.keys(T.LAMPJE).filter((id) => gids.lampjes.find((l) => l.id === id).doorrijden === 'nee')
  .filter((id) => !/fc-high"><b>Niet doorrijden</.test(uit['lampje/' + T.LAMPJE[id].slug + '.html'])));
toets('olie, koelvloeistof en rem horen daarbij', ['olie', 'koelwater', 'rem'].every((id) => gids.lampjes.find((l) => l.id === id).doorrijden === 'nee'));
leeg('codes in STOP zeggen "niet doorrijden"', Object.keys(T.STOP).filter((k) => !new RegExp('Doorrijden met ' + k + '\\? Niet doorrijden').test(uit[F.MAP + '/' + k + '.html'])));

console.log('\n5. Escaping en opbouw');
const kwaad = { desc: '<img src=x onerror=alert(1)>', body: '"</script><script>alert(2)</script>', sev: 'high', onderdeel: null, kost: [1, 2], plan: { wie: 'Garage', stappen: ['<b>stap</b>'] } };
const h = F.codePagina('P0001', { P0001: kwaad }, gids, B.sjabloon(lees('consument.html')));
toets('tekst uit de bron komt niet als HTML in de pagina', h.indexOf('<img src=x') < 0 && h.indexOf('<b>stap</b>') < 0 && (h.match(/<script/g) || []).length === 2, (h.match(/<script/g) || []).length + ' scripts');
toets('een gidslink wordt een link, de rest niet', Gids.metLinks('<b> [[/foutcode/P0420|P0420]]') === '&lt;b&gt; <a href="/foutcode/P0420">P0420</a>' && Gids.metLinks('[[javascript:x|y]]').indexOf('<a') < 0);
toets('P0420: generiek, emissieregeling', F.opbouw('P0420').generiek && /emissie/.test(F.opbouw('P0420').regels[2][1]));
toets('P1234: fabrikantcode', !F.opbouw('P1234').generiek && /fabrikant/.test(F.opbouw('P1234').regels[1][1]));
toets('U0100: netwerk', /Netwerk/.test(F.opbouw('U0100').regels[0][1]));
toets('afkortingen worden uitgeschreven', F.gewoon('O2 sensor traag B1S1') === 'Lambdasonde traag (bank 1, sensor 1)' && F.gewoon('Cilinder 5 ontsteking gemist') === 'Cilinder 5 slaat over');

console.log('\n6. Codes met een toevoeging of een letter O');
const kale = new Function('return ' + /function kaleCode\(q\) \{[\s\S]*?\n  \}/.exec(lees('pl.js'))[0])();
const gevallen = { 'P0134-5E': 'P0134', 'p242f97': 'P242F', 'PO321': 'P0321', 'P0136:00': 'P0136', 'P0420': 'P0420', 'turbo': 'TURBO', 'P042': 'P042' };
leeg('de zoekbalk haalt de code eruit', Object.keys(gevallen).filter((k) => kale(k) !== gevallen[k]).map((k) => k + ' → ' + kale(k)));
const spring = (pad) => { let naar = null; new Function('location', /<script>([\s\S]*?)<\/script>\s*<\/body>/.exec(lees('404.html'))[1])({ pathname: pad, replace: (u) => { naar = u; } }); return naar; };
const paden404 = { '/foutcode/p0420': '/foutcode/P0420', '/foutcode/P0134-5E': '/foutcode/P0134', '/foutcode/PO134': '/foutcode/P0134', '/foutcode/P1351': '/foutcode/?q=P1351', '/iets': null };
leeg('de 404-pagina stuurt goed door, zonder lus', Object.keys(paden404).filter((k) => spring(k) !== paden404[k]).map((k) => k + ' → ' + spring(k)));

console.log('\n7. De sitemap');
const sm = lees('sitemap.xml'), paden = P.map(F.adres);
['/', '/consument.html', '/zakelijk.html', '/iphone.html', '/pidlane-help.html'].concat(paden).filter((p) => sm.split('<loc>' + F.SITE + p + '</loc>').length !== 2)
  .forEach((p) => toets('precies één keer in de sitemap: ' + p, false));
toets('niets anders dan bestaande pagina\'s', (sm.match(/<loc>/g) || []).length === paden.length + 5);
const twee = F.sitemap(sm, paden, new Set(['/foutcode/P0420']), '2099-01-01');
toets('alleen een gewijzigde pagina krijgt een nieuwe datum', (twee.match(/2099-01-01/g) || []).length === 1 && twee.indexOf('/foutcode/P0420</loc><lastmod>2099-01-01') > 0);
toets('robots.txt wijst naar de sitemap', /Sitemap: https:\/\/pidlane\.nl\/sitemap\.xml/.test(lees('robots.txt')));
const hb = lees('pidlane-help.html');
toets('de handleiding heeft geen knoppen of sprongen die alleen in de app werken', !/data-hulp/.test(hb));
leeg('elke sprong in de handleiding bestaat', [...new Set((hb.match(/href="#[^"]+"/g) || []).map((x) => x.slice(7, -1)))].filter((i) => hb.indexOf('id="' + i + '"') < 0));
leeg('elk beeld, elke film en letter op de site bestaat', ['index.html', 'consument.html', 'zakelijk.html', 'iphone.html', 'pidlane-help.html', '404.html'].reduce((a, f) => a.concat((lees(f).match(/(?:src|srcset|poster|href)="\/?(?:img|letters)\/[^"]+"/g) || []).map((x) => x.replace(/^[^"]*"\/?|"$/g, '')).filter((x) => !fs.existsSync(path.join(__dirname, '..', x))).map((x) => f + ' → ' + x)), []));
leeg('de site linkt naar alle vijf de onderdelen', ['index.html', 'consument.html', 'zakelijk.html', 'iphone.html'].filter((f) => !['foutcode', 'lampje', 'klacht', 'kosten', 'gids'].every((m) => lees(f).indexOf('href="/' + m + '/"') >= 0)));

console.log('\n8. De iPhone-pagina');
const ip = lees('iphone.html'), tel = (re) => (ip.match(re) || []).length;
toets('elke stap heeft een beeld', tel(/<button type="button" data-i="\d"/g) === 6 && tel(/class="ip-s s\d"/g) === 6);
toets('noemt Bluefy, IOS-Vlink en wat niet werkt', /Bluefy/.test(ip) && /IOS-Vlink/.test(ip) && /MX\+/.test(ip) && /BT 3\.0/.test(ip));
leeg('de site zegt nergens meer dat uitlezen op een iPhone niet kan', ['index.html', 'consument.html', 'zakelijk.html'].filter((f) => /uitlezen van de auto nog niet|iPhone kan het uitlezen helaas niet/.test(lees(f))));
leeg('home en Particulier wijzen naar de iPhone-pagina', ['index.html', 'consument.html'].filter((f) => lees(f).indexOf('href="/iphone.html"') < 0));

console.log('\n' + (fout ? fout + ' van ' + n + ' FOUT' : n + ' toetsen, allemaal goed'));
process.exit(fout ? 1 : 0);
