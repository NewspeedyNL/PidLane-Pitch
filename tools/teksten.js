/* ══════════════════════════════════════════════════════════════════
   tools/teksten.js — de met de hand geschreven teksten van de zoekpagina's
   ──────────────────────────────────────────────────────────────────
   Feiten die de app al kent (betekenis van een code, bedragen, wat een lampje
   betekent) staan NIET hier maar komen uit de app. Hier staat wat de app niet
   heeft: symptomen, valkuilen, zoektitels en de gidsen. Gebruikt door
   tools/foutcodes.js en tools/gids.js. Geen bedragen in dit bestand.
   ══════════════════════════════════════════════════════════════════ */
'use strict';

/* Waar het plan of onderdeel van de app niet bij de code past. plan: 'als:<code>'
   neemt het plan van een andere code over; null = geen plan. */
const CORRECTIE = {
  P0500: { plan: null }, // de app geeft hier het plan voor stationair toerental (gasklephuis)
  P2002: { plan: 'als:P2463', onderdeel: 'roetfilter' },          // roetfilter, app geeft het plan van de inlaatkleppen
  P0565: { plan: null, onderdeel: null }, P0566: { plan: null, onderdeel: null },   // cruisecontrol, app geeft het accuplan
  P0567: { plan: null, onderdeel: null }, P0568: { plan: null, onderdeel: null },
  P0105: { plan: null, onderdeel: 'sensor' }, P0106: { plan: null, onderdeel: 'sensor' }, P0107: { plan: null, onderdeel: 'sensor' },
  P0108: { plan: null, onderdeel: 'sensor' }, P0109: { plan: null, onderdeel: 'sensor' },   // MAP is geen luchtmassameter
  P0176: { plan: null, onderdeel: 'sensor' }, P0177: { plan: null, onderdeel: 'sensor' }, P0178: { plan: null, onderdeel: 'sensor' },
  P0172: { onderdeel: null }, P0175: { onderdeel: null }, P2188: { onderdeel: null },       // te rijk is geen vacuümlek
  P0704: { plan: null, onderdeel: null },                          // koppelingsschakelaar, geen automaat
  P0655: { desc: 'Controlelampje motor te heet, storing in het circuit' }
};
/* Bij deze codes kan doorrijden de motor kosten. */
const STOP = {
  P0217: 'De motor is te heet. Zet hem uit zodra het veilig kan, laat hem minstens een half uur afkoelen en open het expansievat niet zolang hij heet is.',
  P0524: 'De oliedruk is te laag. Zet de motor uit zodra het veilig kan en controleer het oliepeil. Is het peil goed, laat de auto dan wegslepen.'
};

/* Symptomen per onderdeel: wat je merkt. */
const SYMPTOMEN = {
  ontsteking: ['Motor schokt of loopt op één cilinder minder', 'Motorlampje knippert, vooral bij optrekken', 'Slecht starten bij vochtig weer', 'Hoger verbruik en een benzinelucht uit de uitlaat'],
  injector: ['Onrustig stationair draaien', 'Schokken of inhouden bij gas geven', 'Brandstoflucht of een stijgend oliepeil', 'Bij een diesel: zwarte of witte rook en een tikkend geluid'],
  vacuumlek: ['Stationair toerental schommelt of is te hoog', 'Sissend geluid onder de motorkap', 'Motor houdt in bij wegrijden, op snelheid loopt hij beter', 'Klachten zijn erger met een koude motor'],
  maf: ['Minder vermogen en traag reageren op het gas', 'Hoger verbruik', 'Onrustig stationair of afslaan', 'Zwarte rook bij een diesel'],
  lambdavoor: ['Motorlampje brandt continu, de auto rijdt vaak gewoon', 'Hoger brandstofverbruik', 'Soms onrustig stationair', 'Slechte waarden bij de uitlaatgastest'],
  lambdaverwarming: ['Motorlampje gaat kort na de koude start aan', 'Iets hoger verbruik op korte ritten', 'Verder merk je meestal niets'],
  lambdaachter: ['Alleen het motorlampje: je merkt er rijdend meestal niets van', 'Soms een onterechte melding over de katalysator (P0420 of P0430)'],
  kat: ['Motorlampje brandt, de auto rijdt vaak nog normaal', 'Rotte-eierenlucht uit de uitlaat', 'Gebrek aan vermogen als de katalysator verstopt zit', 'Gerammel onder de auto als het binnenwerk los is'],
  egr: ['Inhouden of schokken bij lage toeren', 'Onrustig stationair of afslaan', 'Noodloop, vooral bij diesels', 'Zwarte rook bij optrekken'],
  thermostaat: ['Temperatuurmeter komt niet in het midden of zakt op de snelweg', 'De kachel wordt niet goed warm', 'Hoger verbruik, vooral in de winter', 'Hangt hij dicht: de motor wordt juist te heet'],
  koelventilator: ['Temperatuur loopt op in de file en zakt bij rijden', 'Ventilator slaat nooit aan, of blijft juist draaien', 'Airco koelt slecht bij stilstand'],
  oliedruk: ['Rood oliekannetje brandt of knippert', 'Lampje gaat pas aan met een warme motor stationair', 'Bij echt te lage druk: tikken of ratelen uit de motor'],
  dynamo: ['Rood accusymbool brandt', 'Koplampen worden zwakker bij stationair draaien', 'Accu steeds leeg, ook na opladen', 'Piepende aandrijfriem'],
  accu: ['Startmotor draait traag of klikt alleen', 'Storingsmeldingen die na het starten verdwijnen', 'Start/stop werkt niet meer', 'Problemen vooral na een koude nacht of een paar dagen stilstand'],
  krukas_nok: ['Motor slaat onverwacht af', 'Start niet of pas na lang starten', 'Klachten vooral met een warme motor', 'Toerenteller valt weg tijdens het starten'],
  klopsensor: ['Minder vermogen: de motor neemt de ontsteking terug', 'Pingelend geluid bij optrekken', 'Iets hoger verbruik'],
  brandstofdruk: ['Inhouden of afslaan bij flink gas geven', 'Lang starten, vooral met een warme motor', 'Zoemend of jankend geluid bij de tank', 'Noodloop bij diesels en benzinemotoren met directe inspuiting'],
  turbo: ['Duidelijk minder trekkracht, soms noodloop', 'Fluitend of sissend geluid bij gas geven', 'Blauwe of zwarte rook', 'Olie in de laadluchtslangen'],
  roetfilter: ['Roetfilterlampje brandt, daarna noodloop', 'De koelventilator draait na het parkeren nog even door', 'Hoger verbruik en vaker regenereren', 'Oliepeil stijgt door mislukte regeneraties'],
  adblue: ['Melding dat de motor over een aantal kilometers niet meer start', 'AdBlue-lampje gaat niet uit na het bijvullen', 'Witte kristallen rond de vuldop of de injector'],
  noxsensor: ['Motorlampje samen met een AdBlue- of emissiemelding', 'Aftellen tot de motor niet meer start', 'Vaker regenereren of hoger verbruik'],
  gloeibougie: ['Slecht starten in de kou', 'Witte rook en ruw lopen vlak na de start', 'Voorgloeilampje knippert of blijft branden'],
  gasklep: ['Noodloop met weinig vermogen', 'Toerental blijft hangen of schommelt', 'Vertraagde reactie op het gaspedaal', 'Afslaan bij uitrollen'],
  distributie: ['Ratelen in de eerste seconden na een koude start', 'Motorlampje met een code over de krukas- en nokkenasstand', 'Minder vermogen en onrustig lopen'],
  vvt: ['Onrustig stationair', 'Minder trekkracht bij lage of juist hoge toeren', 'Ratel bij de koude start', 'Klachten kort na, of juist lang na, een oliebeurt'],
  swirl: ['Minder trekkracht bij lage toeren', 'Onrustig stationair', 'Noodloop bij sommige diesels'],
  secundairelucht: ['Motorlampje gaat aan na een koude start', 'Loeiend geluid van de luchtpomp vlak na het starten', 'Rijdend merk je er niets van'],
  evap: ['Motorlampje brandt, de auto rijdt normaal', 'Benzinelucht rond de auto', 'Moeilijk starten vlak na het tanken'],
  automaat: ['Schokken of slippen bij het schakelen', 'De bak blijft in één versnelling hangen (noodloop)', 'Toerental loopt op zonder dat je sneller gaat', 'Vertraging bij het inschakelen van D of R'],
  communicatie: ['Meerdere storingslampjes tegelijk', 'Meters of functies vallen kort uit', 'Klachten die komen en gaan, soms bij vocht of kou'],
  ecu: ['Codes die na wissen meteen terugkomen', 'Meerdere storingen zonder samenhang', 'De auto start niet of gaat in noodloop'],
  sensor: ['Motorlampje brandt, vaak zonder duidelijke klacht', 'Slechter starten of een hoger verbruik', 'Soms noodloop: de motor rekent dan met een vervangwaarde']
};

/* Extra uitleg bij veelvoorkomende codes. kop = in gewone taal, voor titel en h1;
   zonder kop blijft de titel zoals hij was. */
const VERDIEPING = {
  P0010: { uitleg: 'De motor kan de inlaatnokkenas verdraaien met een elektrisch bediende olieklep. P0010 gaat over de stroomkring van die klep: hij krijgt geen goede aansturing. Bij P0011 beweegt de nokkenas zelf verkeerd.', valkuil: 'Begin bij de stekker van de klep, want daar loopt geregeld olie in. Meet daarna de klep door. Een nieuwe distributieketting is bij alleen deze code zelden de eerste stap.' },
  P0088: { uitleg: 'De druk in de brandstofrail is hoger dan de motorcomputer vraagt. De drukregelaar laat dan te weinig brandstof terugstromen, of de druksensor meet verkeerd.', valkuil: 'Laat de druk echt meten voordat er een pomp in gaat. Werk hier niet zelf aan de leidingen: bij diesels en direct ingespoten benzinemotoren staat er gevaarlijk hoge druk op.' },
  P0134: { uitleg: 'De voorste lambdasonde geeft geen wisselend signaal. De sonde blijft koud, er zit een draadbreuk, of hij is versleten. De motor regelt het mengsel dan op een vaste waarde.', valkuil: 'Staat P0135 er ook bij, zoek dan eerst bij de verwarming van de sonde: een koude sonde geeft geen signaal. Zekering en stekker zijn sneller nagekeken dan de sonde vervangen.' },
  P0136: { uitleg: 'Het gaat om de sonde ná de katalysator op bank 1. De motorcomputer vindt zijn signaal onbetrouwbaar. Deze sonde bewaakt vooral de katalysator, dus je merkt er rijdend meestal weinig van.', valkuil: 'Kijk eerst naar de kabel onder de auto: die hangt laag en lijdt onder pekel, steenslag en een hete uitlaat. Let er ook op dat je de goede sonde vervangt: sensor 2 is de achterste.' },
  P0140: { uitleg: 'De achterste lambdasonde geeft geen signaal meer. Dat komt door een breuk in de kabel, een losse stekker of een versleten sonde.', valkuil: 'Staat P0141 er ook bij, dan werkt de verwarming van dezelfde sonde niet. Zoek dan eerst bij de zekering en de voeding.' },
  P0183: { uitleg: 'De motorcomputer ziet bij de brandstoftemperatuursensor een te hoge spanning. Dat betekent meestal een onderbroken draad of een losse stekker, niet dat de brandstof te heet is.', valkuil: 'Is er net een brandstoffilter vervangen of aan de brandstofleiding gewerkt? Controleer dan eerst of de stekker weer goed vastzit.' },
  P0201: { uitleg: 'De motorcomputer kan de injector van cilinder 1 niet goed aansturen. Het gaat om de stroomkring: de injector zelf, de stekker of de draad ernaartoe.', valkuil: 'Komt er tegelijk P0301 (cilinder 1 slaat over), dan is de injector de logische oorzaak en hoef je niet eerst bougies te vervangen.' },
  P0270: { uitleg: 'De stroomkring van de injector van cilinder 4 geeft een te lage waarde. Vaak maakt een draad kortsluiting met massa of is de injector inwendig defect.', valkuil: 'Zoek op waar cilinder 4 zit: niet elk merk telt vanaf dezelfde kant. Na het vervangen van een injector moet zijn code bij veel diesels worden ingeleerd.' },
  P0411: { uitleg: 'Vlak na een koude start blaast een pompje extra lucht in de uitlaat, zodat de katalysator snel warm wordt. De auto meet dat er te weinig of te veel lucht doorkomt.', valkuil: 'Luister bij een koude start: hoor je de pomp geen minuut zoemen, begin dan bij zekering en relais. Zit er water in de pomp, dan is de terugslagklep vaak de echte oorzaak.' },
  P0450: { uitleg: 'De sensor die de druk in het benzinedampsysteem van de tank meet, geeft geen goed signaal. Het gaat dus om de sensor of zijn bedrading, en niet meteen om een lek.', valkuil: 'Een nieuwe tankdop lost deze code meestal niet op. Die hoort bij P0442 en P0455, de codes voor een lek.' },
  P0452: { uitleg: 'De druksensor van het benzinedampsysteem geeft een te lage spanning. Dat wijst op kortsluiting met massa, een probleem in de voeding of een defecte sensor.', valkuil: 'Vervang niet meteen de tankdop. Laat eerst de stekker en de voedingsspanning van de sensor meten; die zit vaak bij de tank en heeft last van vocht.' },
  P0453: { uitleg: 'De druksensor van het benzinedampsysteem geeft een te hoge spanning. Meestal is er een draad onderbroken, zit de stekker los of is de sensor defect.', valkuil: 'Is er net aan de tank of de brandstofpomp gewerkt? Kijk dan eerst of de stekker weer vastzit en of er geen slang geknikt is.' },
  P0471: { uitleg: 'De druksensor in de uitlaat geeft wel een signaal, maar de waarde past niet bij het toerental en de belasting. Bij diesels gebruikt de auto die druk onder meer voor turbo, EGR of roetfilter.', valkuil: 'Het leidinkje of slangetje naar de sensor raakt verstopt met roet of scheurt. Maak dat eerst schoon of vervang het, anders komt de code met een nieuwe sensor gewoon terug.' },
  P0500: { uitleg: 'De motorcomputer krijgt geen betrouwbare rijsnelheid. Op veel auto\'s komt die van de ABS-sensoren bij de wielen, op oudere auto\'s van een sensor op de versnellingsbak.', valkuil: 'Brandt het ABS-lampje ook? Lees dan eerst het ABS uit. Een kapotte wielsensor of vuile sensorring kan beide lampjes laten branden.' },
  P0560: { uitleg: 'De motorcomputer ziet een voedingsspanning die niet klopt. Dat kan de accu of dynamo zijn, maar ook een slechte massa of een aansluiting die net los is geweest.', valkuil: 'Is de accu pas leeg geweest of vervangen? Wis de code dan één keer en kijk of hij terugkomt. Zo niet, dan was dat de oorzaak.' },
  P0568: { uitleg: 'De cruisecontrol krijgt van de knop “instellen” geen goed signaal. De motor zelf heeft er geen last van; de cruisecontrol kan uitvallen.', valkuil: 'Bekijk eerst de hendel of de knoppen op het stuur. Werken de claxon of andere stuurknoppen ook niet, dan kan het contactspoel achter het stuur de oorzaak zijn. Daar zit de airbag bij: laat dat aan een garage over.' },
  P0715: { uitleg: 'De automaat meet hoe snel de ingaande as draait. Dat signaal ontbreekt of klopt niet, waardoor de bak hard schakelt of in één versnelling blijft staan.', valkuil: 'Laat eerst de stekker op de bak bekijken op olie en corrosie. Bij sommige bakken zit de sensor in de regelunit zelf, en dan is een losse sensor niet te vervangen.' },
  P0751: { uitleg: 'Schakelmagneet A stuurt de oliedruk voor het schakelen. De bak schakelt niet zoals gevraagd: de magneet klemt, de olie is vuil of er blijft een klep hangen.', valkuil: 'Laat het oliepeil en de kleur van de olie beoordelen voordat iemand de bak openmaakt. Bij verse, schone olie is de magneet of zijn bedrading waarschijnlijker.' },
  P2101: { uitleg: 'De motor die de gasklep beweegt, doet niet wat de motorcomputer vraagt. De auto beperkt dan meestal het vermogen: de noodloop.', valkuil: 'Een vervuilde gasklep kan klemmen, en reinigen helpt dan soms. Duw de klep niet met je vinger open terwijl het contact aanstaat. Na reinigen of vervangen moet de gasklep vaak opnieuw worden ingeleerd.' },
  P2135: { uitleg: 'In het gasklephuis zitten twee sensoren die elkaar controleren. Ze geven waarden die niet bij elkaar passen, en dan beperkt de auto voor de zekerheid het vermogen.', valkuil: 'Beweeg bij draaiende motor voorzichtig aan de stekker van het gasklephuis. Verandert het toerental of komt de code terug, dan zit het in de stekker of de kabel en niet in de klep.' },
  P0011: { kop: 'nokkenas staat te vroeg (inlaat, bank 1)', uitleg: 'De motor kan de inlaatnokkenas een paar graden verdraaien met oliedruk. Hij vroeg om een andere stand dan hij terugmeet: de nokkenas blijft te vroeg staan.', valkuil: 'Begin bij de olie. Een te laag peil, oude olie of de verkeerde viscositeit laat het magneetventiel hangen, en dat is veel goedkoper dan de versteller zelf.' },
  P0016: { kop: 'krukas en nokkenas lopen niet gelijk (bank 1)', uitleg: 'De krukas- en nokkenassensor geven signalen die niet meer bij elkaar passen. Dat kan een sensor zijn, maar ook een uitgerekte distributieketting of een versprongen riem.', valkuil: 'Ratelt de motor bij een koude start, rijd dan niet door. Springt de distributie over, dan raken kleppen en zuigers elkaar.' },
  P0087: { kop: 'brandstofdruk te laag', uitleg: 'De druk in de brandstofrail haalt de gevraagde waarde niet, meestal op het moment dat je flink gas geeft.', valkuil: 'Een verstopt brandstoffilter geeft precies dezelfde code als een versleten pomp. Vervang nooit een hogedrukpomp zonder dat het filter en de lagedrukkant zijn nagemeten.' },
  P0101: { kop: 'luchtmassameter meet een onlogische waarde', uitleg: 'De luchtmassameter geeft wel een signaal, maar de hoeveelheid lucht past niet bij het toerental en de gasklepstand.', valkuil: 'Meestal is de sensor niet kapot maar vuil, of zuigt de motor na de meter lucht aan via een gescheurde slang. Controleer ook of het luchtfilter goed zit.' },
  P0102: { kop: 'luchtmassameter geeft te weinig signaal', uitleg: 'Het signaal van de luchtmassameter ligt onder wat mogelijk is. Vaak zit de stekker los of is een draad onderbroken.', valkuil: 'Werd er net onderhoud gedaan? Een niet goed teruggezette stekker op het luchtfilterhuis is een bekende oorzaak.' },
  P0113: { kop: 'inlaatluchttemperatuur: signaal te hoog', uitleg: 'De motorcomputer ziet een spanning die bij een onmogelijk koude temperatuur hoort. Dat betekent bijna altijd een onderbroken draad of een losse stekker.', valkuil: 'Op veel auto\'s zit deze sensor ín de luchtmassameter. Kijk eerst of die stekker goed vastzit.' },
  P0118: { kop: 'koelvloeistofsensor: signaal te hoog', uitleg: 'De motor denkt dat het koelwater ijskoud is, ook als hij warm is. Daardoor spuit hij te veel brandstof in en draait de ventilator soms uit voorzorg continu.', valkuil: 'De temperatuurmeter op het dashboard is nu niet te vertrouwen. Let zelf op damp of een zoete lucht.' },
  P0128: { kop: 'motor komt niet op temperatuur (thermostaat)', uitleg: 'De koelvloeistof wordt niet snel genoeg warm. In de meeste gevallen blijft de thermostaat openstaan, zodat de radiateur altijd meekoelt.', valkuil: 'Controleer eerst het koelvloeistofpeil: te weinig vloeistof geeft dezelfde melding.' },
  P0130: { kop: 'voorste lambdasonde: storing in het circuit (bank 1)', uitleg: 'De motor krijgt geen bruikbaar signaal van de lambdasonde vóór de katalysator en regelt het mengsel op een vaste waarde.', valkuil: 'Laat de bedrading bij de uitlaat nakijken voordat je een sonde koopt: die draden smelten of breken door de hitte.' },
  P0133: { kop: 'voorste lambdasonde reageert te traag (bank 1)', uitleg: 'De sonde werkt nog, maar volgt het mengsel te langzaam. Dat hoort bij veroudering en vervuiling.', valkuil: 'Een uitlaatlek vóór de sonde of een vuile luchtmassameter kan hetzelfde beeld geven.' },
  P0135: { kop: 'verwarming van de voorste lambdasonde defect (bank 1)', uitleg: 'Een lambdasonde moet heet zijn om te meten. Het verwarmingselement in de sonde krijgt geen stroom of is doorgebrand.', valkuil: 'Kijk eerst naar de zekering. Is die goed, dan vervang je de hele sonde: het element zit erin.' },
  P0141: { kop: 'verwarming van de achterste lambdasonde defect (bank 1)', uitleg: 'Het gaat om de sonde ná de katalysator. Die regelt het mengsel niet, maar controleert de katalysator. Rijdend merk je er dus meestal niets van.', valkuil: 'Zolang deze sonde niet meet, kan de auto zijn katalysatortest niet afronden.' },
  P0171: { kop: 'mengsel te arm (bank 1)', uitleg: 'De motor krijgt meer lucht of minder brandstof dan hij verwacht en moet steeds extra inspuiten. Zit hij aan de grens van die correctie, dan komt deze code.', valkuil: 'Vervang niet meteen de lambdasonde: die meet het probleem alleen maar. Een gescheurde slang of een vuile luchtmassameter komt veel vaker voor. Is de correctie hoog bij stationair draaien en normaal bij 2.500 toeren, dan wijst dat op een luchtlek.' },
  P0172: { kop: 'mengsel te rijk (bank 1)', uitleg: 'Er komt te veel brandstof of te weinig lucht binnen, en de motor kan dat niet meer wegregelen.', valkuil: 'Ruikt de motorolie naar benzine, rijd dan niet door: een lekkende injector verdunt de olie en daarmee de smering.' },
  P0174: { kop: 'mengsel te arm (bank 2)', uitleg: 'Hetzelfde als P0171, maar aan de andere kant van een V- of boxermotor.', valkuil: 'Staan P0171 en P0174 er allebei, zoek dan iets wat beide kanten delen: de luchtmassameter, de brandstofdruk of een lek in het inlaatspruitstuk.' },
  P0299: { kop: 'turbodruk te laag', uitleg: 'De turbo haalt de gevraagde druk niet. De motor beperkt dan vaak zelf het vermogen om schade te voorkomen.', valkuil: 'Begin bij de laadluchtslangen, de klemmen en de vacuümslangetjes. Een gescheurde slang geeft precies deze code en kost een fractie van een turbo.' },
  P0300: { kop: 'motor slaat over, wisselende cilinders', uitleg: 'De motorcomputer ziet aan kleine schommelingen in het toerental dat cilinders niet goed ontsteken, en het is niet steeds dezelfde.', valkuil: 'Verspringt het overslaan van cilinder naar cilinder, dan is één bobine onwaarschijnlijk. Denk aan brandstofdruk, een luchtlek of oude bougies.' },
  P0301: { kop: 'cilinder 1 slaat over', uitleg: 'Cilinder 1 levert geen of te weinig vermogen. Meestal ligt dat aan de bougie of bobine, daarna aan de injector.', valkuil: 'Wissel de bobine van cilinder 1 met die van een andere cilinder en wis de code. Verhuist de storing mee, dan is het de bobine.' },
  P0302: { kop: 'cilinder 2 slaat over', uitleg: 'Cilinder 2 ontsteekt niet goed. De volgorde van zoeken is bougie, bobine, injector, compressie.', valkuil: 'Wissel de bobine van cilinder 2 met een andere. Komt de code terug als P0301 of P0303, dan weet je dat de bobine kapot is.' },
  P0303: { kop: 'cilinder 3 slaat over', uitleg: 'Cilinder 3 ontsteekt niet goed. De volgorde van zoeken is bougie, bobine, injector, compressie.', valkuil: 'Blijft de storing na het wisselen van bougie en bobine op cilinder 3 staan, laat dan de injector en de compressie meten.' },
  P0304: { kop: 'cilinder 4 slaat over', uitleg: 'Cilinder 4 ontsteekt niet goed. De volgorde van zoeken is bougie, bobine, injector, compressie.', valkuil: 'Kijk ook in de bougieput: olie of water daarin laat de vonk wegspringen, en dan helpt een nieuwe bobine maar kort.' },
  P0335: { kop: 'krukassensor geeft geen goed signaal', uitleg: 'De krukassensor vertelt de motor hoe snel hij draait en waar de zuigers staan. Zonder dat signaal kan de motor afslaan of niet starten.', valkuil: 'Slaat hij alleen warm af en start hij afgekoeld weer? Dat patroon past goed bij een sensor die door warmte uitvalt.' },
  P0340: { kop: 'nokkenassensor geeft geen goed signaal', uitleg: 'Met de nokkenassensor weet de motor welke cilinder aan de beurt is. Valt hij weg, dan start de motor traag of helemaal niet.', valkuil: 'Olie in de stekker komt geregeld voor. Schoonmaken en opnieuw testen is de eerste stap.' },
  P0401: { kop: 'EGR: te weinig uitlaatgas teruggevoerd', uitleg: 'De EGR-klep stuurt uitlaatgas terug naar de inlaat. De motor meet dat er te weinig doorkomt, meestal door roet in de klep of de kanalen.', valkuil: 'Reinigen helpt vaak. Kijk dan ook naar de oorzaak: vooral korte ritten vervuilen de klep snel opnieuw.' },
  P0420: { kop: 'katalysator werkt onvoldoende (bank 1)', uitleg: 'De auto vergelijkt de lambdasonde vóór en na de katalysator. Gaan die twee te veel op elkaar lijken, dan zet de katalysator te weinig om en komt P0420.', valkuil: 'Vervang niet meteen de katalysator. Een uitlaatlek of een verouderde achterste lambdasonde geeft dezelfde code. En slaat de motor over, los dat dan eerst op: anders gaat ook een nieuwe katalysator kapot.' },
  P0430: { kop: 'katalysator werkt onvoldoende (bank 2)', uitleg: 'Dezelfde melding als P0420, maar voor de katalysator aan de andere kant van een V- of boxermotor.', valkuil: 'Staan P0420 en P0430 er samen, dan is de kans groter dat iets anders de oorzaak is, zoals een verkeerd mengsel of overslaande cilinders.' },
  P0440: { kop: 'lek in het tankdampsysteem (EVAP)', uitleg: 'Benzinedamp uit de tank hoort opgevangen te worden en niet te ontsnappen. De auto test dat systeem zelf en vond een fout.', valkuil: 'Draai de tankdop goed vast tot hij klikt en rijd een paar dagen. Verdwijnt het lampje, dan was dat alles.' },
  P0442: { kop: 'klein lek in het tankdampsysteem (EVAP)', uitleg: 'De zelftest vond een klein lek in de leidingen, kleppen of tankdop van het benzinedampsysteem.', valkuil: 'Bekijk het rubber van de tankdop. Is dat gescheurd, dan is een nieuwe dop de goedkoopste oplossing.' },
  P0455: { kop: 'groot lek in het tankdampsysteem (EVAP)', uitleg: 'De auto kan geen druk of onderdruk opbouwen in het tanksysteem. Een vergeten of losse tankdop is de bekendste oorzaak.', valkuil: 'Komt de code vlak na een tankbeurt, controleer dan eerst de dop en wis de code daarna één keer.' },
  P0507: { kop: 'stationair toerental te hoog', uitleg: 'De motor draait stationair sneller dan de motorcomputer wil. Er komt dus lucht binnen die niet geregeld wordt, of de gasklep sluit niet ver genoeg.', valkuil: 'Is de accu of de gasklep net losgekoppeld geweest? Dan moet de gasklep vaak alleen opnieuw worden ingeleerd.' },
  P0562: { kop: 'boordspanning te laag', uitleg: 'De motorcomputer krijgt te weinig spanning. Dat komt door de accu, de dynamo of een slechte aansluiting.', valkuil: 'Meet voordat je iets vervangt: met draaiende motor hoort er ongeveer 13,5 tot 14,7 volt op de accu te staan. Bij auto\'s met slim laden kan dat tijdelijk lager zijn.' },
  P0700: { kop: 'storing in de automatische versnellingsbak', uitleg: 'P0700 is een verwijzing: de regelcomputer van de bak heeft zelf een storing opgeslagen en vraagt de motorcomputer het lampje aan te zetten.', valkuil: 'Met alleen P0700 weet je nog niets over de oorzaak. Laat ook de computer van de versnellingsbak uitlezen.' },
  P0741: { kop: 'koppelomvormer koppelt niet vast', uitleg: 'Op snelheid hoort de koppelomvormer van een automaat vast te koppelen. Dat gebeurt niet, dus blijft hij slippen en warm worden.', valkuil: 'Laat eerst de bakolie beoordelen. Donkere, verbrand ruikende olie wijst op slijtage; schone olie eerder op een klep of ventiel.' },
  P2002: { kop: 'roetfilter werkt onvoldoende (bank 1)', uitleg: 'De auto meet het drukverschil over het roetfilter. Dat is lager dan hoort, alsof het filter te weinig roet tegenhoudt.', valkuil: 'Een gescheurd slangetje naar de drukverschilsensor geeft dezelfde code als een kapot filter. Laat dat eerst nakijken.' },
  P242F: { kop: 'roetfilter vol met as', uitleg: 'Roet verbrandt bij een regeneratie, as niet. Die as blijft achter en vult het filter in de loop van de jaren.', valkuil: 'Een lange rit op de snelweg helpt hier niet: daarmee verdwijnt roet, geen as. Het filter moet eruit om gereinigd of vervangen te worden.' },
  P2463: { kop: 'roetfilter te vol met roet', uitleg: 'Er zit meer roet in het filter dan de auto tijdens het rijden kan verbranden. Dat gebeurt vooral bij veel korte ritten.', valkuil: 'Zoek ook waarom het regenereren mislukt. Een kapotte thermostaat, een EGR-klep die hangt of een slechte sensor houdt het schoonbranden tegen.' },
  U0100: { kop: 'geen communicatie met de motorcomputer', uitleg: 'Andere regelapparaten in de auto krijgen geen antwoord van de motorcomputer. De oorzaak is vaak een voeding, massa of stekker, en soms een zwakke accu.', valkuil: 'Laat eerst de accuspanning en de zekeringen nakijken. Een motorcomputer is zelden echt kapot.' }
};
/* Merken waarmee mensen deze code in Google zoeken (Search Console, 24-12-2026), hier en daar aangevuld. Geen uitspraak over hoe vaak een merk de storing heeft. */
const MERKEN = {
  P0134: 'Opel, Ford, Volvo, Peugeot of Citroën',
  P0136: 'Fiat, Opel, Suzuki, Peugeot, Citroën, Renault, Kia, Nissan of Mini',
  P0141: 'Opel, Peugeot, Citroën, Toyota, Mazda, Daihatsu of Volkswagen',
  P2101: 'Peugeot, Citroën, Volkswagen, Seat, Volvo, Kia, Suzuki of Mitsubishi',
  P242F: 'Renault, Peugeot, Opel, Mercedes, Volvo of Toyota',
  P0471: 'Renault, Volvo, Seat, Skoda of BMW',
  P0568: 'Skoda, Seat of Volkswagen',
  P0715: 'Fiat of Renault',
  P0500: 'Peugeot of Renault',
  P0562: 'Citroën, Peugeot of Volkswagen',
  P0135: 'Renault, Peugeot of Opel',
  P0560: 'Opel of Renault',
  P2135: 'Opel, Peugeot of Volkswagen',
  P0270: 'Peugeot, Renault of Opel',
  P0472: 'Renault of Volvo',
  P2196: 'Peugeot of Opel',
  P0116: 'Opel of Fiat',
  P0352: 'Volvo of Citroën',
  P0380: 'Opel of Renault',
  P0411: 'Skoda, Seat of Volkswagen',
  P0441: 'Fiat of Volkswagen',
  P0087: 'Volkswagen, Opel of Ford',
  P0263: 'Opel of Renault',
  P0444: 'Peugeot of Citroën',
  P0183: 'Mercedes of Opel',
  P2097: 'Volkswagen of Seat',
  P0701: 'Nissan of Renault',
  P0470: 'Peugeot of Renault',
};
const VEEL = ['P0420', 'P0171', 'P0300', 'P0301', 'P0299', 'P0401', 'P0128', 'P0101', 'P0455', 'P0016', 'P0087', 'P0340', 'P2002', 'P2463', 'P0562', 'P0700', 'P0135', 'P0507', 'U0100', 'P0430'];

/* De lampjes met een eigen pagina. id = id in pidlane-lampjes.js; de rest staat op de index.
   apk: 'RA' = reparatieadviespunt volgens de Regeling modellen keuringsrapport 2025. */
const LAMPJE = {
  motor: { slug: 'motorlampje', titel: 'Motorlampje brandt: wat nu, en mag je doorrijden?', h1: 'Motorlampje brandt', apk: 'motor',
    oorzaken: ['Ontsteking: een versleten bougie of een kapotte bobine', 'Een lambdasonde of de luchtmassameter', 'Een luchtlek in een slang of de inlaat', 'De katalysator, het roetfilter of de EGR-klep', 'Een tankdop die niet goed dichtzit'],
    onderdelen: ['ontsteking', 'lambdavoor', 'maf', 'kat', 'egr'], codes: ['P0420', 'P0171', 'P0300', 'P0101', 'P0455', 'P0401'],
    vragen: [['Gaat het motorlampje vanzelf uit?', 'Soms. Ziet de auto de storing een aantal ritten achter elkaar niet meer terug, dan gaat het lampje uit. De code blijft meestal nog een tijd in het geheugen staan.'], ['Wat is het verschil tussen branden en knipperen?', 'Continu branden betekent dat er een storing is opgeslagen. Knipperen betekent dat de motor op dit moment overslaat; dan kan de katalysator beschadigen en moet je gas terugnemen en zo snel mogelijk naar een garage.']] },
  olie: { slug: 'oliedruk', titel: 'Oliedruklampje brandt: stop en doe dit eerst', h1: 'Oliedruklampje brandt',
    oorzaken: ['Te weinig motorolie door verbruik of lekkage', 'Een kapotte oliedruksensor', 'Een versleten oliepomp of een verstopt oliezeef', 'Verkeerde of verdunde olie'],
    onderdelen: ['oliedruk'], codes: ['P0520', 'P0521', 'P0522', 'P0524'],
    vragen: [['Wat is het verschil met het gele olielampje?', 'Rood gaat over de druk: meteen stoppen. Geel of oranje gaat meestal over het peil: bijvullen kan bij de eerstvolgende gelegenheid, maar wacht er niet mee.'], ['Het lampje brandt alleen stationair, is dat erg?', 'Ja, neem dat serieus. Warme olie is dunner, dus bij weinig toeren zakt een te lage druk als eerste onder de grens.']] },
  koelwater: { slug: 'koelvloeistof', titel: 'Temperatuurlampje brandt rood: motor te heet, wat nu?', h1: 'Koelvloeistoflampje brandt rood',
    oorzaken: ['Te weinig koelvloeistof door een lek', 'Een koelventilator die niet aanslaat', 'Een thermostaat die dicht blijft', 'Een defecte waterpomp', 'Een lekkende koppakking'],
    onderdelen: ['koelventilator', 'thermostaat'], codes: ['P0217', 'P0480', 'P0118', 'P0128'],
    vragen: [['Mag ik water bijvullen?', 'In nood wel, maar pas als de motor is afgekoeld. Laat daarna de juiste koelvloeistof bijvullen, want water alleen bevriest en beschermt niet tegen roest.'], ['Wat betekent een blauw temperatuurlampje?', 'Blauw betekent dat de motor nog koud is. Dat is normaal en gaat na een paar minuten rijden uit.']] },
  laden: { slug: 'accu', titel: 'Acculampje brandt tijdens het rijden: hoe ver kom je nog?', h1: 'Acculampje brandt',
    oorzaken: ['Een defecte dynamo of spanningsregelaar', 'Een gebroken of slippende aandrijfriem', 'Losse of geoxideerde accupolen', 'Een onderbroken laadkabel of zekering'],
    onderdelen: ['dynamo', 'accu'], codes: ['P0562', 'P0560', 'P0620'],
    vragen: [['Is de accu kapot als het acculampje brandt?', 'Meestal niet. Het lampje gaat over het laden: de dynamo levert te weinig stroom. Een zwakke accu merk je vooral bij het starten.'], ['Hoe controleer ik of de dynamo laadt?', 'Meet de accuspanning met draaiende motor. Ongeveer 13,5 tot 14,7 volt is normaal; blijft hij rond of onder 12,5 volt, dan wordt er waarschijnlijk niet geladen.']] },
  rem: { slug: 'remsysteem', titel: 'Remlampje brandt rood op je dashboard: wat betekent het?', h1: 'Rood remlampje brandt',
    oorzaken: ['De handrem staat nog een stukje aan', 'Te weinig remvloeistof, vaak door versleten remblokken', 'Een lek in het remsysteem', 'Een defecte schakelaar van de handrem of vlotter in het reservoir'],
    onderdelen: [], codes: [],
    vragen: [['Mag ik zelf remvloeistof bijvullen?', 'Bijvullen met de juiste soort kan, maar zoek de oorzaak. Het peil zakt door slijtage van de blokken of door een lek. Bij een lek mag je niet verder rijden.'], ['Wat als ABS en het remlampje samen branden?', 'Stop zodra het veilig kan. Samen wijzen ze op een fout in het remsysteem waarbij ook de remkrachtverdeling kan wegvallen.']] },
  handrem: { slug: 'parkeerrem', titel: 'Handremlampje brandt of knippert: oorzaak en oplossing', h1: 'Handremlampje brandt of knippert', 
    oorzaken: ['De handrem is niet helemaal los', 'Een schakelaar onder de hendel die blijft hangen', 'Een zwakke accu, bij een elektrische parkeerrem', 'Een storing in de motor van de elektrische parkeerrem'],
    onderdelen: ['accu'], codes: ['P0562'],
    vragen: [['Mijn elektrische handrem gaat niet los, wat nu?', 'Start de motor, doe je gordel om en trap het rempedaal in terwijl je de knop bedient: veel auto\'s eisen dat. Is de accu zwak, dan kan de motor van de rem te weinig kracht hebben.']] },
  airbag: { slug: 'airbag', titel: 'Airbaglampje brandt: oorzaak, gevaar en APK', h1: 'Airbaglampje brandt', apk: 'RA1',
    oorzaken: ['Een losse of geoxideerde stekker onder een voorstoel', 'Een defecte gordelspanner of gordelsluiting', 'Een kapotte wikkelveer in het stuur', 'Een lage accuspanning tijdens het starten'],
    onderdelen: [], codes: ['U0151'],
    vragen: [['Kan ik het airbaglampje zelf laten uitgaan?', 'Werk niet zelf aan airbags of hun stekkers: ze kunnen afgaan. De storing blijft bovendien bewaard tot de airbagcomputer met geschikte apparatuur is gewist.'], ['Leest een gewone OBD2-app de airbagcode uit?', 'Meestal niet. De airbag heeft een eigen regelapparaat dat vaak alleen met merkgerichte apparatuur te lezen is.']] },
  stuur: { slug: 'stuurbekrachtiging', titel: 'Stuurlampje brandt: storing in de stuurbekrachtiging', h1: 'Stuurbekrachtigingslampje brandt', apk: 'RA5',
    oorzaken: ['Een zwakke accu of lage boordspanning', 'Een storing in de elektromotor of koppelsensor', 'Te weinig stuurolie, bij een hydraulisch systeem', 'Een gebroken aandrijfriem, bij een hydraulisch systeem'],
    onderdelen: ['accu', 'dynamo'], codes: ['P0562', 'P0550'],
    vragen: [['Het lampje ging na opnieuw starten uit, is het dan opgelost?', 'Niet per se. Een kortstondige lage spanning kan de oorzaak zijn. Komt het terug, laat dan de accu en de stuurbekrachtiging nakijken.']] },
  abs: { slug: 'abs', titel: 'ABS-lampje brandt: doorrijden, oorzaak en APK', h1: 'ABS-lampje brandt', apk: 'RA6',
    oorzaken: ['Een vuile of defecte wielsnelheidssensor', 'Een beschadigde of roestige sensorring', 'Een gebroken kabel bij een wiel', 'Een storing in de ABS-pomp of het regelapparaat'],
    onderdelen: [], codes: ['C0035', 'C0040', 'C0045', 'C0050', 'U0121'],
    vragen: [['Werken mijn remmen nog als het ABS-lampje brandt?', 'De gewone remmen werken nog. Alleen het systeem dat blokkeren voorkomt is uit. Brandt tegelijk het rode remlampje, stop dan.'], ['Waarom branden ABS en ESP samen?', 'Ze gebruiken dezelfde wielsnelheidssensoren. Valt er een uit, dan schakelen vaak beide systemen zichzelf uit.']] },
  esp: { slug: 'esp', titel: 'ESP-lampje brandt of knippert: wat betekent het?', h1: 'ESP-lampje brandt of knippert', apk: 'RA3',
    oorzaken: ['Het systeem is met de knop uitgezet', 'Een defecte wielsnelheidssensor', 'Een stuurhoeksensor die opnieuw ingeleerd moet worden', 'Een motorstoring: veel auto\'s zetten ESP dan ook uit'],
    onderdelen: [], codes: ['C0035', 'C0040', 'U0121'],
    vragen: [['Waarom knippert het ESP-lampje op nat wegdek?', 'Dan grijpt het systeem in omdat een wiel grip verliest. Dat is de bedoeling. Neem gas terug.']] },
  banden: { slug: 'bandenspanning', titel: 'Bandenspanningslampje brandt: oppompen, resetten en APK', h1: 'Bandenspanningslampje brandt', apk: 'RA4',
    oorzaken: ['Te lage spanning, vaak na een koude nacht', 'Een langzaam lek door een spijker of ventiel', 'Een lege batterij in een bandensensor', 'Het systeem is na een wielwissel niet opnieuw ingesteld'],
    onderdelen: [], codes: [],
    vragen: [['Het lampje blijft branden na het oppompen, hoe kan dat?', 'Op veel auto\'s moet je het systeem opnieuw instellen via een knop of het menu. Daarna moet je soms nog een paar kilometer rijden. Knippert het lampje eerst en blijft het dan branden, dan is er waarschijnlijk een storing in een sensor.'], ['Waarom gaat het lampje aan als het koud wordt?', 'Lucht krimpt bij kou. Zakt de temperatuur 10 graden, dan zakt de spanning ongeveer 0,1 bar.']] },
  voorgloei: { slug: 'gloeispiraal', titel: 'Gloeispiraal knippert op je diesel: oorzaak en oplossing', h1: 'Gloeispiraal knippert of blijft branden',
    oorzaken: ['Een storing in het motormanagement (het lampje is bij veel diesels ook storingslamp)', 'Een of meer defecte gloeibougies', 'Een kapot voorgloeirelais', 'Een defecte remlichtschakelaar, bekend bij auto\'s van de VW-groep'],
    onderdelen: ['gloeibougie', 'egr', 'turbo'], codes: ['P0380', 'P0381', 'P0299', 'P0401'],
    vragen: [['Kan ik doorrijden met een knipperende gloeispiraal?', 'Meestal wel, rustig. Vaak staat de auto in noodloop met minder vermogen. Laat de foutcode uitlezen, want het lampje zegt niet welk onderdeel het is.']] },
  roetfilter: { slug: 'roetfilter', titel: 'Roetfilterlampje brandt: zo rijd je het roetfilter schoon', h1: 'Roetfilterlampje brandt',
    oorzaken: ['Veel korte ritten, waardoor het filter niet heet genoeg wordt', 'Een onderbroken regeneratie', 'Een defecte drukverschil- of temperatuursensor', 'Een thermostaat, EGR-klep of injector die niet goed werkt', 'As die zich in de loop van de jaren heeft opgehoopt'],
    onderdelen: ['roetfilter', 'egr', 'thermostaat'], codes: ['P2463', 'P2002', 'P242F'],
    vragen: [['Hoe rijd ik het roetfilter schoon?', 'Rijd met een warme motor vijftien tot twintig minuten achter elkaar op een buitenweg of snelweg, met een iets hoger toerental dan normaal. Stop niet halverwege. Heb je minder dan een kwart tank, dan starten veel auto\'s de regeneratie niet.'], ['Het lampje blijft branden, wat nu?', 'Blijf niet proberen. Een te vol filter kan de auto niet meer zelf schoonbranden. Een garage kan een regeneratie starten of het filter laten reinigen.']] },
  adblue: { slug: 'adblue', titel: 'AdBlue-lampje brandt: bijvullen of storing?', h1: 'AdBlue-lampje brandt',
    oorzaken: ['De tank is bijna leeg', 'Er is te weinig in één keer bijgevuld', 'Een defecte NOx-sensor', 'Een pomp, verwarming of injector met kristallen'],
    onderdelen: ['adblue', 'noxsensor'], codes: [],
    vragen: [['Het lampje blijft aan na het bijvullen, waarom?', 'Veel auto\'s zien het nieuwe peil pas na een paar minuten met het contact aan of na een stukje rijden, en alleen als je er genoeg in één keer bij doet. Blijft de melding staan, dan is er waarschijnlijk een storing.'], ['Wat als ik AdBlue in de dieseltank doe?', 'Zet het contact niet aan en start niet. AdBlue tast het brandstofsysteem aan. Laat de tank leegmaken.']] },
  automaat: { slug: 'versnellingsbak', titel: 'Versnellingsbaklampje brandt: storing in de automaat', h1: 'Versnellingsbaklampje brandt',
    oorzaken: ['Te weinig of oude transmissieolie', 'Een defecte magneetklep of toerentalsensor', 'Een oververhitte bak door slippen of het trekken van een aanhanger', 'Versleten koppelingen, bij een automaat met dubbele koppeling'],
    onderdelen: ['automaat'], codes: ['P0700', 'P0741', 'P0730', 'P0715'],
    vragen: [['Mijn automaat zit vast in één versnelling, wat is dat?', 'Dat is meestal noodloop: de bak beschermt zichzelf. Zet de auto stil, contact uit, een paar minuten wachten. Komt het terug, rijd dan rustig naar een garage en laat de bakcomputer uitlezen.']] },
  vermogen: { slug: 'schildpad', titel: 'Schildpad op je dashboard: vermogen beperkt, wat nu?', h1: 'Schildpadlampje brandt',
    oorzaken: ['Het accupakket is bijna leeg', 'De accu is te koud of te warm', 'Lang achter elkaar vol vermogen gevraagd', 'Een storing in de aandrijving of het accupakket'],
    onderdelen: [], codes: [],
    vragen: [['Hoe ver kom ik nog met de schildpad?', 'Reken op een klein stukje. Rijd rustig naar de dichtstbijzijnde laadpaal of een veilige plek en vertrouw niet op de laatste kilometers in het scherm.']] }
};

/* De klachten met een eigen pagina. id = id in KLACHTEN van pidlane-onderzoek.js.
   'lampje' heeft al /lampje/motorlampje. */
const KLACHT = {
  onrustig: { slug: 'auto-schokt-of-hapert', titel: 'Auto schokt of hapert: oorzaken en wat je zelf kunt doen', h1: 'Auto schokt, hapert of loopt onrustig',
    intro: 'Schokken komt bijna altijd doordat een cilinder niet goed meedoet: geen goede vonk, te weinig brandstof of te veel lucht. Wanneer het gebeurt, zegt vaak meer dan hoe hard het gebeurt.',
    stop: 'Knippert het motorlampje tijdens het schokken, neem dan gas terug en rijd niet verder dan nodig. Onverbrande brandstof maakt de katalysator kapot.',
    zelf: ['Let op of het koud, warm, stationair of bij gas geven gebeurt', 'Luister met draaiende motor naar sissen rond slangen en inlaat', 'Kijk wanneer de bougies en het luchtfilter voor het laatst zijn vervangen', 'Lees de foutcodes uit: P0300 tot en met P0308 wijzen de cilinder aan'], codes: ['P0300', 'P0301', 'P0171', 'P0101', 'P0401', 'P0507'], lampjes: ['motor'] },
  vermogen: { slug: 'auto-heeft-geen-vermogen', titel: 'Auto heeft geen vermogen of zit in noodloop: oorzaken', h1: 'Auto trekt slecht of heeft geen vermogen',
    intro: 'Voelt de auto ineens slap en komt hij niet boven een bepaald toerental? Dan zit hij waarschijnlijk in noodloop en heeft hij zelf het vermogen beperkt. Gaat het langzaam achteruit, denk dan eerder aan vervuiling of slijtage.',
    stop: 'Hoor je een nieuw schurend of gierend geluid of zie je veel blauwe rook, zet de motor dan uit. Een kapotte turbo kan olie de motor in zuigen.',
    zelf: ['Zet het contact uit, wacht een paar minuten en start opnieuw: keert het vermogen terug, dan was het noodloop', 'Controleer het luchtfilter', 'Kijk of een laadluchtslang los zit of olie lekt', 'Lees de foutcodes uit vóórdat iemand ze wist'], codes: ['P0299', 'P0101', 'P0087', 'P0401', 'P2463', 'P2002'], lampjes: ['motor', 'roetfilter'] },
  verbruik: { slug: 'hoog-brandstofverbruik', titel: 'Auto verbruikt ineens meer: oorzaken van hoog verbruik', h1: 'Auto verbruikt ineens te veel',
    intro: 'In de winter en op korte ritten verbruikt elke auto meer. Blijft het verbruik hoog bij gelijk gebruik, dan regelt de motor zijn mengsel waarschijnlijk op een verkeerde meting, of wordt hij niet warm genoeg.',
    stop: 'Ruik je brandstof, of zie je een natte plek onder de auto? Niet starten en niet roken: laat eerst het lek zoeken.',
    zelf: ['Breng de banden op spanning', 'Reken het verbruik uit over twee volle tanks, niet op één tankbeurt', 'Kijk of de temperatuurmeter na tien tot vijftien minuten in het midden staat', 'Voel na een rit of een velg veel heter is dan de andere: dan loopt een rem aan'], codes: ['P0128', 'P0171', 'P0172', 'P0133', 'P0101'], lampjes: ['motor', 'banden'] },
  start: { slug: 'auto-start-niet', titel: 'Auto start niet of slecht: zo vind je de oorzaak', h1: 'Auto start niet of slecht',
    intro: 'Het geluid bij het starten wijst de richting. Alleen een klik of een trage startmotor: denk aan de accu. Draait de motor vlot rond zonder aan te slaan: dan ontbreekt brandstof, vonk of een sensorsignaal.',
    stop: 'Blijf niet minutenlang starten. De startmotor raakt oververhit en onverbrande benzine komt in de katalysator. Wacht na tien seconden starten steeds even.',
    zelf: ['Kijk of de dashboardverlichting sterk dimt tijdens het starten: dan is de accu zwak', 'Controleer of de accupolen vast en schoon zitten', 'Kijk of er een sleutel- of startonderbrekerlampje knippert', 'Luister bij contact aan of de brandstofpomp een paar seconden zoemt'], codes: ['P0335', 'P0340', 'P0087', 'P0562', 'P0118', 'P0380'], lampjes: ['laden', 'voorgloei'] },
  warm: { slug: 'motor-wordt-te-warm', titel: 'Motor wordt te warm of juist niet warm: oorzaken', h1: 'Motor wordt te warm of blijft koud',
    intro: 'De temperatuurmeter hoort na tien tot vijftien minuten stil te staan, meestal rond het midden. Loopt hij op in de file, dan koelt de ventilator niet. Loopt hij op bij het rijden, dan stroomt er te weinig koelvloeistof. Blijft hij laag, dan staat de thermostaat waarschijnlijk open.',
    stop: 'Staat de meter in het rood of zie je damp: stop, motor uit en minstens een half uur laten afkoelen. Open het expansievat nooit terwijl de motor heet is.',
    zelf: ['Controleer het koelvloeistofpeil bij een koude motor', 'Zet in nood de kachel vol aan: die voert warmte af', 'Kijk of de koelventilator aanslaat als de motor heet stationair draait', 'Let op een zoete lucht, natte voetmatten of witte rook die blijft'], codes: ['P0217', 'P0128', 'P0118', 'P0480'], lampjes: ['koelwater'] },
  rook: { slug: 'rook-uit-uitlaat', titel: 'Rook uit de uitlaat: wit, blauw of zwart, wat betekent het?', h1: 'Rook uit de uitlaat',
    intro: 'De kleur vertelt wat er verbrandt. Witte damp die na een paar minuten verdwijnt is gewoon water. Blijvende, zoet ruikende witte rook wijst op koelvloeistof, blauwe rook op olie en zwarte rook op te veel brandstof.',
    stop: 'Blijft er veel witte rook komen en zakt het koelvloeistofpeil, of loopt de temperatuur op? Rijd dan niet door: dat past bij een lekke koppakking.',
    zelf: ['Bekijk de kleur bij een warme motor, niet vlak na de start', 'Controleer olie- en koelvloeistofpeil en noteer ze', 'Kijk onder de olievuldop: lichtbruine smurrie kan op koelvloeistof wijzen, maar ook op veel korte ritten', 'Let op of de rook komt bij gas geven of juist bij gas loslaten'], codes: ['P0172', 'P0299', 'P0401', 'P0380', 'P0087'], lampjes: ['olie', 'koelwater'] },
  elektrisch: { slug: 'accu-steeds-leeg', titel: 'Accu steeds leeg: accu, dynamo of sluipverbruiker?', h1: 'Accu loopt steeds leeg',
    intro: 'Er zijn drie mogelijkheden: de accu houdt geen lading meer vast, de dynamo laadt hem niet op, of iets in de auto blijft stroom vragen als hij stilstaat. Met twee metingen kom je al een heel eind.',
    stop: 'Brandt het rode acculampje tijdens het rijden, rijd dan zonder tussenstop naar huis of een garage. Na afzetten start de auto mogelijk niet meer.',
    zelf: ['Meet de accu na een nacht stilstaan: 12,4 volt of meer is goed', 'Meet met draaiende motor: 13,5 tot 14,7 volt betekent dat de dynamo laadt', 'Controleer de accupolen op corrosie', 'Is beide goed maar is de accu na een paar dagen leeg? Laat het ruststroomverbruik meten'], codes: ['P0562', 'P0560', 'P0563', 'P0620'], lampjes: ['laden'] },
  geluid: { slug: 'motor-tikt-of-ratelt', titel: 'Motor tikt of ratelt: onschuldig of stoppen?', h1: 'Motor tikt, ratelt of piept',
    intro: 'Een geluid is alleen goed te beoordelen door te luisteren, en een foutcode ontbreekt vaak. Het moment helpt wel: ratelen in de eerste seconden na een koude start past bij de distributieketting, tikken dat meegaat met het toerental bij kleppen, injectoren of te weinig olie.',
    stop: 'Zwaar kloppen dat harder wordt bij gas geven, of een geluid samen met het rode oliekannetje: motor uit en niet meer starten.',
    zelf: ['Controleer het oliepeil', 'Neem het geluid op met je telefoon, koud en warm', 'Noteer of het meegaat met het toerental of met de snelheid: snelheid wijst op wiellagers of banden', 'Kijk of er iets loszit, zoals een hitteschild of beschermplaat'], codes: ['P0016', 'P0011', 'P0300', 'P0325'], lampjes: ['olie'] }
};

/* Bronnen bij de APK-teksten. */
const APKBRON = 'https://zoek.officielebekendmakingen.nl/stcrt-2024-38988.html';

/* De gidsen. blok: ['h', tekst] kop · ['p', tekst] alinea · ['ol'|'ul', [..]] lijst · ['links', [[url, tekst]..]].
   Tekst wordt ge-escaped; [[url|tekst]] wordt een link. */
const GIDS = {
  'motorlampje-apk': { titel: 'APK met een brandend motorlampje: word je afgekeurd?', kort: 'Motorlampje en APK', h1: 'APK met een brandend storingslampje', oms: 'Kom je door de APK met een brandend motor-, ABS-, airbag- of bandenspanningslampje? Wat de keurmeester controleert en wat je vooraf zelf kunt doen.',
    lead: 'Een brandend motorlampje kan je de APK kosten, omdat de keurmeester de uitstootcomputer van de auto uitleest. Voor lampjes als ABS, airbag en bandenspanning gelden andere regels.',
    blok: [
      ['h', 'Wat gebeurt er met het motorlampje?'],
      ['p', 'Bij auto\'s op benzine en diesel en bij hybrides die vanaf 1 januari 2006 zijn toegelaten, leest de keurmeester het EOBD-systeem uit. Dat is de zelfcontrole van de auto op alles wat met uitstoot te maken heeft. Afhankelijk van de uitslag volgt een viergas- of roetmeting.'],
      ['p', 'Brandt het motorlampje, dan staat er vrijwel zeker een code in dat systeem. Reken er dus op dat de auto kan worden afgekeurd en los de storing op vóór de keuring.'],
      ['h', 'En de lampjes van ABS, airbag, ESP en bandenspanning?'],
      ['p', 'De Regeling modellen keuringsrapport 2025 noemt deze als reparatieadviespunten. Ze komen op je keuringsrapport te staan:'],
      ['ul', ['Airbag of gordelspanner (RA1)', 'Stabiliteitssysteem, ESP (RA3)', 'Bandenspanningscontrole (RA4)', 'Elektronische stuurbekrachtiging (RA5)', 'ABS (RA6)', 'Elektronisch remsysteem (RA7)']],
      ['p', 'Een advies betekent niet dat het onschuldig is: bij een noodstop of botsing werkt het systeem misschien niet. Werkt een rem echt niet goed, dan is dat een gewoon afkeurpunt.'],
      ['h', 'Foutcode wissen vlak voor de APK: niet doen'],
      ['p', 'Met het wissen zet je ook de zelftests van de auto terug op “niet voltooid”. De keurmeester ziet dat bij het uitlezen. De auto heeft daarna meestal meerdere ritten nodig, met een koude start en een stuk snelweg, om ze weer af te ronden. En is de oorzaak niet weg, dan komt het lampje gewoon terug.'],
      ['h', 'Zo ga je goed voorbereid naar de keuring'],
      ['ol', ['Lees een paar weken van tevoren de foutcodes uit', 'Zoek de code op en laat de oorzaak verhelpen', 'Wis de code één keer, na de reparatie', 'Rijd een week normaal, met korte en lange ritten', 'Lees opnieuw uit: geen codes en alle zelftests voltooid? Dan ben je er klaar voor']],
      ['p', 'Twijfel je over jouw auto, vraag het de keurmeester vooraf. De officiële keuringseisen staan bij de RDW.']],
    vragen: [['Word ik afgekeurd met een brandend motorlampje?', 'Dat kan. Bij auto\'s vanaf 2006 leest de keurmeester het EOBD-systeem uit. Los de storing daarom op vóór de keuring.'], ['Kan ik de code vlak voor de APK wissen?', 'Dat helpt niet. Door het wissen staan de zelftests van de auto op niet voltooid, en dat is bij het uitlezen te zien.']],
    bronnen: [[APKBRON, 'Staatscourant 2024, 38988: Regeling modellen keuringsrapport 2025'], ['https://www.rdw.nl/apk/over-de-apk', 'RDW: over de APK'], ['https://kwik-fit.nl/apk-keuring', 'KwikFit: EOBD-uitlezing en vervolgmeting']],
    ook: ['/lampje/motorlampje', '/gids/foutcode-wissen', '/lampje/abs', '/lampje/airbag'] },

  'foutcode-wissen': { titel: 'Foutcode wissen: zo doe je het, en wanneer juist niet', kort: 'Foutcode wissen', h1: 'Foutcode wissen, en wanneer juist niet', oms: 'Een foutcode wis je met een OBD2-adapter en een app. Lees wat er verloren gaat, waarom een code terugkomt en wanneer je beter wacht.',
    lead: 'Een foutcode wissen is een kwestie van seconden, maar het repareert niets. Wis pas als je weet wat de oorzaak was, en bewaar de uitlezing.',
    blok: [
      ['h', 'Zo wis je een foutcode'],
      ['ol', ['Steek een OBD2-adapter in de auto. De aansluiting zit meestal onder het dashboard aan de bestuurderskant', 'Zet het contact aan, maar laat de motor uit', 'Lees de codes uit en bewaar ze', 'Kies wissen en bevestig', 'Lees opnieuw uit: staat de code er meteen weer, dan is de storing er nog']],
      ['h', 'Wat je weggooit'],
      ['ul', ['De codes zelf, en daarmee het spoor voor de garage', 'Het freeze frame: toerental, temperatuur en snelheid op het moment van de storing', 'De voltooide zelftests, die de auto opnieuw moet doorlopen', 'De teller met de afstand sinds het wissen: daaraan is later te zien dat er gewist is']],
      ['h', 'Wanneer je beter niet wist'],
      ['ul', ['Vlak voor de APK: de zelftests staan dan op niet voltooid', 'Vlak voor een garagebezoek: de monteur heeft de gegevens nodig', 'Als het motorlampje knippert: eerst de oorzaak, anders gaat de katalysator kapot', 'Als je de auto gaat verkopen: vertel de koper wat er speelt']],
      ['h', 'De code komt terug, wat nu?'],
      ['p', 'Een code die meteen terugkomt, hoort bij een storing die er op dat moment is: een kapotte sensor of een onderbroken draad. Komt hij pas na dagen terug, dan heeft de auto een zelftest nodig om hem te zien, zoals bij de [[/foutcode/P0420|katalysator (P0420)]] of de [[/foutcode/P0442|tankdop (P0442)]].'],
      ['p', 'Een permanente code kun je niet wissen. Die verdwijnt pas als de auto zelf heeft vastgesteld dat het probleem weg is.'],
      ['h', 'Helpt de accu loskoppelen?'],
      ['p', 'Bij oudere auto\'s soms, maar het is geen goede methode. Je kunt radio-, raam- en andere instellingen kwijtraken, en op nieuwere auto\'s blijft de code vaak gewoon staan.']],
    vragen: [['Is een foutcode wissen gevaarlijk?', 'Nee, de auto rijdt er niet anders door. Je raakt wel de gegevens kwijt die nodig zijn om de oorzaak te vinden, dus bewaar eerst de uitlezing.'], ['Hoe lang duurt het voor de zelftests weer klaar zijn?', 'Dat verschilt per auto. Reken op meerdere ritten verspreid over een paar dagen, met een koude start, stadsverkeer en een stuk snelweg.']],
    bronnen: [], ook: ['/foutcode/', '/gids/motorlampje-apk', '/gids/auto-zelf-uitlezen', '/lampje/motorlampje'] },

  'foutcode-toevoeging': { titel: 'Foutcode met extra cijfers, zoals P0134-5E of P242F-97', kort: 'Foutcode met extra cijfers', h1: 'Foutcode met extra cijfers of letters', oms: 'Staat er P0134-5E, P0136-00 of P242F97 in je uitlezing? Wat de laatste twee tekens van een foutcode betekenen, met een lijst van veelgebruikte toevoegingen.',
    lead: 'Een foutcode heeft vijf tekens, zoals P0134. Zie je er nog twee achter, zoals P0134-5E of P242F97, dan zegt dat extra stukje hoe het onderdeel de fout in ging.',
    blok: [
      ['h', 'Zo lees je de code'],
      ['ul', ['De eerste vijf tekens zijn de foutcode zelf. Die zoek je op in de [[/foutcode/|lijst met foutcodes]]', 'De laatste twee tekens zijn de toevoeging, ook wel het fouttype', 'Uitleesapps schrijven het verschillend: P0136-00, P0136:00 en P013600 zijn dezelfde melding', 'DTC betekent gewoon foutcode, van het Engelse diagnostic trouble code']],
      ['h', 'Veelgebruikte toevoegingen'],
      ['p', 'Veel merken gebruiken de internationale lijst. Daarin staat onder meer:'],
      ['ul', ['00: geen verdere informatie', '11: kortsluiting naar massa', '12: kortsluiting naar de plus', '13: onderbroken stroomkring, zoals een draadbreuk of losse stekker', '14: kortsluiting naar massa of onderbroken', '15: kortsluiting naar de plus of onderbroken', '16: spanning te laag', '17: spanning te hoog', '1C: spanning buiten het toegestane bereik', '29: signaal ongeldig', '31: geen signaal', '49: inwendige elektronische fout', '62: twee signalen komen niet overeen', '64: het signaal is niet geloofwaardig', '96: inwendig defect van het onderdeel', '97: werking belemmerd of verstopt, bekend van [[/foutcode/P242F|P242F bij een vol roetfilter]]']],
      ['h', 'Niet elk merk gebruikt deze lijst'],
      ['p', 'Sommige merken hebben een eigen lijst. Zo zie je bij Opel toevoegingen als 5E, 52 en 0A die niet in het rijtje hierboven staan. De eerste vijf tekens blijven dan wel gewoon geldig; voor het laatste stukje heb je de merkgegevens nodig.'],
      ['h', 'Wat heb je eraan?'],
      ['p', 'Het scheelt zoekwerk. Bij 13 begin je bij de stekker en de kabel, bij 96 is het onderdeel zelf verdacht. Geef de code dus altijd compleet door aan de garage.'],
      ['p', 'Let ook op de letter O. Foutcodes gebruiken het cijfer nul: PO134 bestaat niet, P0134 wel.']
    ],
    vragen: [['Wat betekent 00 achter een foutcode?', 'Dat er geen extra informatie over het soort fout is. P0136-00 is dus gewoon P0136.'], ['Is P0134-5E een andere storing dan P0134?', 'Nee, het is dezelfde foutcode. De toevoeging geeft extra informatie en verschilt soms per merk.']],
    bronnen: [['https://gearsmagazine.com/magazine/where-did-those-extra-numbers-come-from-a-look-at-7-digit-dtc-diagnosis/', 'Gears Magazine: 7 digit DTC diagnosis'], ['https://saemobilus.sae.org/standards/j2012da_202510-digital-annex-diagnostic-trouble-code-definitions-failure-type-byte-definitions', 'SAE J2012DA: officiële lijst (betaald)']],
    ook: ['/foutcode/', '/gids/auto-zelf-uitlezen', '/gids/foutcode-wissen', '/foutcode/P242F'] },
  'auto-zelf-uitlezen': { titel: 'Auto zelf uitlezen met je telefoon: dit heb je nodig', kort: 'Auto zelf uitlezen', h1: 'Auto zelf uitlezen met je telefoon', oms: 'Lees je auto zelf uit met een OBD2-adapter en een app: welke adapter, waar de aansluiting zit, stap voor stap, en wat je er niet mee ziet.',
    lead: 'Met een OBD2-adapter en een app op je telefoon lees je in een paar minuten de foutcodes van je auto uit. Je hoeft er niets voor open te schroeven.',
    blok: [
      ['h', 'Wat heb je nodig?'],
      ['ul', ['Een auto met OBD2. In Europa geldt dat voor nieuwe benzineauto\'s sinds 2001 en diesels sinds 2004', 'Een OBD2-adapter met Bluetooth', 'Een telefoon met een uitleesapp. PidLane werkt op Android en op een computer in Chrome. Op een iPhone kan het met de browser Bluefy: [[/iphone.html|zo werkt dat]]']],
      ['h', 'Welke OBD2-adapter kies je?'],
      ['p', 'De goedkoopste adapters zijn vaak kopieën die traag zijn of een deel van de opdrachten niet kennen. Voor foutcodes werkt dat soms, voor live meten is het frustrerend. Een slechte kopie kan zelfs de communicatie in de auto verstoren, waardoor er ineens meerdere lampjes gaan branden. PidLane is onder meer getest met:'],
      ['ul', ['Vgate iCar Pro BT 3.0: betaalbaar en prima voor foutcodes, wat trager bij live meten', 'Vgate vLinker MC+: sneller, goede prijs-kwaliteitverhouding', 'OBDLink MX+: de snelste en stabielste van de drie, en de duurste']],
      ['p', 'Let op de soort Bluetooth. De Android-app werkt met Bluetooth Classic en met Bluetooth Low Energy (BLE). Gebruik je PidLane in een browser op je telefoon, dan heb je een BLE-adapter nodig, zoals de Vgate iCar Pro BLE.'],
      ['h', 'Stap voor stap'],
      ['ol', ['Zoek de aansluiting: een trapeziumvormige stekker met zestien gaatjes, meestal onder het stuur of achter een klepje in de middenconsole', 'Steek de adapter erin en zet het contact aan', 'Koppel een adapter met Bluetooth Classic via de Bluetooth-instellingen van je telefoon. De pincode is vaak 1234 of 0000. Een BLE-adapter koppel je daar juist niet', 'Open de app, kies Verbinden en selecteer de adapter', 'Lees de foutcodes uit en zoek ze op in de [[/foutcode/|lijst met foutcodes]]']],
      ['h', 'Wat je er niet mee ziet'],
      ['p', 'De OBD2-norm gaat over de motor en de uitstoot. Airbag, ABS en comfortfuncties zitten in aparte regelapparaten, die vaak alleen met merkgerichte apparatuur te lezen zijn. En een foutcode wijst een systeem aan, geen onderdeel: hij zegt waar je moet zoeken.'],
      ['h', 'Laat de adapter niet altijd zitten'],
      ['p', 'Een adapter gebruikt ook stroom als de auto uitstaat, en een onbeveiligde Bluetooth-adapter is door anderen te vinden. Haal hem eruit als je klaar bent.']],
    vragen: [['Kan uitlezen kwaad voor mijn auto?', 'Met een goede adapter niet: uitlezen verandert niets, alleen wissen gooit de opgeslagen codes weg. Een slechte adapter kan wel storing geven. Probeer een nieuwe adapter daarom eerst als je stilstaat. Gaan er lampjes branden, haal hem er dan uit en gebruik hem niet meer.'], ['Kan ik een elektrische auto uitlezen?', 'Beperkt. Elektrische auto\'s hoeven niet aan dezelfde OBD-uitstootregels te voldoen, dus wat je ziet verschilt sterk per merk.']],
    bronnen: [['/pidlane-help.html', 'Handleiding van PidLane, met de geteste adapters'], ['https://eur-lex.europa.eu/legal-content/NL/TXT/?uri=CELEX:31998L0069', 'Richtlijn 98/69/EG: invoering van OBD in Europa']], ook: ['/foutcode/', '/gids/foutcode-wissen', '/gids/tweedehands-auto-uitlezen', '/lampje/'] },

  'tweedehands-auto-uitlezen': { titel: 'Tweedehands auto uitlezen vóór de koop: hier let je op', kort: 'Tweedehands auto uitlezen', h1: 'Tweedehands auto uitlezen vóór de koop', oms: 'Lees een occasion uit voordat je koopt. Zo zie je verborgen storingen en of er net foutcodes zijn gewist. Met checklist voor bij de verkoper.',
    lead: 'Een auto zonder storingslampje kan gisteren nog een storing hebben gehad. Met een OBD2-adapter zie je in een paar minuten of er codes staan, én of ze kortgeleden zijn gewist.',
    blok: [
      ['h', 'Hoe zie je dat foutcodes net gewist zijn?'],
      ['p', 'Na het wissen zijn drie dingen tegelijk zichtbaar. Eén ervan kan toeval zijn, bijvoorbeeld door een nieuwe accu. Samen zijn ze een reden om door te vragen.'],
      ['ul', ['Meerdere zelftests (readiness) staan op niet voltooid', 'De afstand sinds het wissen is erg klein', 'Er is maar een handvol warme starts geteld sinds het wissen']],
      ['h', 'Checklist bij de verkoper'],
      ['ol', ['Vraag vooraf of je mag uitlezen. Een weigering zegt ook iets', 'Vraag de verkoper de motor koud te laten: startproblemen en ratelen hoor je alleen dan', 'Contact aan: gaan alle lampjes kort branden en daarna uit? Gaat het motorlampje helemaal niet aan, dan kan het onklaar zijn gemaakt', 'Lees de opgeslagen én de voorlopige codes uit', 'Bekijk de zelftests en de afstand sinds het wissen', 'Kijk tijdens de proefrit naar de koelvloeistoftemperatuur en de accuspanning', 'Lees na de proefrit nog een keer uit: soms komt een code dan pas terug']],
      ['h', 'Er staat een code. Meteen weglopen?'],
      ['p', 'Niet per se. Een losse tankdop is iets anders dan een versleten katalysator. Zoek de [[/foutcode/|foutcode]] op, bekijk de [[/kosten/|reparatiekosten]] en gebruik die in je onderhandeling. Bij [[/foutcode/P0016|P0016]], een terugkerende [[/foutcode/P0300|P0300]] of te lage oliedruk is een aankoopkeuring wel verstandig.'],
      ['h', 'Wat uitlezen niet laat zien'],
      ['p', 'Roest, schade, versleten banden en speling in de ophanging vind je niet via OBD2. Controleer ook het kenteken bij de RDW en vraag om onderhoudsfacturen. Uitlezen vervangt geen aankoopkeuring.']],
    vragen: [['Kan ik een teruggedraaide kilometerstand zien met OBD2?', 'Met de standaard OBD2-gegevens meestal niet betrouwbaar. Gebruik de tellerstandcontrole van de RDW en vergelijk facturen en APK-rapporten.'], ['Mag een verkoper foutcodes wissen?', 'Wissen na een reparatie is normaal. Een bekend gebrek verzwijgen is iets anders. Vraag daarom wat er is gerepareerd en laat het op papier zetten.']],
    bronnen: [], ook: ['/consument.html', '/gids/auto-zelf-uitlezen', '/kosten/', '/foutcode/'] },

  'noodloop': { titel: 'Auto in noodloop: wat betekent het en wat moet je doen?', kort: 'Noodloop', h1: 'Auto in noodloop', oms: 'Auto in noodloop: ineens weinig vermogen en een vast toerental. Wat er gebeurt, of je kunt doorrijden, hoe je eruit komt en welke oorzaken het vaakst spelen.',
    lead: 'In noodloop beperkt de auto zelf zijn vermogen om schade te voorkomen. Je kunt meestal nog naar huis of naar een garage rijden, maar de oorzaak is er nog.',
    blok: [
      ['h', 'Hoe herken je noodloop?'],
      ['ul', ['Ineens veel minder vermogen', 'De motor komt niet boven een bepaald toerental, vaak rond 2.500 tot 3.000', 'Een automaat blijft in één versnelling staan', 'Het motorlampje brandt, of bij een diesel knippert de gloeispiraal']],
      ['h', 'Wat moet je doen?'],
      ['ol', ['Zet de auto veilig stil en kijk of er een rood lampje brandt. Zo ja: niet verder rijden', 'Controleer olie- en koelvloeistofpeil', 'Zet het contact een paar minuten uit en start opnieuw. Vaak is het vermogen dan tijdelijk terug', 'Lees de foutcode uit voordat je iets wist', 'Rijd rustig, zonder flink gas te geven, naar huis of een garage']],
      ['h', 'De meest voorkomende oorzaken'],
      ['ul', ['Te weinig of te veel turbodruk: [[/foutcode/P0299|P0299]] en [[/foutcode/P0234|P0234]]', 'Een vol [[/lampje/roetfilter|roetfilter]]', 'Een vervuilde [[/kosten/egr-klep|EGR-klep]]', 'De [[/kosten/gasklephuis|gasklep of gaspedaalsensor]]', 'Te lage brandstofdruk: [[/foutcode/P0087|P0087]]', 'Een storing in de [[/lampje/versnellingsbak|automaat]]']],
      ['h', 'Het is weg na opnieuw starten. Klaar?'],
      ['p', 'Nee. De auto controleert de storing opnieuw en gaat vaak bij de volgende keer flink gas geven weer in noodloop. Gebeurt dat tijdens een inhaalmanoeuvre, dan is het gevaarlijk. Laat de code dus uitlezen, ook als alles weer normaal lijkt.']],
    vragen: [['Hoe ver mag ik rijden in noodloop?', 'Rijd niet verder dan nodig: naar huis of de dichtstbijzijnde garage. Met een rood lampje, een oplopende temperatuur of een knipperend motorlampje stop je meteen.'], ['Gaat noodloop vanzelf over?', 'Soms na opnieuw starten, maar meestal komt het terug zolang de oorzaak er is.']],
    bronnen: [], ook: ['/klacht/auto-heeft-geen-vermogen', '/lampje/motorlampje', '/kosten/turbo', '/gids/foutcode-wissen'] }
};

/* Kostenpagina's: slug en welke onderdelen uit pidlane-kosten.js erop staan. */
const KOSTEN = {
  katalysator: { ids: ['kat'], naam: 'katalysator' }, 'bobine-bougies': { ids: ['ontsteking'], naam: 'bobine en bougies', vraag: 'Wat kost het vervangen van een bobine en bougies?' },
  lambdasonde: { ids: ['lambdavoor', 'lambdaachter', 'lambdaverwarming'], naam: 'lambdasonde' }, luchtmassameter: { ids: ['maf'], naam: 'luchtmassameter' },
  'egr-klep': { ids: ['egr'], naam: 'EGR-klep' }, roetfilter: { ids: ['roetfilter'], naam: 'roetfilter' }, turbo: { ids: ['turbo'], naam: 'turbo' },
  injector: { ids: ['injector'], naam: 'injector' }, brandstofpomp: { ids: ['brandstofdruk'], naam: 'brandstofpomp' }, thermostaat: { ids: ['thermostaat'], naam: 'thermostaat' },
  koelventilator: { ids: ['koelventilator'], naam: 'koelventilator' }, dynamo: { ids: ['dynamo'], naam: 'dynamo' }, accu: { ids: ['accu'], naam: 'auto-accu' },
  distributieketting: { ids: ['distributie'], naam: 'distributieketting' }, nokkenasverstelling: { ids: ['vvt'], naam: 'nokkenasverstelling (VVT)', vraag: 'Wat kost een storing in de nokkenasverstelling?' },
  krukassensor: { ids: ['krukas_nok'], naam: 'krukas- of nokkenassensor' }, klopsensor: { ids: ['klopsensor'], naam: 'klopsensor' }, gasklephuis: { ids: ['gasklep'], naam: 'gasklephuis' },
  gloeibougies: { ids: ['gloeibougie'], naam: 'gloeibougies', vraag: 'Wat kost het vervangen van gloeibougies?' }, oliedruksensor: { ids: ['oliedruk'], naam: 'oliedruksensor' }, 'adblue-systeem': { ids: ['adblue'], naam: 'AdBlue-systeem', vraag: 'Wat kost een storing in het AdBlue-systeem?' },
  'nox-sensor': { ids: ['noxsensor'], naam: 'NOx-sensor' }, vacuumlek: { ids: ['vacuumlek'], naam: 'vacuümlek', vraag: 'Wat kost het repareren van een vacuümlek?' }, wervelkleppen: { ids: ['swirl'], naam: 'wervelkleppen', vraag: 'Wat kost het vervangen van wervelkleppen?' },
  'secundaire-luchtpomp': { ids: ['secundairelucht'], naam: 'secundaire luchtpomp' }, 'tankdop-evap': { ids: ['evap'], naam: 'tankdop of EVAP-systeem', vraag: 'Wat kost een lek bij de tankdop of het EVAP-systeem?' },
  automaat: { ids: ['automaat'], naam: 'automaat', vraag: 'Wat kost een reparatie aan de automaat?' }, stuurapparaat: { ids: ['ecu'], naam: 'motorcomputer (ECU)' }
};
/* Verdenking uit het onderzoek van de app → kostenpagina. */
const VERDENKING_KOSTEN = { valselucht: 'vacuumlek', maf: 'luchtmassameter', brandstofdruk: 'brandstofpomp', injector: 'injector', misfire: 'bobine-bougies', lambda: 'lambdasonde', kat: 'katalysator', thermostaat: 'thermostaat', koeling: 'koelventilator', accu: 'accu', laad: 'dynamo', turbo: 'turbo', egr: 'egr-klep', dpf: 'roetfilter', distributie: 'distributieketting' };

module.exports = { MERKEN, CORRECTIE, STOP, SYMPTOMEN, VERDIEPING, VEEL, LAMPJE, KLACHT, GIDS, KOSTEN, VERDENKING_KOSTEN, APKBRON };
