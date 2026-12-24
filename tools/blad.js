/* tools/blad.js — wat alle gegenereerde pagina's delen: kop, voet, kruimelpad,
   gestructureerde gegevens en de kleine blokken. Puur: geen bestanden. */
'use strict';
const SITE = 'https://pidlane.nl';
const PLAY = 'https://play.google.com/store/apps/details?id=nl.pidlane.app';
const APP = 'https://app.pidlane.nl';

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function eur(n) { return '€' + Number(n).toLocaleString('nl-NL'); }
function bereik(b) { return eur(b[0]) + ' – ' + eur(b[1]); }
/* "uitlaatlek" → "Uitlaatlek" */
function hoofdletter(s) { return s ? s[0].toUpperCase() + s.slice(1) : s; }
/* Alleen "| PidLane" erachter als Google de titel dan nog heel toont. */
function titelMet(t) { return t.length <= 52 ? t + ' | PidLane' : t; }
/* Een beschrijving die Google niet midden in een woord afkapt. */
function kap(s, n) { s = s.replace(/\s+/g, ' ').trim(); if (s.length <= n) return s; return s.slice(0, s.lastIndexOf(' ', n - 1)).replace(/[ ,;:.]+$/, '') + '…'; }

/* Kop en voet van de site, uit consument.html: één bron voor het menu. */
function sjabloon(html) {
  const kop = html.slice(html.indexOf('<header class="nav"'), html.indexOf('</header>') + 9);
  const voet = html.slice(html.indexOf('<footer>'), html.indexOf('</footer>') + 9);
  const balk = html.slice(html.indexOf('<div class="mbar"'), html.indexOf('</div>', html.indexOf('<div class="mbar"')) + 6);
  const icoon = (/<link rel="icon"[^\n]*>/.exec(html) || [''])[0];
  if (kop.length < 50 || voet.length < 50 || balk.length < 20 || !icoon) throw new Error('kop, voet, mbar of icoon niet gevonden in consument.html');
  // Relatieve links ("consument.html") werken niet vanuit een submap.
  const absoluut = (s) => s.replace(/href="(?!https?:|mailto:|\/|#)([^"]+)"/g, 'href="/$1"');
  return { kop: absoluut(kop).replace(/ aria-current="page"/g, ''), voet: absoluut(voet), balk: absoluut(balk), icoon };
}

/* o: { titel, beschrijving, url, pad: [[url, naam]..], vragen: [{q,a}] } */
function gegevens(o) {
  const g = [];
  if (o.pad) g.push({ '@type': 'BreadcrumbList', itemListElement: o.pad.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p[1], item: SITE + p[0] })) });
  if (o.vragen && o.vragen.length) g.push({ '@type': 'FAQPage', mainEntity: o.vragen.map((v) => ({ '@type': 'Question', name: v.q, acceptedAnswer: { '@type': 'Answer', text: v.a } })) });
  return g.length ? { '@context': 'https://schema.org', '@graph': g } : null;
}
function begin(o, s) {
  const ld = gegevens(o);
  return '<!DOCTYPE html>\n<html lang="nl">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0">\n' +
    '<title>' + esc(o.titel) + '</title>\n<meta name="description" content="' + esc(o.beschrijving) + '">\n' +
    '<meta name="theme-color" content="#07080a">\n<meta property="og:type" content="article">\n<meta property="og:locale" content="nl_NL">\n' +
    '<meta property="og:url" content="' + esc(o.url) + '">\n<meta property="og:site_name" content="PidLane">\n' +
    '<meta property="og:title" content="' + esc(o.titel) + '">\n<meta property="og:description" content="' + esc(o.beschrijving) + '">\n' +
    '<meta property="og:image" content="' + SITE + '/og-image.png">\n<meta name="twitter:card" content="summary_large_image">\n<link rel="canonical" href="' + esc(o.url) + '">\n' + s.icoon + '\n' +
    '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
    '<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,300..800&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap" rel="stylesheet">\n' +
    '<link rel="stylesheet" href="/pl.css">\n' + (ld ? '<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, '\\u003c') + '</script>\n' : '') +
    '</head>\n<body>\n<a class="sr" href="#main">Naar de inhoud</a>\n' + s.kop + '\n\n<main id="main">\n<section class="sub fc">\n  <div class="wrap fc-in">\n' +
    '    <nav class="fc-pad" aria-label="Kruimelpad">' + o.pad.map((p, i) => i < o.pad.length - 1 ? '<a href="' + p[0] + '">' + esc(p[1]) + '</a> / ' : '<span>' + esc(p[1]) + '</span>').join('') + '</nav>\n';
}
function eind(s) { return '  </div>\n</section>\n</main>\n\n' + s.voet + '\n\n' + s.balk + '\n\n<script src="/pl.js"></script>\n</body>\n</html>\n'; }

function h2(t) { return '    <h2 class="fc-h2">' + esc(t) + '</h2>\n'; }
function lijst(xs) { return '    <ul class="fc-punt">' + xs.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>\n'; }
function stappen(xs) { return '    <ol class="fc-stappen">' + xs.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ol>\n'; }
/* rijen: [dt, dd, kleine tekst?] */
function feiten(rijen) { return '    <dl class="fc-feit">' + rijen.map((r) => '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + (r[2] ? '<small>' + esc(r[2]) + '</small>' : '') + '</dd></div>').join('') + '</dl>\n'; }
/* links: [url, vet, tekst] */
function linklijst(xs) { return '    <ul class="fc-lijst">' + xs.map((x) => '<li><a href="' + esc(x[0]) + '">' + (x[1] ? '<b>' + esc(x[1]) + '</b> ' : '') + esc(x[2]) + '</a></li>').join('') + '</ul>\n'; }
function vraagblok(vs) { return h2('Veelgestelde vragen') + '    <div class="fc-vraag">' + vs.map((v) => '<h3>' + esc(v.q) + '</h3><p>' + esc(v.a) + '</p>').join('') + '</div>\n'; }

function cta(kop) {
  return '    <aside class="fc-cta">' +
    '<p class="kick"><b>Zelf uitlezen</b> met je telefoon</p>' +
    '<h2 class="fc-h2">' + esc(kop || 'Welke code staat er in jóuw auto?') + '</h2>' +
    '<p>Met een OBD2-adapter en PidLane lees je de foutcodes van je eigen auto uit, met uitleg in gewone taal, wat je zelf kunt controleren en wanneer je naar de garage moet. Nog geen adapter? <a href="/gids/auto-zelf-uitlezen">Dit heb je nodig</a>.</p>' +
    '<div class="cta"><a class="btn btn-p" href="' + PLAY + '" target="_blank" rel="noopener">Download in Google Play <span class="ar">→</span></a>' +
    '<a class="btn btn-l" href="' + APP + '">Open de web-app</a></div></aside>\n';
}
module.exports = { SITE, PLAY, APP, esc, eur, bereik, hoofdletter, titelMet, kap, sjabloon, begin, eind, h2, lijst, stappen, feiten, linklijst, vraagblok, cta };
