import { describe, expect, it } from "vitest";
import { SHIFTS } from "@/data/shifts";
import { EVENTS_PER_SHIFT } from "./draw";
import {
  ALARM_SECONDS,
  START_VALUE,
  TIMEOUT_PENALTY,
  formatClock,
  gameReducer,
  initialState,
  type Action,
  type GameState,
} from "./game";

function play(state: GameState, ...actions: Action[]): GameState {
  return actions.reduce(gameReducer, state);
}

/** Startet Schicht 1 und läuft weiter, bis der erste Alarm offen ist. */
function untilFirstAlarm(): GameState {
  let s = play(initialState, { type: "start", name: "Lena", seed: 1 }, { type: "beginShift" });
  for (let i = 0; i < 200 && !s.activeEvent; i++) s = gameReducer(s, { type: "tick" });
  return s;
}

describe("formatClock", () => {
  it("rechnet Spielminuten in Uhrzeit um", () => {
    expect(formatClock(0)).toBe("06:00");
    expect(formatClock(97.5)).toBe("07:37");
    expect(formatClock(180)).toBe("09:00");
  });
});

describe("gameReducer", () => {
  it("normalisiert den Spielernamen", () => {
    expect(gameReducer(initialState, { type: "start", name: "   ", seed: 1 }).playerName).toBe("Unbekannt");
    expect(gameReducer(initialState, { type: "start", name: "x".repeat(30), seed: 1 }).playerName).toBe("x".repeat(20));
    expect(gameReducer(initialState, { type: "start", name: " Lena ", seed: 1 }).playerName).toBe("Lena");
  });

  it("start führt zur Einweisung von Schicht 1 mit vollen Startwerten", () => {
    const s = gameReducer(initialState, { type: "start", name: "Lena", seed: 1 });
    expect(s.phase).toBe("briefing");
    expect(s.shift).toBe(0);
    expect(s.flow).toBe(START_VALUE);
    expect(s.trust).toBe(START_VALUE);
    expect(s.minute).toBe(0);
  });

  it("aktiviert das erste Ereignis zu seiner Minute", () => {
    const s = untilFirstAlarm();
    expect(s.activeEvent).toBe(s.events[0]);
    expect(s.minute).toBeGreaterThanOrEqual(s.events[0].at);
    expect(s.countdown).toBe(ALARM_SECONDS);
  });

  it("choose wendet die Werte an, begrenzt sie und zeigt das Feedback", () => {
    const alarm = untilFirstAlarm();
    const option = alarm.events[0].options[0];
    const s = play({ ...alarm, flow: 95 }, { type: "choose", index: 0 });
    expect(s.phase).toBe("feedback");
    expect(s.flow).toBe(Math.min(100, 95 + option.flow));
    expect(s.flow).toBeLessThanOrEqual(100);
    expect(s.nextEvent).toBe(1);
    expect(s.activeEvent).toBeNull();
    expect(s.outcome?.option).toBe(option);
    expect(s.outcome?.timedOut).toBe(false);
    if (option.source) expect(s.usedSources).toContain(option.source);
  });

  it("ignoriert choose außerhalb von playing (Doppelklick)", () => {
    const afterFirst = play(untilFirstAlarm(), { type: "choose", index: 0 });
    expect(gameReducer(afterFirst, { type: "choose", index: 1 })).toBe(afterFirst);
    expect(gameReducer(afterFirst, { type: "tick" })).toBe(afterFirst);
  });

  it("ignoriert choose mit ungültigem Index", () => {
    const alarm = untilFirstAlarm();
    expect(gameReducer(alarm, { type: "choose", index: 99 })).toBe(alarm);
  });

  it("Zeitablauf wendet die Strafe an", () => {
    let s = untilFirstAlarm();
    for (let i = 0; i < ALARM_SECONDS; i++) s = gameReducer(s, { type: "tick" });
    expect(s.phase).toBe("feedback");
    expect(s.outcome?.timedOut).toBe(true);
    expect(s.outcome?.option).toBeNull();
    expect(s.trust).toBe(START_VALUE + TIMEOUT_PENALTY.trust);
    expect(s.nextEvent).toBe(1);
  });

  it("ein offener Alarm kann den Verkehrsfluss auf 0 bringen", () => {
    const s = gameReducer({ ...untilFirstAlarm(), flow: 0.4 }, { type: "tick" });
    expect(s.phase).toBe("gameover");
    expect(s.gameOverReason).toBe("flow");
    expect(s.flow).toBe(0);
  });

  it("continue mit Vertrauen 0 führt zum Game Over", () => {
    const fb = play(untilFirstAlarm(), { type: "choose", index: 0 });
    const s = gameReducer({ ...fb, trust: 0 }, { type: "continue" });
    expect(s.phase).toBe("gameover");
    expect(s.gameOverReason).toBe("trust");
  });

  it("continue mit Werten über 0 spielt weiter", () => {
    const fb = play(untilFirstAlarm(), { type: "choose", index: 0 });
    expect(gameReducer(fb, { type: "continue" }).phase).toBe("playing");
  });

  it("die Schicht wartet auf einen offenen Alarm, auch um 09:00", () => {
    const s = gameReducer({ ...untilFirstAlarm(), minute: 180, countdown: 10 }, { type: "tick" });
    expect(s.phase).toBe("playing");
    expect(s.activeEvent).not.toBeNull();
  });

  it("nach dem letzten Ereignis und 09:00 kommt der Schichtbericht", () => {
    const base = play(initialState, { type: "start", name: "Lena", seed: 1 }, { type: "beginShift" });
    const done = { ...base, nextEvent: base.events.length, minute: 179 };
    expect(gameReducer(done, { type: "tick" }).phase).toBe("report");
    expect(gameReducer({ ...done, minute: 100 }, { type: "tick" }).phase).toBe("playing");
  });

  it("nextShift geht zur nächsten Schicht, nach der letzten zum Finale", () => {
    const base = play(initialState, { type: "start", name: "Lena", seed: 1 });
    const report1 = { ...base, phase: "report" as const, shift: 0, flow: 12, minute: 180, nextEvent: 5 };
    const s = gameReducer(report1, { type: "nextShift" });
    expect(s.phase).toBe("briefing");
    expect(s.shift).toBe(1);
    expect(s.flow).toBe(START_VALUE);
    expect(s.minute).toBe(0);
    expect(s.nextEvent).toBe(0);

    const report3 = { ...base, phase: "report" as const, shift: 2 };
    expect(gameReducer(report3, { type: "nextShift" }).phase).toBe("finale");
  });

  it("restartShift setzt die Schicht zurück", () => {
    const base = play(initialState, { type: "start", name: "Lena", seed: 1 });
    const over = {
      ...base,
      phase: "gameover" as const,
      shift: 1,
      minute: 120,
      nextEvent: 3,
      flow: 0,
      trust: 30,
      gameOverReason: "flow" as const,
      usedSources: ["gps" as const],
    };
    const s = gameReducer(over, { type: "restartShift" });
    expect(s.phase).toBe("briefing");
    expect(s.shift).toBe(1);
    expect(s.minute).toBe(0);
    expect(s.nextEvent).toBe(0);
    expect(s.flow).toBe(START_VALUE);
    expect(s.trust).toBe(START_VALUE);
    expect(s.gameOverReason).toBeNull();
    expect(s.usedSources).toEqual([]);
    expect(s.playerName).toBe("Lena");
  });

  it("reset führt zurück zum Start, merkt sich aber gespielte Ereignisse", () => {
    const before = untilFirstAlarm();
    const s = gameReducer(before, { type: "reset" });
    expect(s).toEqual({ ...initialState, seenEvents: before.seenEvents });
  });

  it("jede Schicht zieht ihre Ereignisse aus dem eigenen Pool", () => {
    let s = gameReducer(initialState, { type: "start", name: "Lena", seed: 7 });
    for (let shift = 0; shift < SHIFTS.length; shift++) {
      const pool = SHIFTS[shift].events.map((e) => e.id);
      expect(s.shift).toBe(shift);
      expect(s.events).toHaveLength(EVENTS_PER_SHIFT);
      for (const e of s.events) expect(pool).toContain(e.id);
      s = gameReducer({ ...s, phase: "report" }, { type: "nextShift" });
    }
    expect(s.phase).toBe("finale");
  });

  it("Neustart der Schicht und „Nochmal spielen“ bringen neue Ereignisse", () => {
    const first = gameReducer(initialState, { type: "start", name: "Lena", seed: 3 });
    const firstIds = first.events.map((e) => e.id);

    const retry = gameReducer({ ...first, phase: "gameover" }, { type: "restartShift" });
    for (const e of retry.events) expect(firstIds).not.toContain(e.id);

    const again = play(first, { type: "reset" }, { type: "start", name: "Lena", seed: 3 });
    for (const e of again.events) expect(firstIds).not.toContain(e.id);
  });
});
