import type { Dir, Effect, RoadId, VehicleKind } from "@/data/sceneTypes";
import { ROADS, WORLD } from "./cityLayout";
import { createRandom } from "./draw";

/*
 * Verkehrssimulation für die Stadtkarte, ohne Zeichnen und ohne React.
 * Jedes Fahrzeug hält Abstand zum Vordermann. Dadurch entstehen Schlangen hinter
 * Streufahrzeugen, Unfällen und roten Ampeln von selbst.
 */

/** Kartenpunkte pro Sekunde bei freier Fahrt */
const FREE_SPEED = 50;
const MIN_GAP = 3;
const ACCELERATION = 40;
const BRAKING = 130;
const LIGHT_CYCLE = 9;
/** Breite der Straßenstücke, die ein Streufahrzeug auf einmal räumt */
export const ICE_CELL = 8;

/** Diese Fahrzeuge kommen regelmäßig nach, solange ihre Szene läuft */
const RECURRING: VehicleKind[] = ["bus", "bike", "truck", "taxi", "van"];
const RECURRING_SECONDS = 8;

export const VEHICLE_LENGTH: Record<VehicleKind, number> = {
  car: 7,
  taxi: 7,
  police: 8,
  van: 9,
  ambulance: 9,
  tow: 10,
  salt: 11,
  truck: 13,
  bus: 15,
  bike: 4,
};

export interface Lane {
  road: RoadId;
  dir: Dir;
  axis: "h" | "v";
  /** Mitte der Straße */
  at: number;
  /** Abstand der Spur von der Straßenmitte (nach rechts in Fahrtrichtung) */
  offset: number;
  from: number;
  to: number;
  length: number;
  tempo: number;
  /** So viele Autos sollen hier normalerweise fahren */
  target: number;
  stops: { line: number; junction: number }[];
}

export interface Vehicle {
  id: number;
  kind: VehicleKind;
  lane: Lane;
  /** zurückgelegter Weg auf der Spur (Fahrzeugmitte) */
  s: number;
  speed: number;
  /** geglättete Geschwindigkeit, bestimmt die Farbe */
  average: number;
  factor: number;
  /** fährt in der Rettungsgasse an allen vorbei */
  passing: boolean;
  /** macht gerade Platz (0–1) */
  aside: number;
  turn: { x: number; y: number; angle: number; t: number } | null;
}

export interface Simulation {
  lanes: Lane[];
  vehicles: Vehicle[];
  ghosts: { x: number; y: number; tx: number; ty: number; t: number }[];
  time: number;
  sceneKey: string;
  sceneTime: number;
  effects: Effect[];
  /** Baustein (Index in effects) → Zeitpunkt, zu dem zuletzt Fahrzeuge losgefahren sind */
  spawned: Map<number, number>;
  /** Zählerstand je Baustein (Index in effects) */
  counts: number[];
  /** schon gestreute Straßenstücke, siehe iceCell */
  treated: Set<string>;
  random: () => number;
  nextId: number;
  trainPosition: number;
}

export const JUNCTIONS = [
  { x: 120, y: 80 },
  { x: 290, y: 80 },
  { x: 120, y: 180 },
  { x: 290, y: 180 },
];

function buildLanes(): Lane[] {
  return ROADS.flatMap((road) => {
    const { id } = road;
    if (!id) return [];
    const from = road.from ?? (road.dir === "h" ? WORLD.left : WORLD.top);
    const to = road.to ?? (road.dir === "h" ? WORLD.right : WORLD.bottom);
    const length = to - from;
    return ([1, -1] as const).map((dir) => ({
      road: id,
      dir,
      axis: road.dir,
      at: road.at,
      offset: { highway: 5, main: 3.5, side: 2 }[road.kind],
      from,
      to,
      length,
      tempo: road.kind === "highway" ? 1.4 : road.kind === "main" ? 1 : 0.7,
      target: Math.max(1, Math.round(length / (road.kind === "side" ? 120 : 58))),
      stops:
        road.kind === "main"
          ? JUNCTIONS.flatMap((j, junction) => {
              const [own, cross] = road.dir === "h" ? [j.y, j.x] : [j.x, j.y];
              return own === road.at ? [{ line: (dir === 1 ? cross - from : to - cross) - 10, junction }] : [];
            })
          : [],
    }));
  });
}

export function createSimulation(seed = 1): Simulation {
  const sim: Simulation = {
    lanes: buildLanes(),
    vehicles: [],
    ghosts: [],
    time: 0,
    sceneKey: "",
    sceneTime: 0,
    effects: [],
    spawned: new Map(),
    counts: [],
    treated: new Set(),
    random: createRandom(seed),
    nextId: 1,
    trainPosition: 0,
  };
  for (const lane of sim.lanes) {
    const spacing = lane.length / lane.target;
    for (let i = 0; i < lane.target; i++) addVehicle(sim, "car", lane, (i + 0.15 + sim.random() * 0.6) * spacing);
  }
  return sim;
}

function addVehicle(sim: Simulation, kind: VehicleKind, lane: Lane, s: number, factor = 1, passing = false): Vehicle {
  const speed = FREE_SPEED * lane.tempo * factor * 0.8;
  const vehicle: Vehicle = {
    id: sim.nextId++,
    kind,
    lane,
    s,
    speed,
    average: speed,
    factor: kind === "car" ? 0.88 + sim.random() * 0.24 : factor,
    passing,
    aside: 0,
    turn: null,
  };
  sim.vehicles.push(vehicle);
  return vehicle;
}

/** Kartenkoordinate entlang der Straße ↔ zurückgelegter Weg */
const toS = (lane: Lane, c: number) => (lane.dir === 1 ? c - lane.from : lane.to - c);
export const toCoordinate = (lane: Lane, s: number) => (lane.dir === 1 ? lane.from + s : lane.to - s);

export const iceCell = (road: RoadId, c: number) => `${road}:${Math.floor(c / ICE_CELL)}`;

export const isActive = (sim: Simulation, e: Effect) =>
  sim.sceneTime >= (e.start ?? 0) && sim.sceneTime < (e.until ?? Infinity);

/**
 * Wechselt die Szene. Autos fahren weiter, nur die Bausteine werden ausgetauscht.
 *
 * @param keepPrevious Die alte Szene wirkt weiter (ohne ihre Hinweisschilder):
 *   So sieht man die Folgen der letzten Entscheidung noch beim nächsten Alarm.
 */
export function setScene(sim: Simulation, key: string, effects: Effect[], keepPrevious = false) {
  if (sim.sceneKey === key) return;
  const now = sim.sceneTime;
  const kept = sim.effects.flatMap((effect, index) => {
    const isOver = effect.until !== undefined && effect.until <= now;
    if (!keepPrevious || isOver || effect.type === "note" || sim.spawned.has(index)) return [];
    const until = effect.until === undefined ? undefined : effect.until - now;
    return [{ effect: { ...effect, start: (effect.start ?? 0) - now, until }, count: sim.counts[index] }];
  });
  sim.sceneKey = key;
  sim.sceneTime = 0;
  sim.effects = [...kept.map((k) => k.effect), ...effects];
  sim.counts = [...kept.map((k) => k.count), ...effects.map(() => 0)];
  sim.spawned = new Map();
  if (!keepPrevious) sim.treated = new Set();
}

function findLane(sim: Simulation, road: RoadId, dir: Dir): Lane {
  return sim.lanes.find((l) => l.road === road && l.dir === dir)!;
}

const hasRoom = (sim: Simulation, lane: Lane, s: number, length: number) =>
  !sim.vehicles.some((v) => v.lane === lane && Math.abs(v.s - s) < (VEHICLE_LENGTH[v.kind] + length) / 2 + MIN_GAP);

function spawnVehicles(sim: Simulation) {
  sim.effects.forEach((e, index) => {
    if (e.type !== "vehicle" || !isActive(sim, e)) return;
    const last = sim.spawned.get(index);
    const isFirst = last === undefined;
    if (!isFirst && (!RECURRING.includes(e.kind) || sim.sceneTime - last < RECURRING_SECONDS)) return;
    sim.spawned.set(index, sim.sceneTime);
    const lane = findLane(sim, e.road, e.dir);
    // Nachzügler kommen vom Kartenrand, nicht mitten auf der Straße
    const edge = lane.dir === 1 ? Math.max(lane.from, -25) : Math.min(lane.to, lane.axis === "h" ? 425 : 285);
    const at = isFirst ? e.at : edge;
    const length = VEHICLE_LENGTH[e.kind];
    // Fährt so eins vom Alarm her schon hier? Dann übernimmt es die neue Rolle.
    const existing = e.kind === "car" || !isFirst ? [] : sim.vehicles.filter((v) => v.kind === e.kind && v.lane === lane);
    for (let i = 0; i < (e.count ?? 1); i++) {
      if (existing[i]) {
        existing[i].factor = e.speed ?? 1;
        existing[i].passing = e.passing ?? false;
        continue;
      }
      const s = Math.max(0, toS(lane, at) - i * (length + 9));
      if (!e.passing) {
        // Platz schaffen: Autos, die genau hier stehen, weichen dem neuen Fahrzeug
        sim.vehicles = sim.vehicles.filter(
          (v) => v.kind !== "car" || v.lane !== lane || Math.abs(v.s - s) >= (length + VEHICLE_LENGTH.car) / 2 + 2,
        );
        if (!hasRoom(sim, lane, s, length - 2 * MIN_GAP)) continue;
      }
      addVehicle(sim, e.kind, lane, s, e.speed ?? 1, e.passing ?? false);
    }
  });
}

export function isGreen(sim: Simulation, junction: number, axis: "h" | "v"): boolean {
  // Bausteine der neuesten Szene stehen hinten und gewinnen
  let mode = "normal";
  for (const e of sim.effects) if (e.type === "lights" && isActive(sim, e)) mode = e.mode;
  if (mode === "red") return false;
  if (mode === "priority") return axis === "h";
  const offset = mode === "wave" ? 0 : junction * 2.3;
  const phase = (sim.time + offset) % LIGHT_CYCLE;
  if (mode === "wave") return axis === "h" ? phase < 5 : phase >= 5.5 && phase < 8.5;
  if (mode === "stuck" && junction === 0) return axis === "h" ? phase < 0.8 : phase >= 4.5 && phase < 5.3;
  return axis === "h" ? phase < 4 : phase >= 4.5 && phase < 8.5;
}

function zoneFactor(sim: Simulation, lane: Lane, c: number): number {
  let factor = 1;
  for (const e of sim.effects) {
    if (e.type !== "zone" || e.road !== lane.road || c < e.a || c > e.b || !isActive(sim, e)) continue;
    if (e.dir && e.dir !== lane.dir) continue;
    if (e.look === "ice" && sim.treated.has(iceCell(lane.road, c))) continue;
    // pulse: Stauwellen, die gegen die Fahrtrichtung wandern
    const wave = 0.5 + 0.5 * Math.sin((c * lane.dir) / 18 + sim.time * 1.3);
    factor = Math.min(factor, e.look === "pulse" ? e.speed + (1 - e.speed) * wave ** 2 : e.speed);
  }
  return factor;
}

/** Am Ende der Spur: Auto fährt an anderer Stelle wieder in die Stadt, Sonderfahrzeuge verschwinden. */
function recycle(sim: Simulation, v: Vehicle): boolean {
  const count = (lane: Lane) => sim.vehicles.filter((o) => o.kind === "car" && o.lane === lane).length;
  const missing = sim.lanes
    .map((lane) => ({ lane, deficit: lane.target - count(lane) + (lane === v.lane ? 1 : 0) }))
    .sort((a, b) => b.deficit - a.deficit)[0];
  if (v.kind !== "car" || missing.deficit <= 0) {
    sim.vehicles = sim.vehicles.filter((o) => o !== v);
    return true;
  }
  const start = VEHICLE_LENGTH.car / 2;
  if (!hasRoom(sim, missing.lane, start, VEHICLE_LENGTH.car)) return false;
  v.lane = missing.lane;
  v.s = start;
  v.turn = null;
  return true;
}

function handleCrossings(sim: Simulation, v: Vehicle, before: number) {
  const passed = (c: number) => {
    const s = toS(v.lane, c);
    return before < s && v.s >= s;
  };
  for (const [index, e] of sim.effects.entries()) {
    if (!isActive(sim, e)) continue;
    if (e.type === "counter" && e.road === v.lane.road && passed(e.at)) sim.counts[index]++;
    if (v.kind !== "car") continue;
    if (e.type === "sink" && e.road === v.lane.road && passed(e.at) && sim.random() < e.share) {
      const { x, y } = getPose(v);
      if (recycle(sim, v)) sim.ghosts.push({ x, y, tx: e.target[0], ty: e.target[1], t: 0 });
      return;
    }
    if (e.type === "divert" && e.road === v.lane.road && e.dir === v.lane.dir) {
      const target = findLane(sim, e.to, e.toDir);
      if (!passed(target.at) || sim.random() >= e.share) continue;
      const s = Math.max(VEHICLE_LENGTH.car / 2, toS(target, v.lane.at));
      if (!hasRoom(sim, target, s, VEHICLE_LENGTH.car)) continue;
      v.turn = { ...getPose(v), t: 0 };
      v.lane = target;
      v.s = s;
      return;
    }
  }
}

/** @param flow Anzeige „Verkehrsfluss“ (0–100): bestimmt das allgemeine Tempo */
export function step(sim: Simulation, dt: number, flow: number) {
  sim.time += dt;
  sim.sceneTime += dt;
  spawnVehicles(sim);

  const flowFactor = 0.35 + 0.65 * Math.min(1, flow / 70);
  const passing = sim.vehicles.filter((v) => v.passing);
  const moved: [Vehicle, number][] = [];

  for (const lane of sim.lanes) {
    const queue = sim.vehicles.filter((v) => v.lane === lane && !v.passing).sort((a, b) => b.s - a.s);
    queue.forEach((v, i) => {
      const c = toCoordinate(lane, v.s);
      const half = VEHICLE_LENGTH[v.kind] / 2;
      const free = FREE_SPEED * lane.tempo * v.factor * flowFactor * zoneFactor(sim, lane, c);
      const leader = queue[i - 1];
      const leaderBack = leader ? leader.s - VEHICLE_LENGTH[leader.kind] / 2 : Infinity;
      let room = leaderBack - MIN_GAP - (v.s + half);

      for (const stop of lane.stops) {
        const distance = stop.line - (v.s + half);
        if (distance < -1) continue;
        // Nicht in die Kreuzung fahren, wenn dahinter kein Platz ist
        const exitBlocked = leader && leader.speed < 4 && leaderBack > stop.line && leaderBack - stop.line < 20 + 2 * half;
        if (exitBlocked || !isGreen(sim, stop.junction, lane.axis)) room = Math.min(room, distance);
      }

      const makeWay = passing.some((p) => p.lane.road === lane.road && Math.abs(toCoordinate(p.lane, p.s) - c) < 38);
      v.aside += ((makeWay ? 1 : 0) - v.aside) * Math.min(1, dt * 5);

      const target = Math.min(free * (makeWay ? 0.35 : 1), Math.max(0, room * 1.7));
      v.speed += Math.max(-BRAKING * dt, Math.min(ACCELERATION * dt, target - v.speed));
      const before = v.s;
      v.s = Math.max(before, Math.min(before + v.speed * dt, leaderBack - half - 0.5));
      moved.push([v, before]);
    });
  }
  for (const v of passing) {
    const before = v.s;
    v.speed = FREE_SPEED * v.lane.tempo * v.factor;
    v.s += v.speed * dt;
    moved.push([v, before]);
  }

  for (const [v, before] of moved) {
    v.average += (v.speed - v.average) * Math.min(1, dt / 2);
    if (v.turn && (v.turn.t += dt / 0.6) >= 1) v.turn = null;
    if (v.kind === "salt") sim.treated.add(iceCell(v.lane.road, toCoordinate(v.lane, v.s)));
    handleCrossings(sim, v, before);
    if (v.s >= v.lane.length && !recycle(sim, v)) v.s = v.lane.length;
  }

  for (const g of sim.ghosts) g.t += dt / 0.9;
  sim.ghosts = sim.ghosts.filter((g) => g.t < 1);
  if (!sim.effects.some((e) => e.type === "train" && e.mode === "stopped" && isActive(sim, e))) sim.trainPosition += dt * 42;
}

/** Position und Drehung zum Zeichnen */
export function getPose(v: Vehicle): { x: number; y: number; angle: number } {
  const { lane } = v;
  const c = toCoordinate(lane, v.s);
  const side = (v.passing ? 0 : lane.offset + v.aside * 1.8) * lane.dir;
  const now =
    lane.axis === "h"
      ? { x: c, y: lane.at + side, angle: lane.dir === 1 ? 0 : Math.PI }
      : { x: lane.at - side, y: c, angle: (lane.dir * Math.PI) / 2 };
  if (!v.turn) return now;
  const { t } = v.turn;
  // auf dem kürzesten Weg drehen
  const delta = Math.atan2(Math.sin(now.angle - v.turn.angle), Math.cos(now.angle - v.turn.angle));
  return {
    x: v.turn.x + (now.x - v.turn.x) * t,
    y: v.turn.y + (now.y - v.turn.y) * t,
    angle: v.turn.angle + delta * t,
  };
}

/** 1 = freie Fahrt, 0 = steht */
export const speedRatio = (v: Vehicle) => v.average / (FREE_SPEED * v.lane.tempo);
