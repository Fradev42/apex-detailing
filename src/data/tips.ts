/**
 * Tips en uitleg op /tips/<slug>/. Elk artikel beantwoordt een vraag waar mensen echt op zoeken
 * (bv. "keramische coating of wax", "leasewagen inleveren tips") en verwijst naar de passende dienst.
 * Een artikel toevoegen = hier een blok toevoegen; de pagina, het overzicht en de sitemap volgen vanzelf.
 *
 * Teksten in `html` mogen eenvoudige HTML bevatten (<p>, <ul>, <li>, <strong>, <a>).
 * Links naar een dienst die in /beheer/ uitgeschakeld is, worden vanzelf gewone tekst.
 * Prijzen komen uit src/data/diensten.ts (functie p()), zodat ze nooit verouderen.
 */
import { diensten } from './diensten';
import { euro, verplaatsingTekst } from '../config';

/** Vanaf-prijs van een dienst, als tekst (bv. "€ 65"). */
const p = (slug: string) => euro(diensten.find((d) => d.slug === slug)?.vanaf ?? 0);

export interface Tip {
  slug: string;
  titel: string;
  /** Titel voor Google (± 55 tekens, merknaam komt er automatisch achter). */
  seoTitel: string;
  beschrijving: string;
  intro: string;
  /** ISO-datum van publicatie en laatste update. */
  datum: string;
  bijgewerkt?: string;
  leestijd: number;
  /** Diensten waar het artikel naar verwijst (slug), de eerste is de belangrijkste. */
  diensten: string[];
  secties: { kop: string; html: string }[];
  vragen: { vraag: string; antwoord: string }[];
}

export const tips: Tip[] = [
  {
    slug: 'keramische-coating-of-wax',
    titel: 'Keramische coating of wax: wat is het verschil?',
    seoTitel: 'Keramische coating of wax: wat kies je?',
    beschrijving: 'Wax, sealant of keramische coating: hoe lang gaan ze mee, wat kosten ze en welke past bij jouw wagen? Eerlijke uitleg van een mobiele detailer uit West-Vlaanderen.',
    intro: 'Iedereen wil een wagen die glanst en waarop het water in pareltjes afrolt. Wax, sealant en keramische coating beloven allemaal hetzelfde, maar ze verschillen sterk in hoe lang ze meegaan en wat ze kosten. Zo kies je wat bij jou past.',
    datum: '2026-12-08',
    leestijd: 5,
    diensten: ['keramische-coating', 'polijsten', 'volledige-detailing'],
    secties: [
      {
        kop: 'Wax: warme glans, korte bescherming',
        html: `<p>Wax (meestal op basis van carnauba) is de klassieker. Het geeft een warme, diepe glans en is makkelijk zelf aan te brengen. Het nadeel: wax gaat niet lang mee. Na een paar weken tot hoogstens drie maanden is het weggespoeld, zeker als je wagen buiten staat of vaak door de wasstraat gaat.</p>
<p>Wax is ideaal voor wie graag zelf aan de wagen werkt en het niet erg vindt om elke maand of twee opnieuw te beginnen.</p>`,
      },
      {
        kop: 'Sealant: de tussenstap',
        html: `<p>Een sealant is een synthetische beschermlaag. Hij hecht beter dan wax en gaat, afhankelijk van het product, een paar maanden tot een half jaar mee. Bij onze <a href="/diensten/exterieur-handwas/">handwas</a> en <a href="/diensten/volledige-detailing/">volledige detailing</a> brengen we standaard een sealant aan die tot drie maanden meegaat, zodat je wagen na de beurt ook beschermd blijft.</p>`,
      },
      {
        kop: 'Keramische coating: jaren bescherming',
        html: `<p>Een keramische coating is een vloeibare laag op basis van siliciumdioxide (SiO<sub>2</sub>) die uithardt tot een harde, glasachtige laag op je lak. Een goede coating gaat meerdere jaren mee, op voorwaarde dat je de wagen correct onderhoudt.</p>
<ul>
<li><strong>Makkelijker wassen:</strong> vuil, insecten en vogeluitwerpselen hechten minder en spoelen sneller af.</li>
<li><strong>Bescherming:</strong> tegen uv, strooizout, vogeluitwerpselen en vuil uit de lucht.</li>
<li><strong>Glans:</strong> een strakke, diepe glans die blijft.</li>
</ul>
<p>Wat een coating <strong>niet</strong> doet: je wagen onkrasbaar maken. Tegen een sleutel, een steenslag of een borstel van de wasstraat is ook een coating niet bestand. Ze maakt de lak wel iets weerbaarder tegen fijne krasjes.</p>`,
      },
      {
        kop: 'Waarom een coating altijd met polijsten begint',
        html: `<p>Een coating sluit af wat eronder zit, ook krasjes en doffe plekken. Daarom polijsten we de lak eerst, zodat je jarenlang naar een strakke lak kijkt in plaats van naar ingesloten wasstraatkrassen. Dat is ook waarom een coating duurder is dan een waxbeurt: het meeste werk zit in de voorbereiding. Bij ons start een <a href="/diensten/keramische-coating/">keramische coating</a> vanaf ${p('keramische-coating')}, polijstbeurt inbegrepen.</p>`,
      },
      {
        kop: 'Op een rij',
        html: `<table class="tabel">
<thead><tr><th scope="col">Bescherming</th><th scope="col">Gaat mee</th><th scope="col">Geschikt voor</th></tr></thead>
<tbody>
<tr><td>Wax</td><td>enkele weken tot 3 maanden</td><td>Wie graag zelf poetst en vaak opnieuw waxt</td></tr>
<tr><td>Sealant</td><td>3 tot 6 maanden</td><td>Wie regelmatig een handwas laat doen</td></tr>
<tr><td>Keramische coating</td><td>meerdere jaren, bij goed onderhoud</td><td>Nieuwe of pas gepolijste wagens, wie minder wil poetsen</td></tr>
</tbody>
</table>`,
      },
      {
        kop: 'Wat raden wij aan?',
        html: `<ul>
<li><strong>Nieuwe wagen of een wagen die je nog jaren houdt:</strong> keramische coating. Hoe sneller na de aankoop, hoe minder er te polijsten valt.</li>
<li><strong>Leasewagen of wagen die je binnen het jaar verkoopt:</strong> een sealant bij elke handwas is meestal genoeg.</li>
<li><strong>Wagen met veel krasjes:</strong> eerst <a href="/diensten/polijsten/">polijsten</a>, daarna kiezen tussen sealant en coating.</li>
</ul>`,
      },
    ],
    vragen: [
      { vraag: 'Mag een gecoate wagen door de wasstraat?', antwoord: 'Liever niet. De borstels laten fijne krasjes achter die ook door een coating heen zichtbaar worden. Een handwas, contactloos wassen of een onderhoudswas bij ons houdt de coating veel langer mooi.' },
      { vraag: 'Kan je wax op een coating zetten?', antwoord: 'Het kan, maar het heeft weinig zin: de wax hecht slecht op de coating en dekt haar eigenschappen af. Gebruik liever een onderhoudsproduct dat bij de coating hoort.' },
      { vraag: 'Hoe lang moet een coating uitharden?', antwoord: 'De eerste dagen moet de wagen droog blijven en wassen doe je pas na ongeveer een week. Wij geven je na de beurt de juiste onderhoudstips mee.' },
    ],
  },
  {
    slug: 'leasewagen-inleveren-tips',
    titel: 'Leasewagen inleveren: zo vermijd je extra kosten',
    seoTitel: 'Leasewagen inleveren: tips om kosten te vermijden',
    beschrijving: 'Je leasewagen binnenkort inleveren? Zo bereid je de inspectie voor, weet je wat normale slijtage is en vermijd je dure facturen achteraf. Checklist voor Vlaanderen.',
    intro: 'Bij het inleveren van een leasewagen wordt de wagen grondig gekeurd. Wat de expert als schade ziet in plaats van normale slijtage, krijg jij of je werkgever later op een factuur. Met een beetje voorbereiding vermijd je veel van die kosten.',
    datum: '2026-12-08',
    leestijd: 5,
    diensten: ['leasewagen-inleveren', 'interieurreiniging', 'polijsten'],
    secties: [
      {
        kop: 'Hoe verloopt de inspectie?',
        html: `<p>Bij het inleveren beoordeelt een expert de wagen, vaak in een inspectiestraat of op een vaste locatie van de leasemaatschappij. Hij noteert elke beschadiging, binnen en buiten, en maakt foto’s. Veel leasemaatschappijen in België volgen daarbij de Renta-norm: een gedeelde richtlijn die vastlegt wat nog normale slijtage is en wat als schade wordt aangerekend.</p>
<p>Een belangrijk detail: een vuile wagen kan niet goed beoordeeld worden. Vuil verbergt krassen, maar een expert gaat er dan ook vanuit dat er iets onder zit, of rekent een reiniging aan. Een propere wagen is dus altijd in je voordeel.</p>`,
      },
      {
        kop: 'Wat is normale slijtage en wat niet?',
        html: `<p>De precieze regels verschillen per maatschappij en contract. Lees dus altijd je eigen inleverhandleiding. In grote lijnen:</p>
<ul>
<li><strong>Meestal normale slijtage:</strong> fijne wasstraatkrasjes, lichte gebruikssporen op de zetels, kleine steenslag op de motorkap.</li>
<li><strong>Meestal schade:</strong> deuken, diepe krassen tot op de grondlaag, gescheurde of verbrande bekleding, vlekken die niet weggaan, beschadigde velgen, sterke geuren (rook, dieren).</li>
</ul>`,
      },
      {
        kop: 'Checklist: twee tot drie weken vooraf',
        html: `<ul>
<li>Lees je inleverhandleiding en noteer de datum en plaats van inspectie.</li>
<li>Loop zelf rond de wagen bij daglicht en maak foto’s van elke kant, de velgen en het interieur.</li>
<li>Zoek alles bij elkaar: beide sleutels, het onderhoudsboekje, laadkabels, de reservewielset of bandenreparatieset, de trekhaak als die afneembaar is.</li>
<li>Haal persoonlijke spullen, stickers en houders weg en wis je gegevens uit het infotainmentsysteem.</li>
<li>Plan een grondige reiniging binnen en buiten, liefst een paar dagen voor de inspectie.</li>
</ul>`,
      },
      {
        kop: 'Wat een grondige reiniging oplevert',
        html: `<p>Vlekken in de zetels, hondenhaar in de koffer of een doffe lak met krasjes worden vaak als schade of als reinigingskost aangerekend, terwijl ze met een professionele beurt grotendeels verdwijnen. Een lichte polijstbeurt kan fijne krasjes zoveel minder zichtbaar maken dat ze niet meer op het rapport komen.</p>
<p>Daarom hebben we een aparte beurt <a href="/diensten/leasewagen-inleveren/">leasewagen inleverklaar</a> vanaf ${p('leasewagen-inleveren')}: binnen en buiten grondig gereinigd, lichte krasjes op opvallende plekken weggepolijst, en foto’s van de staat na de beurt die je bij de inspectie kan gebruiken. We komen naar je toe, thuis of op het werk.</p>`,
      },
      {
        kop: 'Twijfel je over een deuk of kras?',
        html: `<p>Bekijk wat herstellen kost tegenover wat de leasemaatschappij aanrekent. Voor kleine deukjes zonder lakschade is uitdeuken zonder spuiten (PDR) soms goedkoper dan de factuur achteraf. Voor dieper lakwerk is een carrosserie de juiste plek; dat doen wij niet. Krasjes in de blanke lak kunnen we vaak wegpolijsten: we tonen je vooraf wat haalbaar is.</p>`,
      },
    ],
    vragen: [
      { vraag: 'Hoeveel dagen voor de inspectie laat ik de wagen best reinigen?', antwoord: 'Een tot drie dagen vooraf is ideaal. Dan is de wagen nog proper en hebben stoffen zetels tijd om volledig te drogen.' },
      { vraag: 'Rekent de leasemaatschappij een vuile wagen aan?', antwoord: 'Vaak wel: een reinigingskost, en soms schade die onder het vuil niet goed te beoordelen was. Kijk in je inleverhandleiding wat jouw maatschappij vraagt.' },
      { vraag: 'Kan de reiniging op de parking van mijn werk?', antwoord: 'Ja. We werken volledig mobiel; zet bij je afspraak in het vak “Nog iets dat we moeten weten?” waar de wagen staat en of er water en stroom in de buurt zijn.' },
    ],
  },
  {
    slug: 'wat-kost-auto-laten-poetsen',
    titel: 'Wat kost het om je auto te laten poetsen?',
    seoTitel: 'Auto laten poetsen: wat kost het?',
    beschrijving: 'Wat betaal je voor een handwas, interieurreiniging, polijstbeurt of keramische coating in Vlaanderen? Prijzen, waar het verschil vandaan komt en waar je op let.',
    intro: 'De prijs om je auto te laten poetsen loopt sterk uiteen: van een paar euro in de wasstraat tot honderden euro voor een polijstbeurt met coating. Hier lees je wat je voor dat geld krijgt, en wat het bij ons kost.',
    datum: '2026-12-08',
    leestijd: 4,
    diensten: ['volledige-detailing', 'exterieur-handwas', 'interieurreiniging'],
    secties: [
      {
        kop: 'Waarom de prijzen zo verschillen',
        html: `<p>Bij autopoetsen betaal je vooral voor tijd. Een snelle wasbeurt duurt een half uur, een grondige interieurreiniging twee tot drie uur, een polijstbeurt al snel een volle werkdag. Daarnaast spelen mee:</p>
<ul>
<li><strong>De grootte van de wagen:</strong> een SUV of 7-zitter vraagt meer werk dan een stadswagen.</li>
<li><strong>Hoe vuil hij is:</strong> hondenhaar, zand of vlekken van kinderen kosten extra tijd.</li>
<li><strong>De producten:</strong> een keramische coating kost op zich al meer dan een wax.</li>
<li><strong>Aan huis of in een studio:</strong> een mobiele detailer brengt water, stroom en materiaal mee, jij hoeft je niet te verplaatsen.</li>
</ul>`,
      },
      {
        kop: 'Onze prijzen op een rij',
        html: `<p>Al onze prijzen zijn vanaf-prijzen inclusief 21 % btw, voor een middelgrote personenwagen, bij jou thuis of op het werk:</p>
<table class="tabel">
<thead><tr><th scope="col">Dienst</th><th scope="col" class="bedrag">Vanaf</th></tr></thead>
<tbody>
${diensten.map((d) => `<tr data-onderdeel="dienst:${d.slug}"><td><a href="/diensten/${d.slug}/">${d.titel}</a> <small>(${d.duur})</small></td><td class="bedrag">${euro(d.vanaf)}</td></tr>`).join('\n')}
</tbody>
</table>
<p>Toeslagen (bijvoorbeeld voor een SUV of extreme vervuiling) en de regels voor verplaatsing vind je op de <a href="/prijzen/">prijzenpagina</a>.</p>`,
      },
      {
        kop: 'Wasstraat, zelf poetsen of een detailer?',
        html: `<p>De wasstraat is goedkoop en snel, maar de borstels laten fijne krasjes achter die je na verloop van tijd ziet als spinnenwebben in de zon (meer daarover in <a href="/tips/krassen-wasstraat-verwijderen/">krasjes van de wasstraat</a>). Zelf poetsen kan prima als je de tijd, het materiaal en een plek hebt. Een detailer kies je als je een grondig resultaat wilt zonder er zelf een weekend aan te spenderen.</p>`,
      },
      {
        kop: 'Zo haal je het meeste uit je budget',
        html: `<ul>
<li>Kies één keer per jaar een <a href="/diensten/volledige-detailing/">volledige detailing</a> en tussendoor een handwas: zo blijft de wagen het hele jaar verzorgd.</li>
<li>Laat een nieuwe wagen meteen beschermen: dat is goedkoper dan later krassen wegpolijsten.</li>
<li>Kies je een vaste formule, bijvoorbeeld elke maand een handwas? Plan dan telkens op dezelfde weekdag: dan rijden we efficiënter.</li>
</ul>`,
      },
    ],
    vragen: [
      { vraag: 'Is de btw inbegrepen in jullie prijzen?', antwoord: 'Ja, al onze prijzen op de site zijn inclusief 21 % btw.' },
      { vraag: 'Betaal ik extra voor de verplaatsing?', antwoord: verplaatsingTekst + ' Dat zeggen we je altijd vooraf.' },
      { vraag: 'Waarom is een vanaf-prijs geen vaste prijs?', antwoord: 'Omdat elke wagen anders is. Een SUV vol hondenhaar vraagt meer tijd dan een propere stadswagen. Komt er iets bij, dan zeggen we het je voor we beginnen. Zonder jouw akkoord betaal je niet meer dan de vanaf-prijs.' },
    ],
  },
  {
    slug: 'krassen-wasstraat-verwijderen',
    titel: 'Krasjes van de wasstraat: zo kom je ervan af',
    seoTitel: 'Wasstraatkrassen en swirls verwijderen',
    beschrijving: 'Fijne cirkelkrasjes in je lak die je in de zon ziet? Dat zijn swirls, meestal van de wasstraat. Waar ze vandaan komen, hoe polijsten ze weghaalt en hoe je nieuwe krassen voorkomt.',
    intro: 'Sta je met je wagen in de zon en zie je fijne cirkeltjes in de lak, als een spinnenweb rond de weerspiegeling? Dat zijn swirls of wasstraatkrassen. Ze zijn bijna altijd weg te werken, en makkelijk te voorkomen.',
    datum: '2026-12-08',
    leestijd: 4,
    diensten: ['polijsten', 'exterieur-handwas', 'keramische-coating'],
    secties: [
      {
        kop: 'Waar komen ze vandaan?',
        html: `<p>Swirls zijn duizenden piepkleine krasjes in de bovenste laag van je lak, de blanke lak. Ze ontstaan wanneer vuil over de lak wordt gewreven:</p>
<ul>
<li>borstels in de wasstraat, die het zand van de vorige wagen nog meedragen;</li>
<li>wassen met één emmer of een spons, waardoor je het vuil opnieuw over de lak haalt;</li>
<li>droogwrijven met een oude handdoek of een zeem;</li>
<li>stof of sneeuw wegvegen met een borstel of je mouw.</li>
</ul>
<p>Op donkere wagens zie je ze het snelst, maar ook een witte of zilveren lak wordt er doffer door.</p>`,
      },
      {
        kop: 'Swirl of echte kras?',
        html: `<p>Doe de nageltest: glijdt je nagel over de kras zonder te haken, dan zit hij in de blanke lak en kan polijsten hem meestal weghalen. Blijft je nagel haken, dan zit de kras dieper. Die wordt na het polijsten veel minder zichtbaar, maar verdwijnt niet altijd helemaal.</p>`,
      },
      {
        kop: 'Hoe polijsten de krasjes weghaalt',
        html: `<p>Bij <a href="/diensten/polijsten/">polijsten</a> halen we met een machine en een fijn schuurmiddel een flinterdun laagje blanke lak weg, tot onder de krasjes. De lak wordt weer vlak en weerkaatst het licht opnieuw strak.</p>
<p>Omdat je maar een beperkte laag blanke lak hebt, meten we eerst de laagdikte. Een eenstaps polijstbeurt (vanaf ${p('polijsten')}) haalt het grootste deel van de swirls weg en geeft veel glans terug. Een tweestapscorrectie gaat dieper, voor wagens met veel of zwaardere krassen.</p>`,
      },
      {
        kop: 'Waarom polish uit de winkel vaak tegenvalt',
        html: `<p>Veel producten om met de hand aan te brengen bevatten vulmiddelen of wax. Ze vullen de krasjes op, zodat ze er even minder zichtbaar uitzien, maar na een paar wasbeurten is het effect weg. Echt wegwerken vraagt een machine, de juiste pads en ervaring.</p>`,
      },
      {
        kop: 'Nieuwe krassen voorkomen',
        html: `<ul>
<li>Sla de wasstraat met borstels over, of kies contactloos wassen.</li>
<li>Was met de twee-emmermethode en een schone washandschoen, zoals bij onze <a href="/diensten/exterieur-handwas/">handwas</a>.</li>
<li>Droog met een zachte microvezeldoek, zonder te wrijven.</li>
<li>Bescherm de lak na het polijsten met een sealant of een <a href="/diensten/keramische-coating/">keramische coating</a>: vuil hecht minder en wassen gaat makkelijker.</li>
</ul>`,
      },
    ],
    vragen: [
      { vraag: 'Komen de krasjes na het polijsten terug?', antwoord: 'Niet vanzelf. Nieuwe krasjes ontstaan wel weer als je opnieuw door de wasstraat gaat of verkeerd wast. Met een veilige wasmethode blijft het resultaat jaren mooi.' },
      { vraag: 'Hoe vaak kan je een wagen polijsten?', antwoord: 'Een paar keer in het leven van een wagen, omdat er telkens wat blanke lak verdwijnt. Daarom meten we eerst de laagdikte en polijsten we niet dieper dan nodig.' },
      { vraag: 'Kan polijsten bij mij thuis?', antwoord: 'Ja, in een garage of carport, uit de felle zon en de regen. Heb je geen overdekte plek, zet het dan bij je afspraak in het vak “Nog iets dat we moeten weten?”.' },
    ],
  },
  {
    slug: 'auto-strooizout-winter',
    titel: 'Je auto en strooizout: zo kom je de winter door',
    seoTitel: 'Strooizout en je auto: wintertips',
    beschrijving: 'Strooizout tast lak, velgen en onderkant van je wagen aan. Hoe vaak was je in de winter, wat doe je beter niet en hoe bescherm je je auto vooraf? Tips voor Vlaanderen.',
    intro: 'In de winter rijdt je wagen dagelijks door een mengsel van water, zout en vuil. Dat zout blijft overal hangen: op de lak, in de velgen en aan de onderkant. Met een paar gewoonten beperk je de schade.',
    datum: '2026-12-08',
    leestijd: 3,
    diensten: ['exterieur-handwas', 'volledige-detailing', 'keramische-coating'],
    secties: [
      {
        kop: 'Wat zout met je wagen doet',
        html: `<p>Strooizout lost op in het water dat tegen je wagen spat. Dat zoute water versnelt roest op plekken waar de lak beschadigd is, zoals steenslag, en aan de onderkant. Op de lak en de velgen laat het een grijze waas achter die steeds moeilijker loskomt. Remstof dat zich ermee mengt, bijt zich vast in de velgen.</p>`,
      },
      {
        kop: 'Hoe vaak wassen in de winter?',
        html: `<p>Was je wagen na een periode met veel strooien, en zeker na een vorstperiode zodra het weer boven nul is. Een keer om de twee à drie weken is voor de meeste wagens een goed ritme. Wacht niet tot de lente: hoe langer het zout blijft zitten, hoe meer kwaad het doet.</p>
<ul>
<li>Spoel eerst de wielkasten en de onderkant goed af.</li>
<li>Was niet bij vorst: water bevriest in deursloten en rubbers.</li>
<li>Droog de deurrubbers en zet ze eventueel in met een rubberverzorger, zodat de deuren niet vastvriezen.</li>
</ul>`,
      },
      {
        kop: 'Vooraf beschermen is het makkelijkst',
        html: `<p>Een beschermlaag op de lak en de velgen zorgt dat zout en vuil minder hechten en bij het wassen sneller loskomen. Een sealant gaat een paar maanden mee, ideaal om voor de winter aan te brengen. Wil je dat niet elk jaar opnieuw, dan is een <a href="/diensten/keramische-coating/">keramische coating</a> de duurzame keuze (lees ook <a href="/tips/keramische-coating-of-wax/">coating of wax</a>).</p>`,
      },
      {
        kop: 'Vergeet het interieur niet',
        html: `<p>Natte schoenen brengen zout en zand naar binnen. Dat laat witte randen achter op de matten en houdt vocht vast, wat aanslag op de ramen en een muffe geur geeft. Rubberen matten in de winter helpen. In de lente doet een <a href="/diensten/interieurreiniging/">interieurreiniging</a> wonderen.</p>`,
      },
    ],
    vragen: [
      { vraag: 'Wassen jullie ook in de winter?', antwoord: 'Ja, zolang het niet vriest. Vriest het op de dag van je afspraak, dan zoeken we samen een ander moment of werken we in je garage.' },
      { vraag: 'Is de wasstraat in de winter dan toch beter dan niets?', antwoord: 'Zout laten zitten is erger dan een paar extra krasjes. Kan je niet anders, kies dan liever een contactloze wasbeurt dan een met borstels.' },
    ],
  },
  {
    slug: 'auto-verkoopklaar-maken',
    titel: 'Je auto verkoopklaar maken: meer opbrengst in een paar uur',
    seoTitel: 'Auto verkoopklaar maken: tips voor meer opbrengst',
    beschrijving: 'Je wagen verkopen of inruilen? Een propere, glanzende auto verkoopt sneller en beter. Wat je zelf doet, wat je beter laat doen en hoe je goede advertentiefoto’s maakt.',
    intro: 'Een koper beslist in een paar seconden, op basis van de foto’s en de eerste indruk. Een wagen die er verzorgd uitziet, wekt vertrouwen: de koper gaat ervan uit dat hij ook technisch goed onderhouden is.',
    datum: '2026-12-08',
    leestijd: 3,
    diensten: ['volledige-detailing', 'polijsten', 'interieurreiniging'],
    secties: [
      {
        kop: 'Wat kopers als eerste zien',
        html: `<ul>
<li><strong>De lak:</strong> glans of dof, swirls in de zon.</li>
<li><strong>De velgen:</strong> remstof dat vastgebakken zit, valt meteen op.</li>
<li><strong>Het interieur:</strong> vlekken in de zetels, kruimels in de naden, een vuil stuur.</li>
<li><strong>De geur:</strong> rook, hond of een muffe geur jaagt kopers weg.</li>
</ul>`,
      },
      {
        kop: 'Zelf doen',
        html: `<ul>
<li>Haal alles uit de wagen: ook het handschoenkastje, de koffer en de deurvakken.</li>
<li>Zoek de papieren bij elkaar: onderhoudsboekje, facturen, keuringsbewijs, beide sleutels.</li>
<li>Laat kleine technische zaken in orde brengen, zoals een lampje of een ruitenwisser.</li>
</ul>`,
      },
      {
        kop: 'Laten doen',
        html: `<p>Met een <a href="/diensten/volledige-detailing/">volledige detailing</a> (vanaf ${p('volledige-detailing')}) gaat de wagen binnen en buiten volledig onder handen, inclusief vliegroest en teer van de lak. Is de lak dof of zitten er veel krasjes in, dan maakt een eenstaps <a href="/diensten/polijsten/">polijstbeurt</a> op foto’s het grootste verschil. Een sterke geur of vlekken pakken we aan met een <a href="/diensten/interieurreiniging/">interieurreiniging</a>.</p>`,
      },
      {
        kop: 'Foto’s voor je advertentie',
        html: `<ul>
<li>Fotografeer direct na de beurt, bij bewolkt weer of vlak voor zonsondergang: dan zie je geen harde reflecties.</li>
<li>Kies een rustige achtergrond, zonder andere wagens of vuilnisbakken.</li>
<li>Neem de wagen van alle kanten, van schuin voor en schuin achter, en het interieur met open deuren.</li>
<li>Zet de wielen recht en het stuur in het midden.</li>
</ul>`,
      },
    ],
    vragen: [
      { vraag: 'Loont het om voor de verkoop te laten poetsen?', antwoord: 'Meestal wel. Een verzorgde wagen verkoopt sneller en je staat sterker bij het onderhandelen. Bij inruil bij een garage is het verschil kleiner, maar een propere wagen geeft ook daar een betere eerste indruk.' },
      { vraag: 'Hoeveel dagen voor de verkoop laat ik hem reinigen?', antwoord: 'Zo kort mogelijk voor je de foto’s maakt, dan glanst hij het mooist. Na een interieurreiniging laat je stoffen zetels een paar uur drogen.' },
    ],
  },
];
