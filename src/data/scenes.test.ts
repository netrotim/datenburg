import { describe, expect, it } from "vitest";
import { SCENES } from "./scenes";
import { SHIFTS } from "./shifts";

const EVENTS = SHIFTS.flatMap((s) => s.events);

describe("Live-Szenen", () => {
  it("jedes Ereignis hat eine Szene und jede Antwort eine eigene sichtbare Folge", () => {
    expect(Object.keys(SCENES).sort()).toEqual(EVENTS.map((e) => e.id).sort());
    for (const event of EVENTS) {
      const { alarm, outcomes } = SCENES[event.id];
      expect(outcomes, event.id).toHaveLength(event.options.length);
      for (const effects of [alarm, ...outcomes]) {
        expect(effects.some((e) => e.type === "note"), event.id).toBe(true);
      }
      const distinct = new Set([alarm, ...outcomes].map((effects) => JSON.stringify(effects)));
      expect(distinct.size, event.id).toBe(outcomes.length + 1);
    }
  });
});
