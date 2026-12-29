// Aircraft, policies, technologies, events and initial destinations.
// Bedragen in duizenden euro's, prognoses per week.
const cities = `LHR Londen 370 2300 16 EU
CPH Kopenhagen 635 1580 11 EU
BCN Barcelona 1240 2050 12 EU
FCO Rome 1300 1780 11 EU
OSL Oslo 960 1500 10 EU
BER Berlijn 590 1840 10 EU
CDG Parijs 400 2050 15 EU
DUB Dublin 750 1380 9 EU
VIE Wenen 960 1510 10 EU
ATH Athene 2180 1580 9 EU
LIS Lissabon 1850 1840 10 EU
KEF Reykjavik 2040 1100 8 EU
HEL Helsinki 1520 1280 8 EU
WAW Warschau 1100 1260 7 EU
EDI Edinburgh 670 1340 8 EU
ZRH Zürich 606 1420 14 EU
AGP Málaga 1880 1580 8 EU
IST Istanbul 2190 1900 10 ME
CAI Caïro 3290 1600 9 ME
DXB Dubai 5170 2370 14 ME
DOH Doha 4920 1800 11 ME
DEL Delhi 6370 2150 9 AS
SIN Singapore 10510 2520 14 AS
HND Tokio 9310 2920 17 AS
BKK Bangkok 9190 2660 10 AS
ICN Seoul 8560 2090 13 AS
HKG Hongkong 9280 2460 15 AS
JFK New_York 5850 3200 18 NA
YYZ Toronto 5990 2190 13 NA
MIA Miami 7440 2110 12 NA
LAX Los_Angeles 8950 2520 15 NA
SFO San_Francisco 8790 2240 16 NA
MEX Mexico-Stad 9210 1930 11 NA
GRU São_Paulo 9790 2180 10 SA
EZE Buenos_Aires 11440 2040 10 SA
BOG Bogotá 8840 1820 9 SA
CMN Casablanca 2330 1400 7 AF
JNB Johannesburg 9020 2020 10 AF
NBO Nairobi 6670 1690 8 AF
CPT Kaapstad 9690 2150 9 AF
PER Perth 14130 1950 14 OC`
  .split("\n")
  .map((l) => {
    let [id, name, d, p, fee, zone] = l.split(" ");
    return { id, name: name.replace("_", " "), d: +d, p: +p, fee: +fee, zone };
  });
const planes = [
  ["Swift 90", 90, 2500, 1.8, 27, 410],
  ["Atlas 160", 160, 4800, 2.55, 48, 700],
  ["Atlas 210X", 210, 6800, 2.94, 71, 1100],
  ["Horizon 300", 300, 11200, 5.1, 129, 2200],
  ["Horizon UL", 352, 15500, 5.55, 173, 3300],
];
const policies = {
  Personeel: [
    "Teamtoeslag|Extra budget voor hogere moraal",
    "Reserveteam|Vangt uitval op",
    "Simulatoruren|Minder slijtage",
    "Rustdagen|Meer moraal, minder vlieguren",
  ],
  Onderhoud: [
    "Inspecties|Vertraag slijtage",
    "Onderdelenvoorraad|Minder vertraging",
    "Hangarcapaciteit|Goedkopere revisies",
    "Nachtploeg|Extra vlieguren",
  ],
  Processen: [
    "Grondafhandeling|Lagere afhandelingskosten",
    "Maaltijdplanning|Lagere maaltijdkosten",
    "Roosteroptimalisatie|Meer vlieguren",
    "Zelfservice|Lagere servicekosten",
  ],
  Brandstof: [
    "Prijsdekking|Tot 100% tegen € 840 per ton",
    "Zuinig taxiën|Lagere brandstofkosten",
    "Duurzame kerosine|Minder uitstoot, hogere prijs",
    "Tankplanning|Lagere inkoopprijs",
  ],
  Marketing: [
    "Naamsbekendheid|Meer vraag op alle lijnen",
    "Vakantiecampagne|Meer vraag in het hoogseizoen",
    "Zakelijke verkoop|Extra opbrengst op dure luchthavens",
    "Introductieactie|Meer vraag op nieuwe routes",
  ],
  Markt: [
    "Prijsanalyse|Minder prijsgevoelige klanten",
    "Overstapnetwerk|Meer vraag per extra route",
    "Vrachtverkoop|€ 24 minder afhandelingskosten per ton per niveau",
    "Concurrentieanalyse|Remt marktdruk",
  ],
  Klanten: [
    "Maaltijden|Meer comfort per reiziger",
    "Loyaliteitsprogramma|Meer terugkerende klanten",
    "Klantenservice|Hoger klantoordeel",
    "Beenruimte|Meer comfort, minder stoelen",
  ],
  Luchthaven: [
    "Priority gates|Sneller vertrek",
    "Slotrechten|Meer retourvluchten per week",
    "Bagagesysteem|Minder kwijtgeraakte koffers",
    "Snelle omkeer|Hoger urenbudget",
  ],
  Politiek: [
    "Luchtvaartverdragen|Korting op rechten buiten Europa",
    "Geluidsbeleid|Lagere nachttoeslag",
    "Klimaatfonds|Lagere CO₂-heffing",
    "Lokale banen|Meer politiek draagvlak",
  ],
  Technologie: [
    "Routeoptimalisatie|Kortere vliegafstand",
    "Voorspellend onderhoud|Minder slijtage",
    "Boekingsplatform|Minder commissie",
    "Digitale planning|Minder vertragingen en netwerkkosten",
  ],
};
const keys = Object.keys(policies);
const projects = [
  "Composietvleugels|6% minder verbruik",
  "Trans-Atlantisch certificaat|Horizon 300 beschikbaar",
  "Slimme gates|15% meer vlieguren",
  "Interline|12% meer vraag buiten Europa",
  "Ultralange afstand|Horizon UL beschikbaar",
  "Zelfservice|€ 4 minder kosten per passagier",
  "Waterstof op het platform|20% lagere uitstoot",
  "Autonome bagage|Plus 6 punten stiptheid",
];
const news = [
  ["Storm boven de Noordzee", "time", -18, 2, "Boek extra grondteams"],
  ["Olie-export beperkt", "fuel", 0.54, 8, "Leg een noodvoorraad aan"],
  ["Piloten dreigen met acties", "morale", -22, 5, "Bied een eenmalige bonus"],
  ["Nieuwe CO₂-heffing", "tax", 0.85, 13, "Koop emissierechten"],
  [
    "Reisadvies aangescherpt",
    "demand",
    -0.39,
    7,
    "Verplaats verkoop naar partners",
  ],
  ["Storing bij de bagageband", "quality", -21, 3, "Huur mobiele banden"],
  [
    "Prijsvechter start een offensief",
    "demand",
    -0.28,
    10,
    "Zet een reclamecampagne in",
  ],
  [
    "Conflict rond overvliegrechten",
    "fuel",
    0.25,
    9,
    "Koop alternatieve corridors",
  ],
  [
    "Hogesnelheidslijn geopend",
    "demand",
    -0.23,
    12,
    "Verkoop treinaansluitingen",
  ],
  [
    "Tekort aan reserveonderdelen",
    "wear",
    1.25,
    5,
    "Koop bij een tweede leverancier",
  ],
  ["Vulkanische aswolk", "time", -27, 2, "Plan omleidingen"],
  ["Visumregels versoepeld", "demand", 0.25, 8, "Sluit een distributiedeal"],
  ["Internationaal sporttoernooi", "demand", 0.45, 3, "Sponsor het evenement"],
  ["Nieuwe raffinaderij", "fuel", -0.23, 6, "Reserveer extra volumes"],
  ["Toerismebeurs", "quality", 10, 5, "Word hoofdsponsor"],
  [
    "Inspectieronde van de overheid",
    "tax",
    0.45,
    6,
    "Laat een externe audit doen",
  ],
];
