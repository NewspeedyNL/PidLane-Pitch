// tools/handleiding.js — maakt pidlane-help.html uit de handleiding van de app
//
// Bron: ../PidLane/public/pidlane-help-inhoud.js (PL_HULP). Zo zegt de website
// nooit iets anders dan de app. Bewerk pidlane-help.html niet met de hand.
//   node tools/handleiding.js            schrijft pidlane-help.html
//   node tools/handleiding.js --check    exit 1 als de pagina niet meer klopt
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const B = require('./blad.js');
const HIER = path.join(__dirname, '..');
const BRON = path.join(HIER, '..', 'PidLane', 'public', 'pidlane-help-inhoud.js');
const UIT = path.join(HIER, 'pidlane-help.html');
const { esc } = B;

function hulp() {
  const c = { window: {} }; vm.createContext(c);
  vm.runInContext(fs.readFileSync(BRON, 'utf8') + ';this.H = PL_HULP', c);
  return c.H;
}
const kaal = s => String(s).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
// Knoppen die iets in de app openen bestaan op de site niet; sprongen wel.
const opSite = s => s.replace(/<p>\s*<button[^>]*data-hulp-doe[\s\S]*?<\/button>\s*<\/p>/g, '').replace(/<button[^>]*data-hulp-doe[\s\S]*?<\/button>/g, '')
  .replace(/<a data-hulp="([^"]+)">/g, '<a href="#$1">');

function pagina(H, s) {
  const naam = {}; H.onderwerpen.forEach(o => { naam[o.id] = o.titel; });
  const onderwerp = o => '      <details id="' + o.id + '"><summary><span>' + esc(o.titel) + '<small>' + esc(o.kort) + '</small></span></summary>\n        <div class="hb">' +
    (o.stappen ? '<ol class="hb-st">' + o.stappen.map(x => '<li><b>' + x.t + '</b>' + (x.u ? '<span>' + x.u + '</span>' : '') + '</li>').join('') + '</ol>' : '') +
    (o.let ? '<p class="hb-let"><b>Let op.</b> ' + o.let + '</p>' : '') + opSite(o.tekst) +
    (o.tip ? '<p class="hb-tip"><b>Tip.</b> ' + o.tip + '</p>' : '') +
    (o.zie && o.zie.length ? '<p class="hb-zie">Lees ook ' + o.zie.filter(z => naam[z]).map(z => '<a href="#' + z + '">' + esc(naam[z]) + '</a>').join(', ') + '</p>' : '') + '</div></details>\n';
  const html = B.begin({
    titel: 'PidLane – Handleiding & hulp', url: B.SITE + '/pidlane-help.html',
    beschrijving: 'Handleiding van PidLane: adapter koppelen, auto uitlezen, de oorzaak zoeken, rapporten en meekijken op afstand.',
    pad: [['/', 'Home'], ['/pidlane-help.html', 'Handleiding']],
    vragen: H.faq.map(v => ({ q: kaal(v.v), a: kaal(v.a) })),
  }, s) +
    '    <h1 class="d2">Handleiding. <i>Zo haal je alles uit PidLane.</i></h1>\n' +
    '    <p class="lead" style="margin-top:20px">Dezelfde uitleg als in de app. Zoek op een woord, of klap een onderwerp open.</p>\n' +
    '    <input class="hb-zoek" id="hbq" type="search" placeholder="Zoek, bijvoorbeeld bluetooth" aria-label="Zoek in de handleiding" autocomplete="off">\n' +
    '    <p class="hb-niets" id="hbn" hidden>Niets gevonden. Probeer een ander woord, of <a href="#vraag">stel je vraag</a>.</p>\n' +
    H.groepen.map(g => '    <section class="hb-g" id="groep-' + g.id + '">\n      <h2 class="fc-h2">' + esc(g.titel) + '</h2>\n' + H.onderwerpen.filter(o => o.groep === g.id).map(onderwerp).join('') + '    </section>\n').join('') +
    '    <section class="hb-g" id="faq">\n      <h2 class="fc-h2">Veelgestelde vragen</h2>\n' +
    H.faq.map(v => '      <details><summary><span>' + v.v + '</span></summary><div class="hb"><p>' + v.a + '</p>' + (naam[v.zie] ? '<p class="hb-zie"><a href="#' + v.zie + '">Meer over ' + esc(naam[v.zie]) + '</a></p>' : '') + '</div></details>\n').join('') + '    </section>\n' +
    FORM + '    <p class="sub-fine">Gecontroleerd tegen PidLane ' + esc(H.gecontroleerd.app) + ' op ' + esc(H.gecontroleerd.datum.split('-').reverse().join('-')) + '.</p>\n';
  return html + B.eind(s).replace('</body>', SCRIPT + '</body>');
}

const FORM = `    <section class="hb-g" id="vraag">
      <h2 class="fc-h2">Kom je er niet uit?</h2>
      <p>Schrijf ons. Je mailapp opent met je bericht klaar om te versturen.</p>
      <form class="hb-form" id="hbf" novalidate>
        <label>Naam<input name="naam" autocomplete="name" required></label>
        <label>Onderwerp<select name="onderwerp"><option>Verbinden of adapter</option><option>Foutcodes of metingen</option><option>Account, tokens of betaling</option><option>Bedrijfsaccount</option><option>Meekijken op afstand</option><option>Fout melden</option><option>Idee of verbetering</option><option>Privacy en gegevens</option><option>Anders</option></select></label>
        <label>Adapter, als je die weet<input name="adapter" placeholder="OBDLink MX+, Vgate iCar Pro…"></label>
        <label class="heel">Bericht<textarea name="bericht" rows="6" required placeholder="Wat wilde je doen, wat gebeurde er, en wat verwachtte je?"></textarea></label>
        <button class="btn btn-p" type="submit">Open in mijn mailapp</button>
        <p class="hb-stand" role="status"></p>
      </form>
      <p>Liever direct? <a href="mailto:support@pidlane.nl">support@pidlane.nl</a></p>
    </section>
`;
const SCRIPT = `<script>
(function () {
  var q = document.getElementById('hbq'), n = document.getElementById('hbn'), d = [].slice.call(document.querySelectorAll('.hb-g details')), g = [].slice.call(document.querySelectorAll('.hb-g'));
  q.addEventListener('input', function () {
    var v = q.value.trim().toLowerCase(), raak = 0;
    d.forEach(function (x) { var ok = !v || x.textContent.toLowerCase().indexOf(v) >= 0; x.hidden = !ok; if (ok) raak++; });
    g.forEach(function (x) { var a = x.querySelectorAll('details'); x.hidden = a.length > 0 && !x.querySelector('details:not([hidden])'); });
    n.hidden = raak > 0;
  });
  // Een sprong naar een onderwerp klapt het ook open.
  function open() { var x = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (x && x.tagName === 'DETAILS') { q.value = ''; q.dispatchEvent(new Event('input')); x.open = true; x.scrollIntoView(); } }
  addEventListener('hashchange', open); open();
  var f = document.getElementById('hbf'), s = f.querySelector('.hb-stand');
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var naam = f.elements.naam.value.trim(), b = f.elements.bericht.value.trim();
    if (!naam || b.length < 10) { s.textContent = 'Vul je naam in en beschrijf je vraag in minstens 10 tekens.'; return; }
    var r = [b, '', 'Naam: ' + naam]; if (f.elements.adapter.value.trim()) r.push('Adapter: ' + f.elements.adapter.value.trim());
    location.href = 'mailto:support@pidlane.nl?subject=' + encodeURIComponent('PidLane hulp: ' + f.elements.onderwerp.value) + '&body=' + encodeURIComponent(r.join('\\n'));
    s.textContent = 'Je mailapp opent met je bericht. Verstuur de mail om af te ronden.';
  });
})();
</script>
`;

if (require.main === module) {
  const html = pagina(hulp(), B.sjabloon(fs.readFileSync(path.join(HIER, 'consument.html'), 'utf8')));
  if (process.argv.includes('--check')) {
    const goed = fs.readFileSync(UIT, 'utf8') === html;
    console.log(goed ? 'handleiding klopt met de app' : 'handleiding loopt achter: draai node tools/handleiding.js');
    process.exit(goed ? 0 : 1);
  }
  fs.writeFileSync(UIT, html); console.log('pidlane-help.html ' + Math.round(html.length / 1024) + ' KB');
}
module.exports = { pagina, opSite };
