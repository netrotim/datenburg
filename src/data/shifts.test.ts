import { describe, expect, it } from "vitest";
import { EVENTS_PER_SHIFT } from "@/lib/draw";
import { ALARM_DRAIN, START_VALUE } from "@/lib/game";
import { DATA_SOURCES, SHIFTS } from "./shifts";
import type { GameEvent } from "./types";

describe("Spielinhalte", () => {
  it("hat genau drei Schichten mit den Nummern 1, 2, 3", () => {
    expect(SHIFTS).toHaveLength(3);
    expect(SHIFTS.map((s) => s.number)).toEqual([1, 2, 3]);
  });

  it("jeder Pool reicht für zwei Durchgänge ohne Wiederholung", () => {
    for (const shift of SHIFTS) {
      expect(shift.events.length).toBeGreaterThanOrEqual(2 * EVENTS_PER_SHIFT);
    }
  });

  it("jede mögliche Ziehung ist in jeder Reihenfolge schaffbar", () => {
    // Annahme: 10 Sekunden Bedenkzeit pro Alarm. Gezählt werden nur Verluste,
    // damit das Ergebnis nicht von der Reihenfolge abhängt.
    const drain = 10 * ALARM_DRAIN;
    const winnable = (events: GameEvent[], flow: number, trust: number): boolean => {
      if (flow <= 0 || trust <= 0) return false;
      if (events.length === 0) return true;
      return events[0].options.some((o) =>
        winnable(events.slice(1), flow - drain + Math.min(0, o.flow), trust + Math.min(0, o.trust)),
      );
    };
    const combinations = (pool: GameEvent[], size: number): GameEvent[][] =>
      size === 0
        ? [[]]
        : pool.flatMap((e, i) => combinations(pool.slice(i + 1), size - 1).map((rest) => [e, ...rest]));

    for (const shift of SHIFTS) {
      const impossible = combinations(shift.events, EVENTS_PER_SHIFT)
        .filter((draw) => !winnable(draw, START_VALUE, START_VALUE))
        .map((draw) => draw.map((e) => e.id).join(", "));
      expect(impossible).toEqual([]);
    }
  });

  it("Ereignis-IDs sind über alle Schichten eindeutig", () => {
    const ids = SHIFTS.flatMap((s) => s.events.map((e) => e.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("jedes Ereignis hat 2–4 Optionen und vollständige Texte", () => {
    for (const event of SHIFTS.flatMap((s) => s.events)) {
      expect(event.title.trim()).not.toBe("");
      expect(event.text.trim()).not.toBe("");
      expect(event.info.trim()).not.toBe("");
      expect(event.options.length).toBeGreaterThanOrEqual(2);
      expect(event.options.length).toBeLessThanOrEqual(4);
      for (const option of event.options) {
        expect(option.label.trim()).not.toBe("");
        expect(option.feedback.trim()).not.toBe("");
      }
    }
  });

  it("in Schicht 2 hat jede Option eine Datenquelle, und alle Quellen existieren", () => {
    const known = new Set(DATA_SOURCES.map((d) => d.id));
    for (const option of SHIFTS[1].events.flatMap((e) => e.options)) {
      expect(option.source).toBeDefined();
    }
    for (const option of SHIFTS.flatMap((s) => s.events.flatMap((e) => e.options))) {
      if (option.source) expect(known.has(option.source)).toBe(true);
    }
  });

  it("jede Schicht hat mindestens 3 Zeilen Einweisung und 3 Zeilen Schichtbericht", () => {
    for (const shift of SHIFTS) {
      expect(shift.briefing.length).toBeGreaterThanOrEqual(3);
      expect(shift.report.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("jede Datenquelle ist genau einmal definiert", () => {
    const ids = DATA_SOURCES.map((d) => d.id);
    expect(new Set(ids).size).toBe(7);
    expect(ids).toHaveLength(7);
  });
});
