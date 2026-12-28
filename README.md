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


## Uiterlijk en beelden

De site volgt het uiterlijk van de app (`pl.css`, sinds app 3.7). Niets komt uit
een ontwerpprogramma; na een wijziging in de app maak je de beelden opnieuw:

```
node tools/opname.js schermen meters film   # app-schermen en de film in de kop
node tools/og.js                            # het deelplaatje og-image.png
node tools/handleiding.js                   # pidlane-help.html, uit de handleiding van de app
python3 tools/weg.py licht                  # de nachtweg (ook: donker)
```

De Hyperlane-beelden (`img/hl/`) komen uit `PidLane/marketing/hyperlane/`.
`pidlane-help.html` bewerk je niet met de hand.
