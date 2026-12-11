import { describe, expect, it } from "vitest";
import { SHIFTS } from "@/data/shifts";
import { ALARM_SLOTS, EVENTS_PER_SHIFT, SLOT_JITTER, createRandom, drawEvents } from "./draw";

const POOL = SHIFTS[0].events;
const ids = (events: { id: string }[]) => events.map((e) => e.id);
const seeds = (count: number) => Array.from({ length: count }, (_, i) => i);

describe("drawEvents", () => {
  it("zieht verschiedene Ereignisse mit aufsteigenden Alarmzeiten", () => {
    for (const seed of seeds(200)) {
      const events = drawEvents(POOL, [], createRandom(seed));
      expect(new Set(ids(events)).size).toBe(EVENTS_PER_SHIFT);
      events.forEach((e, i) => {
        expect(Math.abs(e.at - ALARM_SLOTS[i])).toBeLessThanOrEqual(SLOT_JITTER);
        if (i > 0) expect(e.at).toBeGreaterThan(events[i - 1].at);
      });
    }
  });

  it("gleicher Startwert = gleiche Ziehung, andere Startwerte = andere Ziehungen", () => {
    expect(drawEvents(POOL, [], createRandom(5))).toEqual(drawEvents(POOL, [], createRandom(5)));
    const draws = new Set(seeds(50).map((s) => ids(drawEvents(POOL, [], createRandom(s))).join()));
    expect(draws.size).toBeGreaterThan(40);
  });

  it("jedes Ereignis aus dem Pool kann vorkommen", () => {
    const drawn = new Set(seeds(200).flatMap((s) => ids(drawEvents(POOL, [], createRandom(s)))));
    expect(drawn.size).toBe(POOL.length);
  });

  it("nimmt erst neue Ereignisse und wiederholt nie die letzte Ziehung", () => {
    for (const seed of seeds(50)) {
      const random = createRandom(seed);
      const a = ids(drawEvents(POOL, [], random));
      const b = ids(drawEvents(POOL, a, random));
      const c = ids(drawEvents(POOL, [...a, ...b], random));
      expect(b.filter((id) => a.includes(id))).toEqual([]);
      expect(c.filter((id) => b.includes(id))).toEqual([]);
      const unseen = ids(POOL).filter((id) => !a.includes(id) && !b.includes(id));
      for (const id of unseen) expect(c).toContain(id);
    }
  });
});
