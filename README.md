# Datenburg – Schicht in der Verkehrszentrale

Lernspiel zum Thema **Verkehr und Mobilität / Big Data** (Informatik).
Man leitet drei Schichten lang die Verkehrszentrale einer erfundenen Stadt, reagiert auf Alarme und lernt dabei:

1. Wofür wird Big Data im Verkehr eingesetzt? (Schicht 1)
2. Welche Daten werden gesammelt und wie werden sie angewendet? (Schicht 2)
3. Welche Vor- und Nachteile gibt es? (Schicht 3 + Finale)

Alle Antworten stehen zusätzlich auf der Wissensseite (`/wissen/`).

## Starten (zum Ausprobieren)

Voraussetzung: [Node.js](https://nodejs.org) ab Version 20.

```bash
npm install
npm run dev
```

Dann im Browser http://localhost:3000 öffnen.

## Auf die eigene Domain bringen

```bash
npm run build
```

Das erzeugt den Ordner **`out/`**. Dessen **Inhalt** (nicht den Ordner selbst) per FTP oder über den Dateimanager deines Webhosters in das Hauptverzeichnis der Domain hochladen – fertig. Es wird kein Server und keine Datenbank gebraucht.

Alternativ: Projekt bei GitHub hochladen und mit Vercel oder Netlify verbinden – die erkennen Next.js automatisch.

**Wichtig:** Liegt die Seite nicht direkt auf der Domain, sondern in einem Unterordner (z. B. `meinedomain.de/datenburg/`), in `next.config.ts` die Zeile `basePath: "/datenburg",` ergänzen und neu bauen.

## Texte ändern

Alle Spieltexte (Ereignisse, Antworten, Punkte, Funksprüche, Schichtberichte) stehen in **`src/data/shifts.ts`**.
Jede Schicht hat dort einen Pool von 12 Ereignissen. Pro Durchgang werden zufällig 5 davon gezogen, noch nicht gespielte zuerst. Neue Ereignisse einfach an die Liste `events` anhängen und in `src/data/scenes.ts` eine Szene mit derselben `id` ergänzen (`npm test` meldet, wenn eine fehlt).

Die Wissensseite steht in `src/app/wissen/page.tsx`.

Nach Änderungen prüfen:

```bash
npm test        # prüft Spiellogik und dass alle Texte vollständig sind
npm run build
```

## Steuerung

- Maus/Touch: Antwort anklicken
- Tastatur: `1`–`4` wählt eine Antwort, `Enter` bestätigt „Weiter“
- Lautsprecher-Button oben rechts schaltet den Alarmton aus

## Aufbau

| Datei | Inhalt |
|---|---|
| `src/data/shifts.ts` | Alle Texte und Punktwerte |
| `src/lib/game.ts` | Spiellogik (Uhr, Alarme, Anzeigen, Game Over) |
| `src/lib/draw.ts` | Zufällige Auswahl der Ereignisse und Alarmzeiten |
| `src/data/scenes.ts` | Was bei jedem Alarm und jeder Antwort live auf der Karte passiert |
| `src/lib/traffic.ts` | Verkehrssimulation (Abstand, Ampeln, Hindernisse, Umleitungen) |
| `src/lib/drawTraffic.ts` | Zeichnet Verkehr und Ereignisse auf die Karte |
| `src/app/page.tsx` | Spielseite |
| `src/components/` | Zentrale, Stadtkarte, Alarm, Overlays, Finale |
| `src/app/wissen/page.tsx` | Wissensseite mit Quellen |
