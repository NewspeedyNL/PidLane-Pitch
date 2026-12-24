# PidLane-Pitch
Pitch site 4 PidLane

## Zoekpagina's

Pagina's voor mensen die via Google komen, gegenereerd en meegecommit (GitHub
Pages heeft geen buildstap):

| map | wat | bron |
|---|---|---|
| `/foutcode/` | een pagina per OBD2-code | app: `pidlane-data.js`, `pidlane-kosten.js` |
| `/lampje/` | dashboardlampjes | app: `pidlane-lampjes.js` |
| `/kosten/` | reparatiekosten per onderdeel | app: `pidlane-kosten.js` |
| `/klacht/` | van symptoom naar oorzaak | app: `pidlane-onderzoek.js` |
| `/gids/` | APK, wissen, uitlezen, kopen, noodloop | `tools/teksten.js` |

Feiten en bedragen komen uit de app. Symptomen, valkuilen, titels en gidsen
staan in `tools/teksten.js`; daar staan ook de correcties waar het plan van de
app niet bij een code past.

```
node tools/foutcodes.js                     # bron: ../PidLane/public/ of app.pidlane.nl
node tools/foutcodes.js --bron <map|url>    # een andere bron
node tools/foutcodes.js --snapshot          # na een wijziging aan teksten of opmaak
node tools/test-foutcodes.js                # draait ook in CI (.github/workflows/tests.yml)
```

Commit daarna de vijf mappen, `tools/bron-gids.json` en `sitemap.xml`. Niet met
de hand in een gegenereerde pagina werken: de test wordt dan rood. Ook een
wijziging in de kop of voet van `consument.html` vraagt om `--snapshot`.
