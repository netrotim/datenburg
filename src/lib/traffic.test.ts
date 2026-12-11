import { describe, expect, it } from "vitest";
import { SCENES } from "@/data/scenes";
import type { Effect } from "@/data/sceneTypes";
import { VEHICLE_LENGTH, createSimulation, iceCell, setScene, step, toCoordinate, type Simulation } from "./traffic";

function run(sim: Simulation, seconds: number) {
  for (let t = 0; t < seconds; t += 1 / 60) step(sim, 1 / 60, 70);
}

function scene(effects: Effect[], seconds: number) {
  const sim = createSimulation();
  run(sim, 5);
  setScene(sim, "test", effects);
  run(sim, seconds);
  return sim;
}

/** Durchschnittstempo der Autos auf einem Stück der B12 Richtung Süden */
function speedOnB12(sim: Simulation, a: number, b: number) {
  const cars = sim.vehicles.filter((v) => {
    const c = toCoordinate(v.lane, v.s);
    return v.kind === "car" && v.lane.road === "b12" && v.lane.dir === 1 && c > a && c < b;
  });
  expect(cars.length).toBeGreaterThan(0);
  return cars.reduce((sum, v) => sum + v.speed, 0) / cars.length;
}

function expectNoOverlap(sim: Simulation, label: string) {
  for (const lane of sim.lanes) {
    const queue = sim.vehicles.filter((v) => v.lane === lane && !v.passing).sort((a, b) => b.s - a.s);
    for (let i = 1; i < queue.length; i++) {
      const [front, back] = [queue[i - 1], queue[i]];
      const needed = (VEHICLE_LENGTH[front.kind] + VEHICLE_LENGTH[back.kind]) / 2;
      expect(front.s - back.s, `${label} ${lane.road}`).toBeGreaterThan(needed - 0.1);
    }
  }
}

describe("Verkehrssimulation", () => {
  it("ein Streufahrzeug hält die Autos dahinter auf und streut die Straße", () => {
    const sim = scene([{ type: "vehicle", kind: "salt", road: "b12", dir: 1, at: 0, speed: 0.42 }], 8);
    const salt = sim.vehicles.find((v) => v.kind === "salt")!;
    const position = toCoordinate(salt.lane, salt.s);
    const free = speedOnB12(scene([], 8), -100, 300);
    expect(speedOnB12(sim, position - 90, position)).toBeLessThan(free * 0.7);
    expect(sim.treated.size).toBeGreaterThan(10);
  });

  it("Eis bremst, gestreutes Eis nicht mehr", () => {
    const sim = scene([{ type: "zone", road: "b12", a: -200, b: 400, speed: 0.4, look: "ice" }], 6);
    const icy = speedOnB12(sim, 0, 260);
    expect(icy).toBeLessThan(speedOnB12(scene([], 6), 0, 260) * 0.6);
    for (let c = -200; c <= 400; c += 4) sim.treated.add(iceCell("b12", c));
    run(sim, 6);
    expect(speedOnB12(sim, 0, 260)).toBeGreaterThan(icy * 1.5);
  });

  it("Zählstelle zählt, und eine Umleitung nimmt ihr Autos weg", () => {
    const counter: Effect = { type: "counter", road: "b12", at: 150 };
    const open = scene([counter], 15);
    const diverted = scene([counter, { type: "divert", road: "b12", dir: 1, to: "nord", toDir: -1, share: 1 }], 15);
    expect(open.counts[0]).toBeGreaterThan(5);
    expect(diverted.counts[0]).toBeLessThan(open.counts[0]);
  });

  it("Folgen der letzten Entscheidung laufen im nächsten Alarm weiter", () => {
    const sim = scene(
      [
        { type: "weather", kind: "snow", until: 10 },
        { type: "note", x: 0, y: 0, text: "alt", tone: "info" },
      ],
      4,
    );
    setScene(sim, "alarm", [{ type: "weather", kind: "rain" }], true);
    expect(sim.effects.map((e) => e.type)).toEqual(["weather", "weather"]);
    expect(sim.effects[0].until).toBeCloseTo(6, 0);
    setScene(sim, "entscheidung", []);
    expect(sim.effects).toEqual([]);
  });

  it("in keiner Szene fahren Fahrzeuge ineinander, und danach normalisiert sich der Verkehr", { timeout: 60_000 }, () => {
    const sim = createSimulation();
    const normal = sim.vehicles.length;
    for (const [id, { alarm, outcomes }] of Object.entries(SCENES)) {
      for (const [i, effects] of outcomes.entries()) {
        setScene(sim, `${id}:alarm${i}`, alarm, true);
        run(sim, 4);
        setScene(sim, `${id}:${i}`, effects);
        run(sim, 12);
        expectNoOverlap(sim, `${id}:${i}`);
      }
    }
    setScene(sim, "idle", []);
    run(sim, 60);
    expect(sim.vehicles.length).toBeLessThanOrEqual(normal + 5);
    expect(sim.vehicles.filter((v) => v.average > 5).length).toBeGreaterThan(sim.vehicles.length * 0.5);
  });
});
