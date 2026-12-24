/* ══════════════════════════════════════════════════════════════════
   tools/gids.js — /lampje/, /kosten/, /klacht/ en /gids/
   ──────────────────────────────────────────────────────────────────
   Feiten uit de app (tools/bron-gids.json, gemaakt door uittreksel()):
   de lampjesgids, de kostentabel en de klachtenwijzer. De rest van de tekst
   staat in tools/teksten.js. Aangeroepen door tools/foutcodes.js.
   ══════════════════════════════════════════════════════════════════ */
'use strict';
const B = require('./blad.js');
const T = require('./teksten.js');
const { esc, SITE } = B;

const KLEURNAAM = { rood: 'Rood', oranje: 'Oranje', info: 'Groen of blauw' };
const DOOR = {
  nee: ['high', 'Niet doorrijden', 'Zet de auto zo snel het veilig kan stil.'],
  voorzichtig: ['med', 'Voorzichtig doorrijden', 'Naar huis of een garage, niet verder dan nodig.'],
  nadat: ['med', 'Eerst oplossen', 'Doorrijden kan zodra je het hebt opgelost.'],
  ja: ['low', 'Doorrijden kan', 'Los het op als het uitkomt, of volg het advies hieronder.']
};
const RIJ_KLASSE = { stop: 'high', kort: 'med', plannen: 'low' };
const RIJ_KOP = { stop: 'Niet doorrijden', kort: 'Rustig doorrijden kan', plannen: 'Doorrijden kan' };

/* Uit de uitgevoerde appmodules het deel dat de site toont. */
function uittreksel(c, datum) {
  const K = c.PLKosten, L = c.PLLampjes, O = c.PLOnderzoek;
  if (!K || !L || !L._kern || !Array.isArray(L._kern.LAMPJES) || typeof L._kern.svg !== 'function' || !O) throw new Error('PLKosten, PLLampjes._kern (LAMPJES, svg) of PLOnderzoek ontbreekt in de bron');
  const kosten = {};
  Object.keys(K.KOSTEN).forEach((id) => {
    const k = K.KOSTEN[id], u = K.schat(id, { soort: 'universeel' }), d = K.schat(id, { soort: 'dealer' });
    kosten[id] = { naam: k.naam, wat: k.wat, gevolg: k.gevolg, rijden: k.rijden, onderdeel: k.onderdeel, uren: k.uren, totaal: u.totaal, dealer: d.totaal, alt: u.alt, bron: k.bron };
  });
  const klachten = {}, verdenkingen = {}, rijden = {};
  Object.keys(O.KLACHTEN).forEach((id) => { klachten[id] = { naam: O.KLACHTEN[id].naam, h: O.KLACHTEN[id].h }; });
  Object.keys(O.VERDENKINGEN).forEach((id) => { verdenkingen[id] = { naam: O.VERDENKINGEN[id].naam, vervolg: O.VERDENKINGEN[id].vervolg }; });
  Object.keys(K.RIJDEN).forEach((id) => { rijden[id] = K.RIJDEN[id].tekst; });
  return JSON.parse(JSON.stringify({
    gegenereerd: datum, peil: K.PEIL, uur: { universeel: K.TARIEVEN.universeel.exBtw, dealer: K.TARIEVEN.dealer.exBtw },
    kosten, rijden, klachten, verdenkingen, wanneer: Object.keys(O.WANNEER).map((w) => ({ naam: O.WANNEER[w].naam, b: O.WANNEER[w].b.filter((x) => x.d > 0).map((x) => x.h) })),
    lampjes: L._kern.LAMPJES.map((l) => ({ id: l.id, naam: l.naam, kleur: l.kleur, vorm: l.vorm, betekent: l.betekent, doen: l.doen, doorrijden: l.doorrijden, svg: L._kern.svg(l, 48) }))
  }));
}

/* Onderdeel (id in de app) → [slug, naam] van zijn kostenpagina, of null. */
function kostenPagina(id) {
  const slug = Object.keys(T.KOSTEN).find((s) => T.KOSTEN[s].ids.includes(id));
  return slug ? [slug, T.KOSTEN[slug].naam] : null;
}
const nlDatum = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const codeLinks = (ks, codes, kop) => ks.filter((k) => codes[k]).map((k) => ['/foutcode/' + k, k, kop(k)]);
const kostenLinks = (slugs, G) => slugs.filter((x, i) => slugs.indexOf(x) === i).map((x) => ['/kosten/' + x, '', B.hoofdletter(T.KOSTEN[x].naam) + ': ' + B.bereik(spreiding(x, G))]);
/* De hele bandbreedte van een kostenpagina (één of meer onderdelen). */
function spreiding(slug, G) {
  const ts = T.KOSTEN[slug].ids.map((id) => G.kosten[id].totaal);
  return [Math.min(...ts.map((t) => t[0])), Math.max(...ts.map((t) => t[1]))];
}
function ernst(klasse, kop, tekst) { return '    <div class="fc-ernst fc-' + klasse + '"><b>' + esc(kop) + '</b><span>' + esc(tekst) + '</span></div>\n'; }
function apkTekst(l) {
  if (l.apk === 'motor') return ['Bij auto\'s vanaf 2006 leest de keurmeester de uitstootcomputer uit. Met een brandend motorlampje kan de auto worden afgekeurd.', '/gids/motorlampje-apk'];
  if (l.apk) return ['Dit lampje staat in de Regeling modellen keuringsrapport 2025 als reparatieadviespunt (' + l.apk + '). Het komt dus op je keuringsrapport. Laat het voor je eigen veiligheid toch repareren.', '/gids/motorlampje-apk'];
  return null;
}

// ── /lampje/ ────────────────────────────────────────────────────────
function lampjePagina(id, G, codes, kop, s) {
  const l = G.lampjes.find((x) => x.id === id), t = T.LAMPJE[id], d = DOOR[l.doorrijden];
  const url = SITE + '/lampje/' + t.slug;
  const vragen = [{ q: 'Mag ik doorrijden als het lampje brandt?', a: d[1] + '. ' + d[2] }, { q: 'Wat betekent dit lampje?', a: l.betekent }].concat(t.vragen.map((v) => ({ q: v[0], a: v[1] })));
  let h = B.begin({ titel: B.titelMet(t.titel), beschrijving: B.kap(t.h1 + '? ' + l.betekent + ' ' + d[1] + '? Lees de oorzaken, wat je nu doet en wat het kost.', 158), url, vragen, pad: [['/', 'PidLane'], ['/lampje/', 'Lampjes'], ['/lampje/' + t.slug, l.naam]] }, s);
  h += '    <p class="kick"><b>Dashboardlampje</b> ' + esc(KLEURNAAM[l.kleur]) + '</p>\n';
  h += '    <div class="lp-kop"><span class="lp-icoon">' + l.svg + '</span><h1 class="d2 fc-h1">' + esc(t.h1) + '</h1></div>\n';
  h += '    <p class="lead">' + esc(l.betekent) + '</p>\n' + ernst(d[0], d[1], d[2]);
  h += B.h2('Wat moet je nu doen?') + '    <p class="fc-tekst">' + esc(l.doen) + '</p>\n';
  h += B.h2('Mogelijke oorzaken') + B.lijst(t.oorzaken);
  h += B.h2('Zo ziet het lampje eruit') + '    <p class="fc-tekst">Je ziet ' + esc(l.vorm) + '. De tekening verschilt iets per merk. De kleur niet: rood is stoppen, oranje is laten nakijken, groen of blauw is informatie.</p>\n';
  const apk = apkTekst(t);
  if (apk) h += B.h2('En de APK?') + '    <p class="fc-tekst">' + esc(apk[0]) + ' <a href="' + apk[1] + '">Lees meer over lampjes en de APK</a>.</p>\n';
  const slugs = t.onderdelen.map(kostenPagina).filter(Boolean).map((x) => x[0]);
  if (slugs.length) h += B.h2('Wat kost de reparatie?') + B.linklijst(kostenLinks(slugs, G)) + kostenVoet(G);
  const cl = codeLinks(t.codes, codes, kop);
  if (cl.length) h += B.h2('Foutcodes die hierbij horen') + B.linklijst(cl);
  h += B.vraagblok(vragen.slice(2)) + B.cta();
  const buren = Object.keys(T.LAMPJE).filter((x) => x !== id && G.lampjes.find((y) => y.id === x).kleur === l.kleur).slice(0, 6);
  h += B.h2('Andere lampjes') + B.linklijst(buren.map((x) => ['/lampje/' + T.LAMPJE[x].slug, '', T.LAMPJE[x].h1]));
  h += '    <p class="fc-fijn">Algemene uitleg; het instructieboekje van je auto gaat altijd voor. <a href="/lampje/">Alle dashboardlampjes</a></p>\n';
  return h + B.eind(s);
}
function lampjeIndex(G, s) {
  let h = B.begin({ titel: 'Dashboardlampjes: betekenis en mag je doorrijden?', beschrijving: 'Alle ' + G.lampjes.length + ' dashboardlampjes met afbeelding en betekenis. Rood, oranje, groen of blauw: zie direct of je mag doorrijden en wat je moet doen.', url: SITE + '/lampje/', pad: [['/', 'PidLane'], ['/lampje/', 'Lampjes']] }, s);
  h += '    <p class="kick"><b>Lampjes</b> op je dashboard</p>\n    <h1 class="d2 fc-h1">Welk lampje <i>brandt er?</i></h1>\n';
  h += '    <p class="lead">Kijk eerst naar de kleur. <b>Rood</b>: stop zodra het veilig kan. <b>Oranje</b>: rustig door en laten nakijken. <b>Groen of blauw</b>: informatie.</p>\n';
  [['rood', 'Rode lampjes: stoppen'], ['oranje', 'Oranje lampjes: laten nakijken'], ['info', 'Groene en blauwe lampjes: informatie']].forEach((g) => {
    h += B.h2(g[1]) + '    <ul class="lp-lijst">' + G.lampjes.filter((l) => l.kleur === g[0]).map((l) => {
      const t = T.LAMPJE[l.id], in_ = '<span class="lp-icoon">' + l.svg + '</span><span><b>' + esc(l.naam) + '</b>' + esc(l.betekent) + ' <em>' + esc(DOOR[l.doorrijden][1]) + '.</em>';
      return '<li>' + (t ? '<a href="/lampje/' + t.slug + '">' + in_ + '</span></a>' : '<div>' + in_ + ' ' + esc(l.doen) + '</span></div>') + '</li>';
    }).join('') + '</ul>\n';
  });
  return h + B.cta('Welke storing zit er achter het lampje?') + '    <p class="fc-fijn">Pictogrammen in de stijl van ISO 2575. Algemene uitleg; het instructieboekje van je auto gaat altijd voor.</p>\n' + B.eind(s);
}

// ── /kosten/ ────────────────────────────────────────────────────────
function kostenVoet(G) {
  return '    <p class="fc-fijn fc-dicht">Onderdelen en arbeid inclusief btw bij een universele garage in Nederland; een indicatie, geen offerte. Prijspeil ' + esc(nlDatum(G.peil)) + '.</p>\n';
}
function kostenVraag(t) { return t.vraag || 'Wat kost het vervangen van een ' + t.naam + '?'; }
function uren(u) { const f = (x) => String(x).replace('.', ','); return f(u[0]) + ' tot ' + f(u[1]) + ' uur'; }
function kostenPag(slug, G, codes, kop, s) {
  const t = T.KOSTEN[slug], ks = t.ids.map((id) => G.kosten[id]), k = ks[0], tot = spreiding(slug, G), N = B.hoofdletter(t.naam);
  const url = SITE + '/kosten/' + slug;
  const vragen = [
    { q: kostenVraag(t), a: 'Reken op ' + B.bereik(tot) + ' inclusief onderdelen, arbeid en btw bij een universele garage. Dit is een indicatie, geen offerte.' },
    { q: 'Mag ik doorrijden?', a: G.rijden[k.rijden] + ' ' + k.gevolg }];
  if (k.alt) vragen.push({ q: 'Kan het goedkoper?', a: k.alt.tekst + (k.alt.totaal[1] ? ': ' + B.bereik(k.alt.totaal) + ' (indicatie).' : ': dat kost niets.') });
  let h = B.begin({ titel: B.titelMet(N + (t.vraag ? ': reparatiekosten en symptomen' : ' vervangen: kosten en symptomen')), beschrijving: B.kap(kostenVraag(t) + ' Ongeveer ' + B.bereik(tot) + '. Lees de opbouw van de prijs, de symptomen, of je kunt doorrijden en of het goedkoper kan.', 158), url, vragen, pad: [['/', 'PidLane'], ['/kosten/', 'Reparatiekosten'], ['/kosten/' + slug, N]] }, s);
  h += '    <p class="kick"><b>Reparatiekosten</b> indicatie voor Nederland</p>\n    <h1 class="d2 fc-h1">' + esc(kostenVraag(t)) + '</h1>\n';
  h += '    <p class="lead">Reken op <b>' + esc(B.bereik(tot)) + '</b> bij een universele garage. ' + esc(k.wat) + '</p>\n';
  h += ernst(RIJ_KLASSE[k.rijden], RIJ_KOP[k.rijden], G.rijden[k.rijden]);
  h += B.h2('Zo is de prijs opgebouwd');
  ks.forEach((x) => {
    if (ks.length > 1) h += '    <h3 class="fc-h3">' + esc(x.naam) + '</h3>\n';
    const r = [['Onderdeel', B.bereik(x.onderdeel), 'inclusief btw, van imitatie tot origineel'], ['Arbeid', uren(x.uren), 'inclusief zoeken naar de oorzaak'],
      ['Universele garage', B.bereik(x.totaal), 'gerekend met ' + B.eur(G.uur.universeel) + ' per uur exclusief btw'], ['Merkdealer', B.bereik(x.dealer), 'gerekend met ' + B.eur(G.uur.dealer) + ' per uur exclusief btw']];
    if (x.alt) r.push(['Goedkoper', x.alt.tekst, x.alt.totaal[1] ? B.bereik(x.alt.totaal) : 'kost niets']);
    h += B.feiten(r);
  });
  h += kostenVoet(G);
  h += B.h2('Hieraan merk je het') + B.lijst([...new Set([].concat(...t.ids.map((id) => T.SYMPTOMEN[id])))]);
  h += B.h2('Wat gebeurt er als je wacht?') + ks.map((x) => '    <p class="fc-tekst">' + (ks.length > 1 ? '<b>' + esc(x.naam) + ':</b> ' : '') + esc(x.gevolg) + '</p>\n').join('');
  h += B.h2('Zo voorkom je onnodige kosten') + B.lijst(['Laat eerst de oorzaak vaststellen. Een foutcode wijst een systeem aan, geen onderdeel', 'Vraag een prijs voor onderdeel én arbeid, en wat er gebeurt als het niet helpt', 'Vraag of een imitatie- of gereviseerd onderdeel bij jouw auto verantwoord is', 'Vraag het oude onderdeel terug en laat na de reparatie opnieuw uitlezen']);
  const cs = Object.keys(codes).filter((c) => t.ids.includes(codes[c].onderdeel));
  if (cs.length) h += B.h2('Foutcodes die hierbij horen') + B.linklijst(codeLinks(cs.sort((a, b) => (T.VERDIEPING[b] ? 1 : 0) - (T.VERDIEPING[a] ? 1 : 0)).slice(0, 14), codes, kop));
  const kl = Object.keys(T.KLACHT).filter((x) => G.klachten[x].h.some((v) => T.VERDENKING_KOSTEN[v] === slug));
  if (kl.length) h += B.h2('Klachten die hierbij passen') + B.linklijst(kl.map((x) => ['/klacht/' + T.KLACHT[x].slug, '', T.KLACHT[x].h1]));
  h += B.cta('Weet eerst zeker dat het dit onderdeel is');
  h += '    <p class="fc-fijn">Waar de bedragen op rusten: ' + esc([...new Set([].concat(...ks.map((x) => x.bron)))].join(' · ')) + '. De prijs verschilt per merk, motor en garage. <a href="/kosten/">Alle reparatiekosten</a></p>\n';
  return h + B.eind(s);
}
function kostenIndex(G, s) {
  let h = B.begin({ titel: 'Autoreparatie kosten: ' + Object.keys(T.KOSTEN).length + ' onderdelen met prijzen', beschrijving: 'Wat kost een nieuwe katalysator, bobine, turbo of distributieketting? Prijsindicaties met onderdeel en arbeid, bij een gewone garage en bij de dealer.', url: SITE + '/kosten/', pad: [['/', 'PidLane'], ['/kosten/', 'Reparatiekosten']] }, s);
  h += '    <p class="kick"><b>Reparatiekosten</b> onderdeel plus arbeid</p>\n    <h1 class="d2 fc-h1">Wat kost deze <i>reparatie?</i></h1>\n';
  h += '    <p class="lead">Richtprijzen per onderdeel, zodat je weet of een offerte klopt. Klik door voor de opbouw, de symptomen en <b>de goedkopere route</b>.</p>\n';
  h += '    <div class="fc-tab"><table><thead><tr><th scope="col">Onderdeel</th><th scope="col">Universele garage</th><th scope="col">Merkdealer</th><th scope="col">Doorrijden?</th></tr></thead><tbody>' +
    Object.keys(T.KOSTEN).sort((a, b) => T.KOSTEN[a].naam.localeCompare(T.KOSTEN[b].naam, 'nl')).map((x) => {
      const ks = T.KOSTEN[x].ids.map((id) => G.kosten[id]), d = [Math.min(...ks.map((k) => k.dealer[0])), Math.max(...ks.map((k) => k.dealer[1]))];
      return '<tr><th scope="row"><a href="/kosten/' + x + '">' + esc(B.hoofdletter(T.KOSTEN[x].naam)) + '</a></th><td>' + B.bereik(spreiding(x, G)) + '</td><td>' + B.bereik(d) + '</td><td>' + esc({ stop: 'Nee', kort: 'Kort', plannen: 'Ja' }[ks[0].rijden]) + '</td></tr>';
    }).join('') + '</tbody></table></div>\n' + kostenVoet(G);
  h += B.h2('Hoe komen deze bedragen tot stand?') + '    <p class="fc-tekst">We tellen de prijs van het onderdeel (van imitatie tot origineel) op bij de werkuren. Voor een universele garage rekenen we met ' + B.eur(G.uur.universeel) + ' per uur, voor een merkdealer met ' + B.eur(G.uur.dealer) + ', beide exclusief btw. Bij elk onderdeel staat waar het bedrag op rust.</p>\n';
  return h + B.cta() + B.eind(s);
}

// ── /klacht/ ────────────────────────────────────────────────────────
function klachtPagina(id, G, codes, kop, s) {
  const t = T.KLACHT[id], hs = G.klachten[id].h, url = SITE + '/klacht/' + t.slug;
  const momenten = G.wanneer.map((w) => ({ naam: w.naam, bij: w.b.filter((x) => hs.includes(x)) })).filter((w) => w.bij.length);
  const vragen = [{ q: 'Kan ik doorrijden?', a: t.stop }, { q: 'Wat zijn de meest voorkomende oorzaken?', a: hs.map((x) => G.verdenkingen[x].naam).join('; ') + '.' }];
  let h = B.begin({ titel: B.titelMet(t.titel), beschrijving: B.kap(t.intro, 158), url, vragen, pad: [['/', 'PidLane'], ['/klacht/', 'Klachten'], ['/klacht/' + t.slug, t.h1]] }, s);
  h += '    <p class="kick"><b>Klacht</b> van symptoom naar oorzaak</p>\n    <h1 class="d2 fc-h1">' + esc(t.h1) + '</h1>\n    <p class="lead">' + esc(t.intro) + '</p>\n';
  h += ernst('high', 'Wanneer stoppen?', t.stop);
  h += B.h2('Dit kun je zelf nagaan') + B.stappen(t.zelf);
  h += B.h2('Mogelijke oorzaken') + '    <div class="fc-oorzaak">' + hs.map((x) => {
    const v = G.verdenkingen[x], k = T.VERDENKING_KOSTEN[x];
    return '<div><h3>' + esc(v.naam) + '</h3><p>' + esc(v.vervolg) + '</p>' + (k ? '<a href="/kosten/' + k + '">Kosten: ' + esc(B.bereik(spreiding(k, G))) + ' (indicatie)</a>' : '') + '</div>';
  }).join('') + '</div>\n' + kostenVoet(G);
  if (momenten.length > 1) h += B.h2('Wanneer heb je er last van?') + '    <p class="fc-tekst">Het moment maakt de lijst korter. Het is een aanwijzing, geen bewijs.</p>\n' + B.feiten(momenten.map((w) => [w.naam, 'Kijk eerst naar: ' + w.bij.map((x) => G.verdenkingen[x].naam.replace(/ \(.*/, '').toLowerCase()).join(', ')]));
  h += B.h2('Foutcodes die hierbij passen') + B.linklijst(codeLinks(t.codes, codes, kop));
  h += B.h2('Brandt er ook een lampje?') + B.linklijst(t.lampjes.map((x) => ['/lampje/' + T.LAMPJE[x].slug, '', T.LAMPJE[x].h1]));
  h += B.cta('Zoek de oorzaak met je eigen metingen') + B.h2('Andere klachten') + B.linklijst(Object.keys(T.KLACHT).filter((x) => x !== id).map((x) => ['/klacht/' + T.KLACHT[x].slug, '', T.KLACHT[x].h1]));
  h += '    <p class="fc-fijn">Dit helpt je gericht zoeken en vervangt geen onderzoek in de werkplaats.</p>\n';
  return h + B.eind(s);
}
function klachtIndex(G, s) {
  let h = B.begin({ titel: 'Auto klachten: van symptoom naar oorzaak | PidLane', beschrijving: 'Schokt je auto, start hij niet, rookt hij of heeft hij geen vermogen? Kies de klacht en zie de mogelijke oorzaken, wat je zelf kunt nagaan en de kosten.', url: SITE + '/klacht/', pad: [['/', 'PidLane'], ['/klacht/', 'Klachten']] }, s);
  h += '    <p class="kick"><b>Klachten</b> van symptoom naar oorzaak</p>\n    <h1 class="d2 fc-h1">Wat merk je <i>aan de auto?</i></h1>\n    <p class="lead">Geen lampje of foutcode, maar wel een auto die anders doet dan normaal? Begin bij de klacht.</p>\n';
  h += '    <ul class="fc-kaart">' + Object.keys(T.KLACHT).map((x) => '<li><a href="/klacht/' + T.KLACHT[x].slug + '"><b>' + esc(T.KLACHT[x].h1) + '</b><span>' + esc(B.kap(T.KLACHT[x].intro, 130)) + '</span></a></li>').join('') + '</ul>\n';
  h += B.h2('Brandt er een lampje?') + B.linklijst([['/lampje/motorlampje', '', 'Motorlampje brandt'], ['/lampje/', '', 'Alle dashboardlampjes'], ['/foutcode/', '', 'Foutcode opzoeken'], ['/gids/noodloop', '', 'Auto in noodloop']]);
  return h + B.cta('Zoek de oorzaak met je eigen metingen') + B.eind(s);
}

// ── /gids/ ──────────────────────────────────────────────────────────
/* Escapet alles; alleen [[url|tekst]] wordt een link. */
function metLinks(t) { return esc(t).replace(/\[\[(\/[^|\]]*)\|([^\]]+)\]\]/g, '<a href="$1">$2</a>'); }
/* Titel van elke pagina van de site die onder "Lees ook" kan staan. */
function naamVan(url, codes, kop) {
  const vast = { '/foutcode/': 'Alle foutcodes', '/kosten/': 'Alle reparatiekosten', '/lampje/': 'Alle dashboardlampjes', '/consument.html': 'PidLane voor particulieren' };
  if (vast[url]) return vast[url];
  const m = /^\/(foutcode|kosten|lampje|klacht|gids)\/(.+)$/.exec(url) || [];
  const zoek = (o) => Object.values(o).find((x) => x.slug === m[2]);
  if (m[1] === 'foutcode' && codes[m[2]]) return m[2] + ': ' + kop(m[2]);
  if (m[1] === 'kosten' && T.KOSTEN[m[2]]) return 'Kosten ' + T.KOSTEN[m[2]].naam;
  if (m[1] === 'lampje' && zoek(T.LAMPJE)) return zoek(T.LAMPJE).h1;
  if (m[1] === 'klacht' && zoek(T.KLACHT)) return zoek(T.KLACHT).h1;
  if (m[1] === 'gids' && T.GIDS[m[2]]) return T.GIDS[m[2]].kort;
  throw new Error('onbekende pagina onder "Lees ook": ' + url);
}
function gidsPagina(slug, codes, kop, s) {
  const t = T.GIDS[slug], url = SITE + '/gids/' + slug, vragen = t.vragen.map((v) => ({ q: v[0], a: v[1] }));
  let h = B.begin({ titel: B.titelMet(t.titel), beschrijving: B.kap(t.oms, 158), url, vragen, pad: [['/', 'PidLane'], ['/gids/', 'Gidsen'], ['/gids/' + slug, t.kort]] }, s);
  h += '    <p class="kick"><b>Gids</b> ' + esc(t.kort) + '</p>\n    <h1 class="d2 fc-h1">' + esc(t.h1) + '</h1>\n    <p class="lead">' + esc(t.lead) + '</p>\n';
  t.blok.forEach((b) => {
    if (b[0] === 'h') h += B.h2(b[1]);
    else if (b[0] === 'p') h += '    <p class="fc-tekst">' + metLinks(b[1]) + '</p>\n';
    else h += '    <' + b[0] + ' class="' + (b[0] === 'ol' ? 'fc-stappen' : 'fc-punt') + '">' + b[1].map((x) => '<li>' + metLinks(x) + '</li>').join('') + '</' + b[0] + '>\n';
  });
  h += B.vraagblok(vragen) + B.cta() + B.h2('Lees ook') + B.linklijst(t.ook.map((u) => [u, '', naamVan(u, codes, kop)]));
  if (t.bronnen.length) h += '    <p class="fc-fijn">Bronnen: ' + t.bronnen.map((b) => '<a href="' + esc(b[0]) + '"' + (/^http/.test(b[0]) ? ' rel="noopener" target="_blank"' : '') + '>' + esc(b[1]) + '</a>').join(' · ') + '</p>\n';
  return h + B.eind(s);
}
function gidsIndex(s) {
  let h = B.begin({ titel: 'Gidsen: auto uitlezen, foutcodes wissen en APK | PidLane', beschrijving: 'Praktische gidsen over je auto zelf uitlezen, foutcodes wissen, de APK met een brandend lampje, noodloop en een tweedehands auto controleren.', url: SITE + '/gids/', pad: [['/', 'PidLane'], ['/gids/', 'Gidsen']] }, s);
  h += '    <p class="kick"><b>Gidsen</b> in gewone taal</p>\n    <h1 class="d2 fc-h1">Zelf aan de slag <i>met je auto</i></h1>\n    <p class="lead">Korte gidsen over uitlezen, wissen, keuren en kopen.</p>\n';
  h += '    <ul class="fc-kaart">' + Object.keys(T.GIDS).map((x) => '<li><a href="/gids/' + x + '"><b>' + esc(T.GIDS[x].kort) + '</b><span>' + esc(T.GIDS[x].oms) + '</span></a></li>').join('') + '</ul>\n';
  h += B.h2('Of zoek gericht') + B.linklijst([['/foutcode/', '', 'Foutcode opzoeken'], ['/lampje/', '', 'Dashboardlampjes'], ['/klacht/', '', 'Klachten'], ['/kosten/', '', 'Reparatiekosten']]);
  return h + B.cta() + B.eind(s);
}

/* Alle pagina's als { pad: inhoud }. kop(code) = de betekenis in gewone taal. */
function bouw(G, codes, kop, s) {
  const uit = {};
  uit['lampje/index.html'] = lampjeIndex(G, s);
  Object.keys(T.LAMPJE).forEach((id) => { uit['lampje/' + T.LAMPJE[id].slug + '.html'] = lampjePagina(id, G, codes, kop, s); });
  uit['kosten/index.html'] = kostenIndex(G, s);
  Object.keys(T.KOSTEN).forEach((x) => { uit['kosten/' + x + '.html'] = kostenPag(x, G, codes, kop, s); });
  uit['klacht/index.html'] = klachtIndex(G, s);
  Object.keys(T.KLACHT).forEach((id) => { uit['klacht/' + T.KLACHT[id].slug + '.html'] = klachtPagina(id, G, codes, kop, s); });
  uit['gids/index.html'] = gidsIndex(s);
  Object.keys(T.GIDS).forEach((x) => { uit['gids/' + x + '.html'] = gidsPagina(x, codes, kop, s); });
  return uit;
}
module.exports = { uittreksel, bouw, kostenPagina, metLinks, kostenVoet, MAPPEN: ['lampje', 'kosten', 'klacht', 'gids'] };
