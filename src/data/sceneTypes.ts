/*
 * Bausteine für die Live-Szenen auf der Stadtkarte (siehe scenes.ts).
 * Koordinaten wie auf der Karte: x 0–400, y 0–260.
 */

/** Straßen mit eigenem Namen. Waagerecht: nord, sued, schul, rand-*. Senkrecht: west, ost, b12, wohn. */
export type RoadId = "nord" | "sued" | "west" | "ost" | "b12" | "schul" | "wohn" | "rand-nord" | "rand-sued";
/** 1 = nach Osten bzw. Süden, -1 = nach Westen bzw. Norden */
export type Dir = 1 | -1;
export type Tone = "good" | "bad" | "info" | "warn";
export type XY = [number, number];

export type VehicleKind = "car" | "bus" | "truck" | "van" | "salt" | "ambulance" | "police" | "tow" | "bike" | "taxi";

export type IncidentKind =
  | "crash"
  | "object"
  | "pothole"
  | "worker"
  | "barrier"
  | "warn"
  | "limit80"
  | "noentry"
  | "officer"
  | "van"
  | "ambulance"
  | "busstop"
  | "bike"
  | "tunnel";

type EffectKind =
  /** Abschnitt einer Straße, auf dem langsamer gefahren wird (speed: 0–1) */
  | { type: "zone"; road: RoadId; a: number; b: number; speed: number; dir?: Dir; look?: "ice" | "water" | "pulse" }
  /** Zusätzliche Fahrzeuge, die im Verkehr mitfahren – langsame halten die anderen auf */
  | { type: "vehicle"; kind: VehicleKind; road: RoadId; dir: Dir; at: number; speed?: number; count?: number; passing?: boolean }
  /** stuck = Hauptkreuzung fast immer rot, wave = grüne Welle, red = alles rot, priority = Nord-/Südstraße immer grün */
  | { type: "lights"; mode: "stuck" | "wave" | "red" | "priority" }
  /** Ein Teil der Autos biegt an der Kreuzung mit `to` ab */
  | { type: "divert"; road: RoadId; dir: Dir; to: RoadId; toDir: Dir; share: number }
  /** Ein Teil der Autos verlässt bei `at` die Straße und fährt zum Ziel (z. B. ins Parkhaus) */
  | { type: "sink"; road: RoadId; at: number; target: XY; share: number }
  /** Zählstelle in der Fahrbahn, zählt wirklich mit */
  | { type: "counter"; road: RoadId; at: number }
  | { type: "incident"; kind: IncidentKind; x: number; y: number }
  | { type: "crowd"; x: number; y: number; count: number; tone?: Tone; shape?: "person" | "scooter"; mark?: "face" | "count" }
  /** Datenpakete, die von mehreren Orten zu einem Ziel wandern */
  | { type: "data"; from: XY[]; to: XY; tone: Tone }
  /** Markiert Fahrzeuge im Umkreis (taxi: nur Taxis) */
  | { type: "scan"; x: number; y: number; r: number; mark: "kind" | "plate" | "taxi" | "ping" }
  /** Grobe Funkzellen */
  | { type: "cells"; at: XY[] }
  | { type: "weather"; kind: "rain" | "snow" }
  | { type: "train"; mode: "stopped" | "extra" }
  | { type: "note"; x: number; y: number; text: string; tone: Tone };

/** start/until: Sekunden nach Beginn der Szene, in denen der Baustein aktiv ist */
export type Effect = EffectKind & { start?: number; until?: number };

export interface Scene {
  /** Zu sehen, solange der Alarm offen ist (und nach Zeitablauf) */
  alarm: Effect[];
  /** Folgen, eine Liste pro Antwort in der Reihenfolge der Antworten */
  outcomes: Effect[][];
}
