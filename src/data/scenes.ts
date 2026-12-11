import type { Effect, Scene, Tone, XY } from "./sceneTypes";
import type { EventOption, GameEvent } from "./types";

/*
 * Was bei jedem Ereignis live auf der Karte passiert.
 * Schlüssel = id des Ereignisses in shifts.ts, outcomes = eine Liste pro Antwort
 * in derselben Reihenfolge. Die Bausteine sind in sceneTypes.ts erklärt.
 */

type Of<T extends Effect["type"]> = Extract<Effect, { type: T }>;
type Time = { start?: number; until?: number };

const note = (x: number, y: number, text: string, tone: Tone = "info", time: Time = {}): Effect => ({
  type: "note", x, y, text, tone, ...time,
});
const zone = (road: Of<"zone">["road"], a: number, b: number, speed: number, more: Partial<Of<"zone">> = {}): Effect => ({
  type: "zone", road, a, b, speed, ...more,
});
const vehicle = (
  kind: Of<"vehicle">["kind"],
  road: Of<"vehicle">["road"],
  dir: Of<"vehicle">["dir"],
  at: number,
  more: Partial<Of<"vehicle">> = {},
): Effect => ({ type: "vehicle", kind, road, dir, at, ...more });
const incident = (kind: Of<"incident">["kind"], x: number, y: number, time: Time = {}): Effect => ({
  type: "incident", kind, x, y, ...time,
});
const crowd = (x: number, y: number, count: number, more: Partial<Of<"crowd">> = {}): Effect => ({
  type: "crowd", x, y, count, ...more,
});
const lights = (mode: Of<"lights">["mode"], time: Time = {}): Effect => ({ type: "lights", mode, ...time });
const data = (from: XY[], to: XY, tone: Tone, time: Time = {}): Effect => ({ type: "data", from, to, tone, ...time });
const scan = (x: number, y: number, r: number, mark: Of<"scan">["mark"], time: Time = {}): Effect => ({
  type: "scan", x, y, r, mark, ...time,
});
const counter = (road: Of<"counter">["road"], at: number): Effect => ({ type: "counter", road, at });
const cells = (...at: XY[]): Effect => ({ type: "cells", at });
const divert = (
  road: Of<"divert">["road"],
  dir: Of<"divert">["dir"],
  to: Of<"divert">["to"],
  toDir: Of<"divert">["toDir"],
  share: number,
  time: Time = {},
): Effect => ({ type: "divert", road, dir, to, toDir, share, ...time });

const RAIN: Effect = { type: "weather", kind: "rain" };
const SNOW: Effect = { type: "weather", kind: "snow" };
const EXTRA_TRAIN: Effect = { type: "train", mode: "extra" };
const STOPPED_TRAIN: Effect = { type: "train", mode: "stopped" };

const ICE: Effect[] = [SNOW, zone("b12", -40, 300, 0.4, { look: "ice" }), zone("sued", 215, 268, 0.4, { look: "ice" })];
const CITY_WIDE: XY[] = [[60, 80], [120, 150], [205, 180], [290, 60], [362, 180], [290, 240]];
const CRASH_B12 = (speed: number, time: Time = {}): Effect[] => [
  incident("crash", 357, 130, time),
  zone("b12", 112, 142, speed, { dir: 1, ...time }),
];
const CRASH_TREE: Effect = incident("crash", 378, 150);
const WATER = (speed: number): Effect[] => [RAIN, zone("sued", 180, 228, speed, { look: "water" })];
const TUNNEL: Effect = incident("tunnel", 362, 130);
const POTHOLES: Effect[] = [incident("pothole", 86, 205), incident("pothole", 90, 248), zone("wohn", 180, 270, 0.4)];

export const SCENES: Record<string, Scene> = {
  // ───────────────────────── Schicht 1 ─────────────────────────
  "stau-kreuzung": {
    alarm: [lights("stuck"), note(120, 58, "Fast immer Rot", "bad")],
    outcomes: [
      [lights("wave"), note(205, 67, "Grüne Welle", "good")],
      [incident("officer", 120, 80), zone("nord", 100, 140, 0.45), zone("west", 60, 100, 0.45), note(120, 58, "Polizist regelt", "warn")],
      [lights("stuck"), vehicle("car", "nord", 1, 90, { count: 5 }), vehicle("car", "west", 1, 50, { count: 4 }), note(120, 58, "Stau wächst", "bad")],
    ],
  },
  "unfall-b12": {
    alarm: [...CRASH_B12(0.08), note(330, 138, "Unfall", "bad")],
    outcomes: [
      [
        ...CRASH_B12(0.08, { until: 13 }),
        divert("b12", 1, "nord", -1, 0.75, { until: 13 }),
        vehicle("tow", "b12", 1, 20, { speed: 0.9, start: 4 }),
        note(320, 64, "Navi leitet um", "good"),
        note(330, 138, "Spur wieder frei", "good", { start: 13 }),
      ],
      [...CRASH_B12(0.08), divert("b12", 1, "nord", -1, 0.15), note(320, 64, "Wenige hören Radio", "warn")],
      [...CRASH_B12(0.03), vehicle("car", "b12", 1, 90, { count: 6 }), note(330, 138, "3 km Stau", "bad")],
    ],
  },
  "bus-voll": {
    alarm: [incident("busstop", 312, 190), crowd(328, 190, 22), vehicle("bus", "sued", 1, 190, { speed: 0.6 }), note(250, 198, "Linie 7: 130 %", "bad")],
    outcomes: [
      [
        incident("busstop", 312, 190),
        crowd(328, 190, 22, { until: 5 }),
        crowd(328, 190, 6, { start: 5, until: 10 }),
        vehicle("bus", "sued", 1, 150, { speed: 0.75, count: 2 }),
        note(250, 198, "+1 Verstärkerbus", "good"),
      ],
      [incident("busstop", 312, 190), crowd(328, 190, 14, { tone: "bad" }), vehicle("car", "sued", 1, 260, { count: 7 }), vehicle("car", "sued", -1, 340, { count: 5 }), zone("sued", 260, 340, 0.4), note(250, 198, "Alle nehmen das Auto", "bad")],
    ],
  },
  rettungswagen: {
    alarm: [incident("ambulance", 325, 91), note(325, 68, "Notfall!", "bad")],
    outcomes: [
      [
        lights("priority", { until: 17 }),
        vehicle("ambulance", "nord", -1, 345, { speed: 1.15, passing: true }),
        vehicle("ambulance", "sued", 1, -20, { speed: 1.15, passing: true, start: 11 }),
        note(205, 67, "Alle Ampeln grün", "good"),
      ],
      [lights("stuck"), vehicle("car", "nord", -1, 230, { count: 6 }), vehicle("ambulance", "nord", -1, 330, { speed: 1.1 }), zone("nord", 130, 260, 0.35, { dir: -1 }), note(205, 67, "Steckt im Verkehr fest", "bad")],
    ],
  },
  weiche: {
    alarm: [incident("warn", 215, 222), note(205, 206, "Weiche: Strom +40 %", "warn")],
    outcomes: [
      [incident("worker", 215, 214), EXTRA_TRAIN, note(205, 206, "Teil getauscht", "good")],
      [STOPPED_TRAIN, incident("warn", 215, 222), crowd(325, 224, 26, { tone: "bad" }), vehicle("car", "sued", 1, 270, { count: 6 }), vehicle("car", "sued", -1, 330, { count: 6 }), zone("sued", 130, 340, 0.45), note(205, 206, "Weiche defekt", "bad")],
    ],
  },
  parkplatzsuche: {
    alarm: [zone("nord", 125, 285, 0.35), zone("sued", 125, 285, 0.35), note(228, 108, "Wo ist was frei?", "warn")],
    outcomes: [
      [{ type: "sink", road: "nord", at: 150, target: [150, 113], share: 0.5 }, note(228, 108, "Parkhaus: 214 frei", "good")],
      [incident("noentry", 212, 92), incident("noentry", 240, 92), incident("noentry", 180, 168), zone("nord", 125, 285, 0.25), zone("sued", 125, 285, 0.25), note(228, 108, "Noch weniger Plätze", "bad")],
      [zone("nord", 125, 285, 0.2), zone("sued", 125, 285, 0.2), vehicle("car", "nord", 1, 200, { count: 5 }), note(228, 108, "Alle kreisen weiter", "bad")],
    ],
  },
  glatteis: {
    alarm: [...ICE, note(325, 60, "Glatt!", "bad")],
    outcomes: [
      [
        ...ICE,
        vehicle("salt", "b12", 1, -10, { speed: 0.42 }),
        vehicle("salt", "b12", -1, 270, { speed: 0.42 }),
        vehicle("salt", "sued", 1, 150, { speed: 0.42 }),
        note(325, 60, "Streudienst bremst kurz", "warn", { until: 11 }),
        note(325, 60, "Gestreut, freie Fahrt", "good", { start: 11 }),
      ],
      [...ICE, vehicle("salt", "nord", 1, 20, { speed: 0.42 }), vehicle("salt", "west", 1, 20, { speed: 0.42 }), vehicle("salt", "b12", 1, -10, { speed: 0.42, start: 13 }), note(325, 60, "B12 kommt später dran", "warn")],
      [...ICE, incident("crash", 357, 100), incident("crash", 367, 165), zone("b12", 85, 112, 0.05, { dir: 1 }), zone("b12", 150, 180, 0.05, { dir: -1 }), note(325, 138, "Auffahrunfälle", "bad")],
    ],
  },
  konzert: {
    alarm: [crowd(387, 46, 30), note(340, 26, "15.000 Tickets", "info"), crowd(325, 224, 12)],
    outcomes: [
      [EXTRA_TRAIN, crowd(325, 224, 26, { until: 6 }), crowd(325, 224, 8, { start: 6, until: 12 }), note(325, 190, "Sonderzüge bereit", "good")],
      [crowd(387, 46, 12), crowd(325, 224, 26), zone("b12", 20, 110, 0.5), note(325, 190, "Alle wollen gleichzeitig weg", "warn")],
      [crowd(325, 224, 50, { tone: "bad" }), vehicle("taxi", "sued", 1, 320, { count: 5, speed: 0.5 }), vehicle("taxi", "sued", -1, 330, { count: 4, speed: 0.5 }), zone("sued", 295, 345, 0.12), note(325, 190, "Bahnsteig überfüllt", "bad")],
    ],
  },
  "e-scooter": {
    alarm: [crowd(40, 200, 14, { shape: "scooter" }), crowd(325, 192, 18), note(325, 170, "Keine Scooter", "warn")],
    outcomes: [
      [vehicle("van", "sued", 1, 50, { speed: 0.9, count: 2 }), crowd(40, 200, 4, { shape: "scooter" }), crowd(325, 192, 18, { until: 6 }), crowd(325, 192, 14, { shape: "scooter", start: 6 }), note(325, 170, "Scooter sind da", "good", { start: 6 })],
      [crowd(40, 200, 14, { shape: "scooter" }), crowd(170, 168, 16, { shape: "scooter" }), crowd(240, 94, 12, { shape: "scooter" }), crowd(65, 94, 12, { shape: "scooter" }), zone("sued", 140, 200, 0.5), crowd(325, 192, 18), note(228, 108, "Scooter im Weg", "bad")],
      [crowd(40, 200, 14, { shape: "scooter" }), vehicle("car", "sued", 1, 280, { count: 6 }), vehicle("car", "sued", -1, 350, { count: 5 }), note(325, 196, "Wieder mehr Autos", "bad")],
    ],
  },
  "stop-and-go": {
    alarm: [zone("b12", -60, 320, 0.08, { look: "pulse" }), note(325, 138, "Stop-and-go", "warn")],
    outcomes: [
      [incident("limit80", 346, 60), incident("limit80", 378, 200), zone("b12", -200, 450, 0.72), note(325, 138, "Alle fahren 80", "good")],
      [zone("b12", -60, 320, 0.01, { look: "pulse" }), zone("b12", 110, 150, 0.1), vehicle("car", "b12", 1, 90, { count: 5 }), note(325, 138, "Bremsen, Gas, Bremsen", "bad")],
      [zone("b12", -60, 320, 0.06, { look: "pulse" }), zone("b12", 120, 145, 0.08, { start: 5 }), note(325, 138, "Stau aus dem Nichts", "bad", { start: 5 })],
    ],
  },
  paketdienst: {
    alarm: [vehicle("van", "wohn", 1, 215, { count: 2, speed: 0.4 }), vehicle("van", "wohn", -1, 235, { count: 2, speed: 0.4 }), incident("van", 97, 206), zone("wohn", 195, 225, 0.2), note(40, 242, "3 Wagen, 1 Straße", "warn")],
    outcomes: [
      [vehicle("van", "wohn", 1, 190, { speed: 0.8 }), note(40, 242, "1 Tour statt 3", "good")],
      [incident("noentry", 88, 190), vehicle("car", "sued", 1, 60, { count: 4 }), vehicle("car", "sued", -1, 110, { count: 4 }), note(40, 242, "Alle holen selbst ab", "bad")],
      [incident("van", 97, 206), incident("van", 79, 236), zone("wohn", 195, 245, 0.1), vehicle("bus", "wohn", 1, 190, { speed: 0.5 }), note(40, 242, "Bus kommt nicht durch", "bad")],
    ],
  },
  unfallschwerpunkt: {
    alarm: [vehicle("bike", "schul", 1, 160, { count: 3, speed: 0.6 }), incident("warn", 135, 8), note(205, 20, "Wieder fast ein Unfall", "warn")],
    outcomes: [
      [incident("crash", 133, 14, { until: 6 }), incident("crash", 136, 3, { until: 6 }), incident("crash", 128, 9, { until: 6 }), note(190, 20, "Muster gefunden: Rechtsabbiegen", "info", { until: 6 }), vehicle("bike", "schul", -1, 250, { count: 4, speed: 0.7, start: 6 }), note(190, 20, "Fahrräder zuerst", "good", { start: 6 })],
      [incident("warn", 150, 18), vehicle("bike", "schul", 1, 160, { count: 2, speed: 0.6 }), note(205, 20, "Schild wird übersehen", "warn")],
      [incident("crash", 160, 8), zone("schul", 135, 185, 0.03), vehicle("police", "west", 1, -10, { speed: 1.1 }), note(205, 20, "Unfall, Straße dicht", "bad")],
    ],
  },

  // ───────────────────────── Schicht 2 ─────────────────────────
  "wo-stau": {
    alarm: [zone("b12", 95, 175, 0.1), note(325, 138, "Hier? Oder da?", "warn")],
    outcomes: [
      [zone("b12", 95, 175, 0.1, { until: 10 }), scan(362, 130, 70, "ping"), divert("b12", 1, "nord", -1, 0.5, { until: 10 }), note(325, 138, "Stau: 9 km/h", "info", { until: 10 }), note(325, 138, "Löst sich auf", "good", { start: 10 })],
      [RAIN, zone("b12", 95, 175, 0.08), note(325, 138, "Es regnet. Und der Stau?", "bad")],
      [zone("b12", 95, 175, 0.08), vehicle("bus", "sued", 1, 180, { speed: 0.8 }), data([[325, 204]], [205, 130], "info"), note(325, 190, "Nur Bus und Bahn", "bad")],
    ],
  },
  "ampel-zaehlen": {
    alarm: [vehicle("car", "schul", -1, 150, { count: 3 }), zone("schul", 120, 140, 0.02, { dir: -1 }), note(205, 20, "Wartet hier jemand?", "warn")],
    outcomes: [
      [counter("schul", 138), zone("schul", 120, 134, 0.02, { dir: -1, until: 2 }), vehicle("car", "schul", -1, 190, { count: 3 }), note(205, 20, "Schleife meldet: Auto da", "good")],
      [vehicle("car", "schul", -1, 150, { count: 2 }), zone("schul", 120, 140, 0.05, { dir: -1 }), scan(140, 8, 25, "ping"), note(205, 20, "Zu ungenau", "warn")],
      [cells([160, 30]), vehicle("car", "schul", -1, 160, { count: 4 }), zone("schul", 120, 140, 0.02, { dir: -1 }), note(205, 20, "Irgendwo im Viertel", "bad")],
    ],
  },
  "bruecke-zaehlen": {
    alarm: [vehicle("truck", "sued", 1, 180), vehicle("bike", "sued", -1, 290, { count: 2, speed: 0.4 }), note(241, 198, "Wer fährt hier?", "warn")],
    outcomes: [
      [scan(241, 180, 42, "kind"), vehicle("truck", "sued", 1, 160, { count: 2 }), vehicle("bike", "sued", -1, 290, { count: 2, speed: 0.4 }), note(241, 204, "Kamera unterscheidet", "good")],
      [counter("sued", 241), vehicle("truck", "sued", 1, 160), vehicle("bike", "sued", -1, 290, { count: 2, speed: 0.4 }), note(241, 204, "Zählt, aber was war das?", "warn")],
      [RAIN, vehicle("truck", "sued", 1, 160), zone("sued", 210, 270, 0.4), note(241, 204, "Regen zählt keine Lkw", "bad")],
    ],
  },
  pendler: {
    alarm: [crowd(60, 200, 12), note(55, 238, "Wer will wohin?", "warn")],
    outcomes: [
      [cells([60, 215], [205, 130], [325, 204]), data([[60, 215]], [205, 130], "info"), data([[60, 215], [65, 130]], [325, 204], "info"), vehicle("bus", "sued", 1, 60, { start: 5, speed: 0.8 }), note(228, 108, "Pendlerströme sichtbar", "good")],
      [crowd(60, 200, 12), vehicle("bus", "sued", 1, 60, { speed: 0.8 }), data([[120, 180]], [325, 204], "info"), note(228, 108, "Zeigt nur Busfahrer", "warn")],
      [RAIN, crowd(60, 200, 12), note(228, 108, "14 °C. Und die Pendler?", "bad")],
    ],
  },
  ecall: {
    alarm: [CRASH_TREE, note(330, 158, "Niemand ruft an", "bad")],
    outcomes: [
      [CRASH_TREE, data([[378, 150]], [325, 108], "good", { until: 5 }), vehicle("ambulance", "b12", 1, -5, { passing: true, speed: 0.75, start: 2 }), note(330, 138, "eCall: 112 gewählt", "good")],
      [CRASH_TREE, scan(290, 80, 28, "kind"), note(330, 158, "Hier hängt keine Kamera", "bad")],
      [CRASH_TREE, cells([350, 130]), note(330, 158, "Handy da. Unfall?", "bad")],
    ],
  },
  nachtbus: {
    alarm: [vehicle("bus", "sued", 1, 60, { speed: 0.6 }), incident("busstop", 160, 190), incident("busstop", 312, 190), note(235, 198, "Wer steigt wo ein?", "warn")],
    outcomes: [
      [vehicle("bus", "sued", 1, 60, { speed: 0.6 }), incident("busstop", 160, 190), incident("busstop", 312, 190), crowd(325, 192, 14), note(170, 204, "Nachts: 2", "warn"), note(325, 170, "Nachts: 31", "good")],
      [vehicle("bus", "sued", 1, 60, { speed: 0.6 }), cells([180, 180], [320, 190]), note(235, 204, "Nur ungefähr", "warn")],
      [vehicle("bus", "sued", 1, 60, { speed: 0.6 }), counter("sued", 241), zone("sued", 200, 270, 0.4), note(241, 204, "1 Bus, aber wie voll?", "bad")],
    ],
  },
  starkregen: {
    alarm: [...WATER(0.6), note(205, 198, "Läuft bald voll", "warn")],
    outcomes: [
      [...WATER(0.6), divert("sued", 1, "west", -1, 1), divert("sued", -1, "ost", -1, 1), incident("barrier", 140, 180), incident("barrier", 272, 180), note(205, 198, "Rechtzeitig gesperrt", "good")],
      [...WATER(0.07), scan(205, 180, 30, "kind"), note(205, 204, "Wasser ist schon da", "warn")],
      [...WATER(0.02), incident("crash", 200, 184), vehicle("tow", "sued", 1, 60, { speed: 0.8, start: 4 }), note(205, 204, "Autos stecken fest", "bad")],
    ],
  },
  schlagloch: {
    alarm: [...POTHOLES, note(40, 242, "Es rumpelt", "warn")],
    outcomes: [
      [...POTHOLES.slice(0, 2).map((e) => ({ ...e, until: 11 })), scan(88, 225, 45, "ping"), incident("worker", 98, 206, { start: 5 }), incident("worker", 98, 249, { start: 5 }), zone("wohn", 180, 270, 0.4, { until: 11 }), note(40, 242, "2 Löcher gefunden", "info", { until: 11 }), note(40, 242, "Repariert", "good", { start: 11 })],
      [...POTHOLES, scan(120, 180, 60, "ping"), note(40, 242, "Langsam. Aber warum?", "warn")],
      [...POTHOLES, cells([80, 215]), note(40, 242, "Funkmast spürt nichts", "bad")],
    ],
  },
  tunnel: {
    alarm: [TUNNEL, incident("object", 357, 132), zone("b12", 110, 142, 0.1, { dir: 1 }), note(322, 138, "Was liegt da?", "warn")],
    outcomes: [
      [TUNNEL, incident("object", 357, 132, { until: 9 }), zone("b12", 110, 142, 0.1, { dir: 1, until: 9 }), scan(362, 130, 26, "kind"), vehicle("tow", "b12", 1, 40, { speed: 0.8, start: 2 }), note(322, 138, "Matratze erkannt", "info", { until: 9 }), note(322, 138, "Spur frei", "good", { start: 9 })],
      [TUNNEL, incident("object", 357, 132), zone("b12", 110, 142, 0.1, { dir: 1 }), counter("b12", 165), note(315, 138, "Weniger Autos. Warum?", "warn")],
      [TUNNEL, incident("object", 357, 132), zone("b12", 100, 142, 0.05, { dir: 1 }), scan(362, 60, 35, "ping"), note(318, 138, "Kein GPS im Tunnel", "bad")],
    ],
  },
  ankunftszeit: {
    alarm: [note(228, 108, "Innenstadt bis Autobahn: ?", "warn")],
    outcomes: [
      [scan(205, 180, 60, "ping"), scan(290, 130, 60, "ping"), scan(362, 80, 60, "ping"), data([[205, 180], [290, 130], [362, 80]], [205, 130], "info"), note(228, 108, "Noch 17 Min.", "good")],
      [counter("sued", 170), counter("b12", 60), note(228, 108, "Und dazwischen?", "warn")],
      [vehicle("bus", "sued", 1, 130, { speed: 0.8 }), data([[325, 204]], [205, 130], "info"), note(228, 108, "Nur Bus und Bahn", "bad")],
    ],
  },
  stadtfest: {
    alarm: [crowd(205, 130, 40), note(228, 108, "Woher kommen alle?", "warn")],
    outcomes: [
      [crowd(205, 130, 40), EXTRA_TRAIN, cells([20, 80], [390, 190], [205, 130]), data([[0, 80], [0, 180]], [205, 130], "info"), data([[400, 222], [400, 180], [400, 80]], [205, 130], "good"), note(325, 170, "1/3 aus dem Osten: +Züge", "good")],
      [crowd(205, 130, 40, { mark: "count" }), note(228, 108, "Voll. Aber woher?", "warn")],
      [RAIN, crowd(205, 130, 25), zone("sued", 130, 280, 0.4), note(228, 108, "Nass. Aber woher?", "bad")],
    ],
  },
  dauerzaehlung: {
    alarm: [note(120, 58, "Wie viele pro Stunde?", "warn")],
    outcomes: [
      [counter("nord", 100), counter("nord", 140), counter("west", 58), counter("west", 102), note(205, 67, "Zählt jedes Auto", "good")],
      [scan(120, 80, 45, "ping"), note(120, 58, "Nicht jeder sendet GPS", "warn")],
      [vehicle("bus", "nord", 1, 40, { speed: 0.7 }), zone("nord", 90, 150, 0.4), note(120, 58, "Autos gezählt: 0", "bad")],
    ],
  },

  // ───────────────────────── Schicht 3 ─────────────────────────
  versicherung: {
    alarm: [note(228, 108, "2 Mio. € für Fahrdaten?", "info")],
    outcomes: [
      [lights("wave"), scan(205, 130, 120, "plate"), data(CITY_WIDE, [395, 130], "bad"), note(345, 152, "Versicherung liest mit", "bad")],
      [lights("stuck"), note(228, 108, "Daten bleiben hier", "good"), note(120, 58, "Alte Ampel bleibt", "warn")],
    ],
  },
  polizei: {
    alarm: [crowd(45, 200, 26), vehicle("police", "sued", -1, 230), note(55, 238, "Alle 8.000 Bewohner?", "warn")],
    outcomes: [
      [crowd(45, 200, 26, { mark: "face", tone: "bad" }), data([[30, 200], [50, 205], [88, 225], [65, 130]], [205, 130], "bad"), vehicle("police", "wohn", 1, 185, { speed: 0.7 }), note(55, 238, "Alle durchleuchtet", "bad")],
      [crowd(30, 200, 24), crowd(66, 200, 1, { mark: "face", tone: "warn" }), vehicle("police", "wohn", 1, 185, { speed: 0.7, start: 5 }), note(55, 238, "Nur 1 Verdächtiger", "good")],
    ],
  },
  hacker: {
    alarm: [lights("red"), note(228, 108, "Alle Ampeln rot!", "bad"), data([[400, 10]], [205, 130], "bad")],
    outcomes: [
      [lights("red", { until: 3 }), zone("nord", 60, 330, 0.6), zone("sued", 60, 330, 0.6), incident("worker", 130, 92), note(228, 108, "Notprogramm startet", "warn", { until: 3 }), note(228, 108, "Fester Zeitplan läuft", "good", { start: 3 })],
      [lights("red", { until: 12 }), data([[205, 130], [120, 80], [290, 180]], [400, 10], "bad", { until: 12 }), note(228, 108, "Daten werden kopiert", "bad", { until: 12 }), note(228, 108, "Hacker ausgesperrt", "warn", { start: 12 })],
    ],
  },
  schleichweg: {
    alarm: [divert("sued", 1, "wohn", 1, 0.8), divert("sued", -1, "wohn", 1, 0.5), vehicle("car", "wohn", 1, 240, { count: 4 }), crowd(60, 204, 7, { tone: "warn" }), note(45, 192, "Abkürzung!", "bad")],
    outcomes: [
      [incident("barrier", 88, 192), crowd(60, 204, 7, { tone: "good" }), vehicle("car", "sued", 1, 100, { count: 6 }), zone("sued", 40, 200, 0.5), note(45, 240, "Wieder ruhig", "good"), note(170, 198, "Hier voller", "warn")],
      [divert("sued", 1, "wohn", 1, 0.9), divert("sued", -1, "wohn", 1, 0.6), vehicle("car", "wohn", 1, 240, { count: 4 }), crowd(60, 204, 14, { tone: "bad" }), note(45, 192, "Lärm und Abgase", "bad")],
    ],
  },
  gesichter: {
    alarm: [crowd(325, 224, 24), note(325, 190, "Wer ist das alles?", "info")],
    outcomes: [
      [crowd(325, 224, 24, { mark: "face", tone: "bad" }), data([[310, 224], [340, 224]], [205, 130], "bad"), note(325, 190, "Jeder wird erkannt", "bad")],
      [crowd(325, 224, 24, { mark: "count" }), note(325, 190, "24 Personen, anonym", "good")],
      [crowd(325, 224, 24), note(325, 190, "Geschätzt: 20–30", "warn")],
    ],
  },
  "ticket-app": {
    alarm: [crowd(205, 46, 16), vehicle("bus", "schul", 1, 135, { speed: 0.6 }), note(205, 70, "Gratis, aber …", "info")],
    outcomes: [
      [crowd(205, 46, 16, { mark: "face", tone: "bad" }), vehicle("bus", "schul", 1, 135, { count: 2, speed: 0.8 }), data([[60, 215], [65, 130], [205, 130], [387, 46], [205, 40]], [290, 8], "bad"), note(205, 70, "Standort Tag und Nacht", "bad")],
      [crowd(205, 46, 16, { until: 8 }), crowd(205, 46, 5, { start: 8 }), vehicle("bus", "schul", 1, 135, { speed: 0.8 }), data([[130, 8]], [280, 8], "good"), note(205, 70, "Nur Start und Ziel", "good")],
      [crowd(205, 46, 16), vehicle("car", "schul", 1, 200, { count: 5 }), vehicle("car", "schul", -1, 220, { count: 5 }), zone("schul", 160, 240, 0.15), note(205, 70, "Elterntaxis", "warn")],
    ],
  },
  datenleck: {
    alarm: [data([[205, 130]], [400, 10], "bad"), data([[205, 130]], [0, 60], "bad"), note(228, 108, "Server steht offen", "bad")],
    outcomes: [
      [data([[205, 130]], [400, 10], "bad", { until: 2 }), data([[205, 130]], [60, 215], "info", { start: 2 }), data([[205, 130]], [325, 204], "info", { start: 2 }), zone("nord", 60, 330, 0.6), zone("sued", 60, 330, 0.6), note(228, 108, "5.000 werden informiert", "good")],
      [data([[205, 130]], [400, 10], "bad", { until: 2 }), note(228, 108, "Psst …", "warn", { until: 7 }), crowd(205, 130, 34, { tone: "bad", start: 7 }), note(228, 108, "Zeitung: Leck vertuscht!", "bad", { start: 7 })],
    ],
  },
  "city-maut": {
    alarm: [zone("nord", 130, 280, 0.4), zone("sued", 130, 280, 0.4), note(228, 108, "Innenstadt voll", "warn")],
    outcomes: [
      [scan(140, 80, 24, "plate"), scan(140, 180, 24, "plate"), scan(275, 80, 24, "plate"), scan(275, 180, 24, "plate"), divert("nord", 1, "west", 1, 0.6), divert("sued", -1, "ost", -1, 0.6), data([[140, 80], [140, 180], [275, 80], [275, 180]], [205, 130], "bad"), note(228, 108, "1 Jahr gespeichert", "bad")],
      [scan(140, 80, 24, "plate"), scan(275, 180, 24, "plate"), divert("nord", 1, "west", 1, 0.5), divert("sued", -1, "ost", -1, 0.5), note(228, 108, "Bezahlt, gelöscht", "good")],
      [zone("nord", 130, 280, 0.25), zone("sued", 130, 280, 0.25), vehicle("car", "nord", 1, 220, { count: 5 }), note(228, 108, "Bleibt voll", "warn")],
    ],
  },
  "ki-radfahrer": {
    alarm: [lights("wave"), scan(120, 80, 34, "kind"), incident("bike", 107, 92), incident("bike", 101, 92), incident("bike", 95, 92), note(75, 106, "Nicht erkannt", "bad")],
    outcomes: [
      [incident("bike", 107, 92, { until: 4 }), incident("bike", 101, 92, { until: 4 }), vehicle("bike", "nord", 1, 108, { count: 3, speed: 0.4, start: 4 }), zone("nord", 60, 180, 0.55), note(75, 106, "KI aus, Grün für alle", "good")],
      [lights("wave"), scan(120, 80, 34, "kind"), incident("bike", 107, 92), incident("bike", 101, 92), incident("bike", 95, 92), incident("bike", 120, 88), incident("warn", 120, 66), note(75, 106, "Fahren jetzt bei Rot", "bad")],
      [incident("worker", 108, 93, { until: 5 }), incident("bike", 100, 92, { until: 8 }), vehicle("bike", "nord", 1, 108, { count: 2, speed: 0.4, start: 8 }), zone("nord", 85, 125, 0.6, { until: 8 }), note(75, 106, "Druckknopf eingebaut", "good")],
    ],
  },
  "tech-konzern": {
    alarm: [note(228, 108, "Software geschenkt?", "info")],
    outcomes: [
      [lights("wave"), data(CITY_WIDE, [400, 10], "bad"), note(330, 26, "Daten beim Konzern", "bad")],
      [lights("stuck"), incident("worker", 132, 93), incident("worker", 279, 168), zone("nord", 90, 150, 0.5), zone("sued", 255, 310, 0.5), note(228, 108, "Eigenes System im Bau", "warn")],
      [data(CITY_WIDE, [205, 130], "good"), zone("nord", 90, 150, 0.7), note(228, 108, "Daten bleiben in der Stadt", "good")],
    ],
  },
  "buslinie-streichen": {
    alarm: [vehicle("bus", "wohn", 1, 190, { speed: 0.5 }), incident("busstop", 76, 206), crowd(62, 202, 5), note(45, 240, "Linie 12: 0 App-Nutzer", "warn")],
    outcomes: [
      [incident("busstop", 76, 206), incident("noentry", 76, 194), crowd(62, 202, 12, { tone: "bad" }), vehicle("bus", "nord", 1, 40, { speed: 0.8 }), vehicle("bus", "nord", -1, 300, { speed: 0.8 }), note(45, 240, "Kein Bus mehr", "bad")],
      [incident("busstop", 76, 206), crowd(62, 202, 12, { tone: "good", until: 5 }), crowd(62, 202, 4, { tone: "good", start: 5 }), vehicle("bus", "wohn", 1, 190, { speed: 0.5 }), zone("nord", 100, 250, 0.6), note(45, 240, "Linie 12 fährt weiter", "good")],
    ],
  },
  "open-data": {
    alarm: [vehicle("taxi", "nord", 1, 90, { count: 2 }), vehicle("taxi", "sued", -1, 290, { count: 2 }), note(228, 108, "Alle Taxifahrten?", "info")],
    outcomes: [
      [lights("wave"), vehicle("taxi", "nord", 1, 90, { count: 3 }), vehicle("taxi", "sued", -1, 290, { count: 3 }), scan(205, 130, 220, "taxi"), data([[150, 80], [250, 180], [325, 204]], [400, 10], "bad"), note(228, 108, "Taxi 7: Wer saß da drin?", "bad", { start: 4 })],
      [vehicle("taxi", "nord", 1, 90, { count: 2 }), vehicle("taxi", "sued", -1, 290, { count: 2 }), note(228, 108, "Innenstadt: 340/h", "good"), note(325, 190, "Bahnhof: 520/h", "good"), note(45, 192, "Nord: 60/h", "good")],
      [vehicle("taxi", "nord", 1, 90, { count: 2 }), zone("nord", 130, 280, 0.45), note(228, 108, "Keine Daten, keine Hilfe", "warn")],
    ],
  },
};

const NOTHING: Effect[] = [];

/** Szene, die gerade auf der Karte läuft. Der Schlüssel ändert sich bei jedem Szenenwechsel. */
export function currentScene(
  activeEvent: GameEvent | null,
  outcome: { event: GameEvent; option: EventOption | null } | null,
): { key: string; effects: Effect[]; isAlarm: boolean } {
  if (activeEvent) return { key: `${activeEvent.id}:alarm`, effects: SCENES[activeEvent.id].alarm, isAlarm: true };
  if (!outcome) return { key: "idle", effects: NOTHING, isAlarm: false };
  const { event, option } = outcome;
  // Zeitablauf: Das Problem bleibt einfach bestehen.
  if (!option) return { key: `${event.id}:alarm`, effects: SCENES[event.id].alarm, isAlarm: true };
  const index = event.options.indexOf(option);
  return { key: `${event.id}:${index}`, effects: SCENES[event.id].outcomes[index], isAlarm: false };
}
