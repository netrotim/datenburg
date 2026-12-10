import type { DataSource, Shift } from "./types";

/*
 * Alle Texte des Spiels stehen in dieser Datei.
 * flow  = Änderung der Anzeige „Verkehrsfluss“ (Start: 70, Bereich 0–100)
 * trust = Änderung der Anzeige „Vertrauen“      (Start: 70, Bereich 0–100)
 * at    = Spielminute, ab der der Alarm kommt (0 = 06:00, 180 = 09:00)
 */

export const DATA_SOURCES: DataSource[] = [
  { id: "gps", icon: "📱", name: "Handy-GPS" },
  { id: "schleife", icon: "🧲", name: "Induktionsschleifen" },
  { id: "kamera", icon: "📷", name: "Kameras" },
  { id: "ticket", icon: "🎫", name: "Ticket- & Fahrgastdaten" },
  { id: "fahrzeug", icon: "🚗", name: "Fahrzeugsensoren" },
  { id: "mobilfunk", icon: "📡", name: "Mobilfunkdaten" },
  { id: "wetter", icon: "🌦️", name: "Wetterdaten" },
];

export const SHIFTS: Shift[] = [
  // ───────────────────────── Schicht 1 ─────────────────────────
  {
    number: 1,
    question: "Wofür wird Big Data im Verkehr eingesetzt?",
    briefing: [
      "Guten Morgen und willkommen in der Verkehrszentrale von Datenburg! Ich bin Kim, deine Schichtleiterin.",
      "Gleich beginnt die Rushhour. Bis 09:00 Uhr bist du dafür verantwortlich, dass der Verkehr fließt.",
      "Oben siehst du zwei Anzeigen: Verkehrsfluss und Vertrauen der Bürger. Fällt eine davon auf null, ist deine Schicht vorbei.",
      "Wenn ein Alarm kommt, hast du 20 Sekunden zum Entscheiden. Solange ein Alarm offen ist, sinkt der Verkehrsfluss.",
      "Heute lernst du, wofür wir die ganzen Daten überhaupt benutzen.",
    ],
    events: [
      {
        id: "stau-kreuzung",
        at: 10,
        spot: "kreuzung",
        title: "Stau an der Hauptkreuzung",
        text: "An der Kreuzung Bahnhofstraße stehen 40 Autos. Die Ampel schaltet stur nach einem festen Zeitplan – egal, wie viel los ist.",
        options: [
          {
            label: "Ampeln datengesteuert schalten (grüne Welle)",
            flow: 15,
            trust: 0,
            source: "schleife",
            feedback: "Die Ampeln reagieren jetzt auf den echten Verkehr und sind aufeinander abgestimmt. Die Autos rollen wieder.",
          },
          {
            label: "Polizist zur Kreuzung schicken",
            flow: -5,
            trust: 0,
            feedback: "Hilft ein bisschen – ist aber langsam, teuer und klappt nur an einer Kreuzung.",
          },
          {
            label: "Ampelzeiten so lassen",
            flow: -15,
            trust: 0,
            feedback: "Der feste Zeitplan passt nicht zur Rushhour. Der Stau wächst bis zur nächsten Kreuzung.",
          },
        ],
        info: "Adaptive Ampelsteuerung: Sensoren zählen die Fahrzeuge an jeder Zufahrt. Ein Programm berechnet daraus laufend die besten Grünphasen und stimmt mehrere Ampeln aufeinander ab – so entsteht eine „grüne Welle“.",
      },
      {
        id: "unfall-b12",
        at: 45,
        spot: "b12",
        title: "Unfall auf der B12",
        text: "Zwei Autos sind zusammengestoßen, eine Spur ist gesperrt. Hunderte Autofahrer sind auf dem Weg dorthin – ihre Navis wissen noch nichts davon.",
        options: [
          {
            label: "Navi-Apps informieren und Umleitungen berechnen lassen",
            flow: 15,
            trust: 0,
            source: "gps",
            feedback: "Die Navi-Apps verteilen die Autos auf andere Straßen. Der Stau bleibt klein.",
          },
          {
            label: "Durchsage im Radio-Verkehrsfunk",
            flow: -5,
            trust: 0,
            feedback: "Erreicht nur einen Teil der Fahrer – und kommt erst Minuten später.",
          },
          {
            label: "Warten, bis der Unfall geräumt ist",
            flow: -15,
            trust: 0,
            feedback: "Alle fahren weiter auf die B12. Der Stau ist nach 10 Minuten drei Kilometer lang.",
          },
        ],
        info: "Stauerkennung und Prognose: Navi-Apps sammeln anonymisierte Standort- und Geschwindigkeitsdaten von Millionen Handys. Werden auf einer Straße plötzlich viele Handys langsam, erkennt das System einen Stau und berechnet Umleitungen. Mit alten Daten sagen Algorithmen außerdem voraus, wo es morgen um 8 Uhr staut.",
      },
      {
        id: "bus-voll",
        at: 80,
        spot: "bahnhof",
        title: "Linie 7 ist überfüllt",
        text: "Die Fahrgastzähler melden: Der Bus der Linie 7 ist zu 130 % voll. An den Haltestellen bleiben Schülerinnen und Schüler stehen.",
        options: [
          {
            label: "Zusätzlichen Bus schicken und Fahrplan anpassen",
            flow: 10,
            trust: 5,
            source: "ticket",
            feedback: "Ein Verstärkerbus fährt los. Die Auswertung zeigt außerdem: Linie 7 braucht morgens dauerhaft einen dichteren Takt.",
          },
          {
            label: "Nichts tun – der nächste Bus kommt in 20 Minuten",
            flow: -10,
            trust: -5,
            feedback: "Viele steigen genervt aufs Auto um – noch mehr Verkehr auf den Straßen.",
          },
        ],
        info: "Planung von Bus und Bahn: Sensoren an den Bustüren zählen, wer ein- und aussteigt. Dazu kommen Ticket- und App-Daten. Verkehrsbetriebe sehen so, welche Linien wann voll sind, und passen Takt, Busgröße und neue Linien an.",
      },
      {
        id: "rettungswagen",
        at: 115,
        spot: "innenstadt",
        title: "Rettungswagen im Einsatz",
        text: "Ein Rettungswagen muss vom Krankenhaus quer durch die volle Innenstadt zu einem Notfall.",
        options: [
          {
            label: "Ampeln auf seiner Route vorab auf Grün schalten",
            flow: 5,
            trust: 10,
            source: "gps",
            feedback: "Die Ampeln schalten nacheinander auf Grün, die Kreuzungen sind frei. Der Rettungswagen ist mehrere Minuten schneller da.",
          },
          {
            label: "Er hat ja Blaulicht – normal fahren lassen",
            flow: -10,
            trust: -10,
            feedback: "An jeder roten Ampel muss er abbremsen und sich durch den Stau schieben. Er verliert wertvolle Zeit.",
          },
        ],
        info: "Vorrang für Einsatzfahrzeuge: Das GPS des Rettungswagens meldet laufend seine Position. Die Zentrale weiß, welche Ampeln er als Nächstes erreicht, und gibt ihm automatisch Grün. Genauso bekommen in vielen Städten Busse und Straßenbahnen Vorrang an Ampeln.",
      },
      {
        id: "weiche",
        at: 145,
        spot: "bahnhof",
        title: "Weiche meldet Auffälligkeiten",
        text: "Die Sensoren einer Bahnweiche zeigen: Ihr Motor braucht seit einer Woche immer mehr Strom. Noch funktioniert alles.",
        options: [
          {
            label: "Wartung für heute Nacht einplanen",
            flow: 10,
            trust: 0,
            feedback: "Der Techniker findet ein verschlissenes Teil und tauscht es aus. Ein Ausfall mitten in der Rushhour wurde verhindert.",
          },
          {
            label: "Abwarten – sie funktioniert ja noch",
            flow: -20,
            trust: 0,
            feedback: "Zwei Tage später fällt die Weiche aus. Züge fallen aus, alle steigen ins Auto – die Straßen sind dicht.",
          },
        ],
        info: "Vorausschauende Wartung (Predictive Maintenance): Sensoren an Weichen, Zügen und Bussen messen zum Beispiel Strom, Temperatur und Vibrationen. Algorithmen erkennen ungewöhnliche Muster, bevor etwas kaputtgeht. So wird repariert, bevor es zum Ausfall kommt.",
      },
    ],
    report: [
      "Verkehrssteuerung: Ampeln passen ihre Grünphasen an den echten Verkehr an (grüne Welle).",
      "Stauerkennung und Prognose: Navi-Apps erkennen Staus live und berechnen Umleitungen.",
      "Planung von Bus und Bahn: Fahrgastzahlen zeigen, wo Busse fehlen oder der Takt zu dünn ist.",
      "Rettung und Sicherheit: Einsatzfahrzeuge bekommen automatisch Grün.",
      "Vorausschauende Wartung: Sensoren melden Verschleiß, bevor Weichen, Züge oder Busse ausfallen.",
      "Außerdem: autonomes Fahren, Carsharing, E-Scooter und Paketdienste funktionieren nur mit großen Datenmengen.",
    ],
  },

  // ───────────────────────── Schicht 2 ─────────────────────────
  {
    number: 2,
    question: "Welche Daten werden gesammelt – und wie werden sie genutzt?",
    briefing: [
      "Gut gemacht gestern! Heute wird es technischer.",
      "Wir haben viele Datenquellen: Handys, Sensoren in der Straße, Kameras, Autos, Tickets, Mobilfunk und Wetter.",
      "Bei jedem Alarm musst du die richtige Datenquelle auswählen. Die falsche hilft nicht – und kostet Zeit.",
      "Unten in der Leiste leuchten die Quellen auf, die du schon benutzt hast.",
    ],
    events: [
      {
        id: "wo-stau",
        at: 10,
        spot: "b12",
        title: "Wo genau ist der Stau?",
        text: "Auf der Umgehungsstraße wird es langsam. Dort gibt es aber keine Ampeln und keine Kameras. Welche Daten zeigen dir trotzdem, wie schnell die Autos fahren?",
        options: [
          {
            label: "📱 Handy-GPS",
            flow: 15,
            trust: 0,
            source: "gps",
            feedback: "Richtig! Viele Handys und Navis melden regelmäßig ihre Position. Aus Ort und Zeit ergibt sich die Geschwindigkeit – überall, wo Menschen unterwegs sind.",
          },
          {
            label: "🌦️ Wetterdaten",
            flow: -15,
            trust: 0,
            source: "wetter",
            feedback: "Das Wetter erklärt vielleicht, warum es langsam ist – aber nicht, wo genau der Stau steht.",
          },
          {
            label: "🎫 Ticket- & Fahrgastdaten",
            flow: -15,
            trust: 0,
            source: "ticket",
            feedback: "Tickets zeigen Fahrten mit Bus und Bahn – aber nichts über Autos auf der Umgehungsstraße.",
          },
        ],
        info: "Floating Car Data: Autos und Handys senden regelmäßig Standort, Uhrzeit und Geschwindigkeit. Die Punkte werden anonymisiert, zusammengefasst und auf die Straßenkarte gelegt. So entsteht ein Live-Bild des Verkehrs – ganz ohne Sensoren an der Straße. Genau so funktioniert die Stau-Anzeige in Navi-Apps.",
      },
      {
        id: "ampel-zaehlen",
        at: 45,
        spot: "schule",
        title: "Ampel an der Schulstraße",
        text: "Die neue Ampel an der Schulstraße soll der Seitenstraße nur dann Grün geben, wenn dort wirklich ein Auto wartet. Woher weiß die Ampel das?",
        options: [
          {
            label: "🧲 Induktionsschleife in der Fahrbahn",
            flow: 15,
            trust: 0,
            source: "schleife",
            feedback: "Genau! Eine Drahtschleife unter dem Asphalt merkt, wenn ein Fahrzeug darübersteht. Die Ampel weiß: Hier wartet jemand.",
          },
          {
            label: "📱 Handy-GPS",
            flow: -5,
            trust: 0,
            source: "gps",
            feedback: "Nicht in jedem Auto läuft ein Handy mit Navi, und GPS ist auf ein paar Meter ungenau. Für eine einzelne Ampel braucht man einen Sensor direkt vor Ort.",
          },
          {
            label: "📡 Mobilfunkdaten",
            flow: -15,
            trust: 0,
            source: "mobilfunk",
            feedback: "Viel zu ungenau – Mobilfunkdaten zeigen nur grob, in welchem Gebiet ein Handy ist.",
          },
        ],
        info: "Induktionsschleifen sind Drahtschleifen in der Fahrbahn. Fährt ein Auto darüber, verändert das Metall das Magnetfeld, und das System zählt das Fahrzeug. Sie sind der Klassiker unter den Verkehrssensoren und liegen vor sehr vielen Ampeln – achte mal auf die rechteckigen Linien im Asphalt!",
      },
      {
        id: "bruecke-zaehlen",
        at: 80,
        spot: "innenstadt",
        title: "Wer fährt über die Brücke?",
        text: "Die alte Brücke soll saniert werden. Die Stadt muss wissen, wie viele Lkw, Autos und Fahrräder täglich darüberfahren.",
        options: [
          {
            label: "📷 Kameras mit Bilderkennung",
            flow: 15,
            trust: 0,
            source: "kamera",
            feedback: "Richtig! Die Kamera erkennt automatisch, ob ein Lkw, ein Auto oder ein Fahrrad vorbeikommt, und zählt mit.",
          },
          {
            label: "🧲 Induktionsschleifen",
            flow: -5,
            trust: 0,
            source: "schleife",
            feedback: "Schleifen zählen Fahrzeuge, aber Fahrräder erkennen sie schlecht – und Lkw und Auto unterscheiden sie nur grob.",
          },
          {
            label: "🌦️ Wetterdaten",
            flow: -15,
            trust: 0,
            source: "wetter",
            feedback: "Wetter sagt nichts darüber, wer über die Brücke fährt.",
          },
        ],
        info: "Verkehrskameras mit Bilderkennung (KI) zählen Fahrzeuge, unterscheiden Fahrzeugarten und erkennen Unfälle oder Falschfahrer. Datenschutzfreundliche Systeme werten das Bild direkt in der Kamera aus und speichern nur Zahlen – keine Gesichter und keine Kennzeichen.",
      },
      {
        id: "pendler",
        at: 115,
        spot: "wohngebiet",
        title: "Neue Buslinie geplant",
        text: "Die Stadt plant eine neue Buslinie. Dafür muss sie wissen: Aus welchen Stadtteilen fahren morgens die meisten Menschen wohin – egal ob mit Auto, Rad oder Bus?",
        options: [
          {
            label: "📡 Mobilfunkdaten",
            flow: 15,
            trust: 0,
            source: "mobilfunk",
            feedback: "Richtig! Mobilfunkanbieter sehen, mit welchem Funkmast sich Handys verbinden. Anonymisiert und zusammengefasst ergibt das Pendlerströme zwischen den Stadtteilen.",
          },
          {
            label: "🎫 Ticket- & Fahrgastdaten",
            flow: -5,
            trust: 0,
            source: "ticket",
            feedback: "Ticketdaten zeigen nur Menschen, die schon Bus fahren – nicht die, die heute noch mit dem Auto unterwegs sind.",
          },
          {
            label: "🌦️ Wetterdaten",
            flow: -15,
            trust: 0,
            source: "wetter",
            feedback: "Das Wetter verrät nicht, wer wohin pendelt.",
          },
        ],
        info: "Mobilfunkdaten: Jedes eingeschaltete Handy ist ständig mit einem Funkmast verbunden. Daraus können anonymisierte Bewegungsströme berechnet werden, zum Beispiel wie viele Menschen morgens von A nach B pendeln. Städte und Verkehrsbetriebe kaufen solche Auswertungen für die Planung. Ticket- und Fahrgastdaten ergänzen das Bild für Bus und Bahn.",
      },
      {
        id: "ecall",
        at: 145,
        spot: "b12",
        title: "Unfall – aber niemand ruft an",
        text: "Auf der Landstraße hinter der B12 ist ein Auto gegen einen Baum gefahren. Die Fahrerin ist bewusstlos, niemand hat es gesehen. Wie erfährt die Zentrale trotzdem sofort davon?",
        options: [
          {
            label: "🚗 Fahrzeugsensoren (eCall)",
            flow: 10,
            trust: 10,
            source: "fahrzeug",
            feedback: "Richtig! Das Auto erkennt den Aufprall, zum Beispiel über den Airbag-Sensor, und wählt automatisch die 112 – mit genauem Standort.",
          },
          {
            label: "📷 Kameras",
            flow: -10,
            trust: -5,
            source: "kamera",
            feedback: "An der Landstraße hängt keine Kamera – und Kameras rufen keinen Notarzt.",
          },
          {
            label: "📡 Mobilfunkdaten",
            flow: -10,
            trust: -5,
            source: "mobilfunk",
            feedback: "Mobilfunkdaten zeigen nur grob, wo ein Handy ist – aber nicht, dass ein Unfall passiert ist.",
          },
        ],
        info: "Fahrzeugdaten: Moderne Autos haben Dutzende Sensoren für Geschwindigkeit, Bremsen, Airbag, Kameras und Radar. Seit 2018 müssen neue Automodelle in der EU das Notrufsystem eCall haben, das nach einem schweren Unfall automatisch den Notruf wählt. Hersteller sammeln außerdem Fahrdaten, um Autos zu verbessern und autonomes Fahren zu entwickeln.",
      },
    ],
    report: [
      "📱 Handy-GPS (Floating Car Data): Position + Zeit ergibt Geschwindigkeit, daraus entsteht die Live-Verkehrslage.",
      "🧲 Induktionsschleifen: zählen Fahrzeuge an Ampeln und auf Straßen.",
      "📷 Kameras: zählen und unterscheiden Fahrzeuge, erkennen Unfälle.",
      "📡 Mobilfunkdaten: anonymisierte Pendlerströme für die Planung.",
      "🚗 Fahrzeugsensoren: Notruf (eCall), Fahrverhalten, Daten für autonomes Fahren.",
      "🎫 Ticket- & Fahrgastdaten: wer wann mit Bus und Bahn fährt.",
      "🌦️ Wetterdaten: fließen in Stau- und Unfallprognosen mit ein.",
      "Der Weg der Daten ist immer gleich: Sammeln → Speichern → Auswerten (oft mit KI) → Handeln.",
    ],
  },

  // ───────────────────────── Schicht 3 ─────────────────────────
  {
    number: 3,
    question: "Welche Vor- und Nachteile hat Big Data im Verkehr?",
    briefing: [
      "Letzte Schicht. Heute gibt es keine richtigen Antworten mehr – nur Entscheidungen.",
      "Mehr Daten machen den Verkehr besser. Aber die Menschen in Datenburg wollen nicht überwacht werden.",
      "Achte auf beide Anzeigen: Wer nur auf den Verkehr schaut, verliert das Vertrauen. Wer gar keine Daten nutzt, steht im Stau.",
      "Viel Erfolg – ich bin gespannt, wie du dich entscheidest.",
    ],
    events: [
      {
        id: "versicherung",
        at: 10,
        spot: "innenstadt",
        title: "Angebot einer Versicherung",
        text: "Eine Autoversicherung will die Fahrdaten der Stadt kaufen: Wer bremst oft hart? Wer fährt zu schnell? Sie bietet 2 Millionen Euro – genug für 20 neue smarte Ampeln.",
        options: [
          {
            label: "Daten verkaufen",
            flow: 15,
            trust: -30,
            source: "fahrzeug",
            feedback: "Mit dem Geld werden 20 Ampeln modernisiert. Aber viele zahlen jetzt höhere Beiträge – und fühlen sich überwacht.",
          },
          {
            label: "Ablehnen",
            flow: -10,
            trust: 10,
            feedback: "Die Daten bleiben bei der Stadt. Die neuen Ampeln müssen warten.",
          },
        ],
        info: "Daten sind wertvoll, viele Firmen wollen sie haben. Versicherungen bieten schon „Telematik-Tarife“ an: Eine App oder Box zeichnet das Fahrverhalten auf, wer vorsichtig fährt, zahlt weniger. Vorteil: sicheres Fahren wird belohnt. Nachteil: Die Versicherung weiß genau, wann und wie du fährst. In der EU regelt die Datenschutz-Grundverordnung (DSGVO), dass persönliche Daten nur mit Rechtsgrundlage, zum Beispiel mit Einwilligung, weitergegeben werden dürfen.",
      },
      {
        id: "polizei",
        at: 45,
        spot: "wohngebiet",
        title: "Anfrage der Polizei",
        text: "Die Polizei sucht einen Verdächtigen. Sie will alle Bewegungsdaten der letzten Woche aus dem Stadtteil Nord – von allen 8.000 Bewohnern.",
        options: [
          {
            label: "Alle Daten herausgeben",
            flow: 5,
            trust: -25,
            source: "gps",
            feedback: "Der Verdächtige wird gefunden – aber 7.999 Unschuldige wurden mitdurchsucht. Die Zeitung titelt: „Stadt gibt Bewegungsprofile heraus“.",
          },
          {
            label: "Nur mit richterlichem Beschluss – und nur für den Verdächtigen",
            flow: -5,
            trust: 10,
            feedback: "Die Prüfung dauert und bindet dein Team. Aber nur die Daten einer Person werden herausgegeben.",
          },
        ],
        info: "Bewegungsdaten verraten sehr viel: wo jemand wohnt, arbeitet, zum Arzt geht oder wen er trifft. Deshalb dürfen Behörden in Deutschland nur unter strengen Regeln darauf zugreifen, meistens braucht es einen richterlichen Beschluss. Je mehr Daten gesammelt werden, desto größer ist die Versuchung, sie auch für andere Zwecke zu nutzen.",
      },
      {
        id: "hacker",
        at: 80,
        spot: "kreuzung",
        title: "Hackerangriff!",
        text: "Unbekannte sind in das Ampelnetz eingedrungen. An mehreren Kreuzungen zeigen alle Ampeln Rot – die Innenstadt steht still.",
        options: [
          {
            label: "Netz trennen, Ampeln auf Notprogramm (fester Zeitplan)",
            flow: -15,
            trust: 5,
            feedback: "Die Hacker sind draußen. Aber ohne Daten laufen die Ampeln nur noch nach festem Plan – der Verkehr wird zäh.",
          },
          {
            label: "Online bleiben und versuchen, die Hacker auszusperren",
            flow: -5,
            trust: -20,
            feedback: "Es dauert 40 Minuten. In dieser Zeit konnten die Hacker Daten von Tausenden Fahrten kopieren.",
          },
        ],
        info: "Je vernetzter der Verkehr, desto mehr Angriffsfläche gibt es. Forscher der University of Michigan zeigten 2014, dass sie vernetzte Ampeln in einer US-Stadt per Funk steuern konnten, weil das Netz kaum gesichert war. Smarte Systeme brauchen deshalb starke IT-Sicherheit – und einen Notbetrieb, wenn die Technik ausfällt.",
      },
      {
        id: "schleichweg",
        at: 115,
        spot: "wohngebiet",
        title: "Schleichweg durchs Wohngebiet",
        text: "Die Navi-Apps schicken tausende Autos durch eine ruhige Wohnstraße mit Kindergarten – weil sie 2 Minuten schneller ist. Die Anwohner sind wütend.",
        options: [
          {
            label: "Straße für Durchgangsverkehr sperren und an Navi-Anbieter melden",
            flow: -15,
            trust: 15,
            feedback: "Auf der Hauptstraße wird es voller, aber im Wohngebiet ist es wieder ruhig und sicher.",
          },
          {
            label: "Nichts tun – Hauptsache, der Verkehr fließt",
            flow: 10,
            trust: -20,
            source: "gps",
            feedback: "Insgesamt kommen alle etwas schneller voran. Aber Lärm, Abgase und Gefahr landen bei den Anwohnern.",
          },
        ],
        info: "Algorithmen optimieren genau das, was man ihnen vorgibt, zum Beispiel die schnellste Route für einen einzelnen Fahrer. Was für den Einzelnen gut ist, kann für die Stadt schlecht sein. Ein Algorithmus kennt keinen Kindergarten, wenn ihm niemand davon erzählt. Und wenn die Daten falsch oder unvollständig sind, sind es auch seine Empfehlungen.",
      },
      {
        id: "gesichter",
        at: 145,
        spot: "bahnhof",
        title: "Gesichtserkennung am Bahnhof?",
        text: "Eine Firma bietet Kameras mit Gesichtserkennung an. Sie könnten Fahrgastströme genau messen, Schwarzfahrer erkennen und gesuchte Personen finden.",
        options: [
          {
            label: "Gesichtserkennung installieren",
            flow: 10,
            trust: -30,
            source: "kamera",
            feedback: "Die Daten sind genauer als je zuvor. Aber jetzt wird jeder erkannt, der den Bahnhof betritt.",
          },
          {
            label: "Nur anonym zählen – keine Gesichter speichern",
            flow: 5,
            trust: 5,
            source: "kamera",
            feedback: "Die Kameras zählen nur Personen, ohne zu wissen, wer sie sind. Etwas ungenauer, aber datensparsam.",
          },
          {
            label: "Ganz ablehnen",
            flow: -5,
            trust: 5,
            feedback: "Keine neuen Kameras. Die Fahrgastzahlen bleiben Schätzungen.",
          },
        ],
        info: "Gesichtserkennung ist eine der umstrittensten Technologien. Die EU hat mit dem KI-Gesetz (AI Act, 2024) die biometrische Echtzeit-Erkennung im öffentlichen Raum durch die Polizei weitgehend verboten – mit engen Ausnahmen. Ein Gegenmodell heißt Datensparsamkeit: nur so viele Daten sammeln wie nötig, zum Beispiel Personen zählen, ohne sie zu erkennen.",
      },
    ],
    report: [
      "✅ Weniger Stau, kürzere Wege, weniger Abgase und CO₂.",
      "✅ Mehr Sicherheit: schnellere Rettung, weniger Unfälle, Ausfälle werden früh erkannt.",
      "✅ Bessere Planung von Straßen, Bus und Bahn – Geld wird da eingesetzt, wo es gebraucht wird.",
      "❌ Datenschutz: Bewegungsdaten verraten sehr viel über einzelne Menschen.",
      "❌ Missbrauch: Daten können verkauft oder zur Überwachung genutzt werden.",
      "❌ Angreifbarkeit: Vernetzte Systeme können gehackt werden oder ausfallen.",
      "❌ Algorithmen können falsch liegen oder ungerecht sein, wenn Daten fehlen oder falsch sind.",
    ],
  },
];
