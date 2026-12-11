import type { GameEvent, ScheduledEvent } from "@/data/types";

/** Spielminuten, um die herum die Alarme kommen (0 = 06:00, 180 = 09:00). */
export const ALARM_SLOTS = [10, 45, 80, 115, 145];
/** So viele Ereignisse werden pro Schicht aus dem Pool gezogen. */
export const EVENTS_PER_SHIFT = ALARM_SLOTS.length;
/** Jeder Alarm kommt bis zu so viele Minuten früher oder später. */
export const SLOT_JITTER = 5;

/**
 * Zufallsgenerator mit Startwert (mulberry32). Der Reducer muss bei gleicher
 * Eingabe immer dasselbe liefern, deshalb kein Math.random() in der Spiellogik.
 */
export function createRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Zieht zufällige Ereignisse für eine Schicht. Noch nicht gespielte kommen zuerst;
 * reichen sie nicht, wird mit alten aufgefüllt, die zuletzt gezogenen als Letztes.
 *
 * @param seen IDs der schon gezogenen Ereignisse, die neuesten am Ende
 */
export function drawEvents(pool: GameEvent[], seen: string[], random: () => number): ScheduledEvent[] {
  const recent = seen.filter((id) => pool.some((e) => e.id === id)).slice(-EVENTS_PER_SHIFT);
  const rank = (e: GameEvent) => (recent.includes(e.id) ? 2 : seen.includes(e.id) ? 1 : 0);
  const picked = shuffle(pool, random)
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, EVENTS_PER_SHIFT);

  // Noch einmal mischen, damit aufgefüllte Ereignisse nicht immer am Ende kommen.
  return shuffle(picked, random).map((event, i) => ({
    ...event,
    at: ALARM_SLOTS[i] - SLOT_JITTER + Math.floor(random() * (2 * SLOT_JITTER + 1)),
  }));
}
