# Datenburg – Schicht in der Verkehrszentrale (Design, kurz)

Stand: 2026-12-10 · freigegeben im Chat

## Wozu
Schulprojekt, Thema „Verkehr und Mobilität“, Bereich Informatik. Ein kurzes Lernspiel auf einer Website beantwortet drei Fragen:
1. Wofür wird Big Data im Verkehr eingesetzt?
2. Welche Daten werden gesammelt und wie werden sie angewendet?
3. Welche Vor- und Nachteile gibt es?

Die Website wird selbst auf einer eigenen Domain veröffentlicht (kein Artifact-Link nötig).

## Ziele
- Spielprinzip wie bei FNAF: man sitzt in einer Zentrale, Ereignisse kommen mit Alarm und Countdown, man muss bis Schichtende durchhalten.
- Alle drei Fragen vollständig abgedeckt (Spiel + Wissensseite).
- Schnell programmierbar, klein im Umfang.

## Nicht-Ziele / Anti-Ziele
- Keine Figuren, Grafiken, Namen oder Sounds aus FNAF – nur das Prinzip. Kein Grusel, keine Jumpscares.
- Kein Server, keine Datenbank, keine Logins.
- Keine aufwendige Simulation, keine Bilddateien.

## Aufbau
- **Start (`/`)**: Titel, Name eingeben, „Schicht beginnen“.
- **3 Schichten**, Uhr 06:00 → 09:00, je ca. 2–3 Minuten, je 5 Ereignisse, zufällig aus einem Pool von 12 gezogen (Themen unten sind Beispiele):
  - Schicht 1 → Frage 1 (Ampelsteuerung, Unfall/Umleitung, ÖPNV-Planung, Rettungswagen, vorausschauende Wartung)
  - Schicht 2 → Frage 2 (passende Datenquelle wählen: Handy-GPS, Induktionsschleifen, Kameras, Ticketdaten, Fahrzeugsensoren, Mobilfunkdaten, Wetter)
  - Schicht 3 → Frage 3 (Dilemmata: Versicherung kauft Daten, Polizei will Bewegungsprofil, Hackerangriff, Algorithmus schickt Verkehr durchs Wohngebiet, Gesichtserkennung)
- Vor jeder Schicht: Funkspruch der Schichtleiterin (Einweisung). Nach jeder Schicht: Schichtbericht = Antwort auf die Frage.
- **Zentrale-Bildschirm**: Uhr, zwei Anzeigen (Verkehrsfluss, Vertrauen), Monitor mit Stadtkarte (SVG, Autos, Stau blinkt rot), Alarm-Panel mit Optionen + Countdown, Leiste mit Datenquellen.
- Läuft der Countdown ab, zählt die schlechteste Option. Nach jeder Entscheidung pausiert die Uhr, eine Info-Karte erklärt den Hintergrund.
- Fällt eine Anzeige auf 0 → Game Over mit Erklärung → Schicht neu starten.
- **Finale**: „Was die Zentrale über dich weiß“ – Karte mit Datenpunkten, daraus Wohnort/Schule/Hobby, dazu der Fakt aus „Unique in the Crowd“ (de Montjoye et al., 2013: 4 Orts-/Zeitpunkte identifizieren 95 % der Personen). Danach Vor-/Nachteile-Übersicht.
- **Wissensseite (`/wissen`)**: die drei Fragen ausführlich mit Quellen.

## Technik (entschieden)
- Next.js (App Router) + TypeScript + Tailwind.
- Statischer Export (`output: "export"`) → Ordner `out/` kann auf jede Domain hochgeladen werden.
- Alle Ereignisse in einer Datei (`src/data/events.ts`), damit Texte leicht änderbar sind.
- Ausgelegt für Laptop/Beamer mit Maus, auf dem Handy benutzbar.

## Ansätze
- **Gewählt:** Ein Spielbildschirm als Zustandsmaschine (React `useReducer`), Ereignisse datengetrieben. Schnell, übersichtlich, leicht erweiterbar.
- Verworfen: Canvas-Spiel-Engine (zu aufwendig für den Zweck); reine Quiz-Seite (kein Zentrale-Gefühl).

## Dem Builder überlassen
Genaue Texte, Zahlenwerte der Anzeigen, Farben/Effekte, Layout-Details.
