import { describe, expect, it } from "vitest";
import { DATA_SOURCES, SHIFTS } from "./shifts";

describe("Spielinhalte", () => {
  it("hat genau drei Schichten mit den Nummern 1, 2, 3", () => {
    expect(SHIFTS).toHaveLength(3);
    expect(SHIFTS.map((s) => s.number)).toEqual([1, 2, 3]);
  });

  it("jede Schicht hat 4–5 Ereignisse mit aufsteigender Startzeit zwischen 5 und 150", () => {
    for (const shift of SHIFTS) {
      expect(shift.events.length).toBeGreaterThanOrEqual(4);
      expect(shift.events.length).toBeLessThanOrEqual(5);
      expect(shift.events[0].at).toBeGreaterThanOrEqual(5);
      expect(shift.events[shift.events.length - 1].at).toBeLessThanOrEqual(150);
      for (let i = 1; i < shift.events.length; i++) {
        expect(shift.events[i].at).toBeGreaterThan(shift.events[i - 1].at);
      }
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
