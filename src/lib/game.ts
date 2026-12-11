import { SHIFTS } from "@/data/shifts";
import type { EventOption, GameEvent, ScheduledEvent, SourceId } from "@/data/types";
import { createRandom, drawEvents } from "./draw";

/** Länge einer Schicht in Spielminuten (06:00 → 09:00). */
export const SHIFT_MINUTES = 180;
/** Spielminuten pro echter Sekunde. */
export const MINUTES_PER_TICK = 1.5;
/** Sekunden Zeit zum Entscheiden bei einem Alarm. */
export const ALARM_SECONDS = 20;
/** So viel Verkehrsfluss geht pro Sekunde verloren, solange ein Alarm offen ist. */
export const ALARM_DRAIN = 0.5;
/** Startwert beider Anzeigen zu Beginn jeder Schicht. */
export const START_VALUE = 70;
/** Strafe, wenn der Countdown abläuft. */
export const TIMEOUT_PENALTY = { flow: -20, trust: -10 };

export type Phase = "start" | "briefing" | "playing" | "feedback" | "report" | "gameover" | "finale";

export interface Outcome {
  event: GameEvent;
  option: EventOption | null;
  timedOut: boolean;
}

export interface GameState {
  phase: Phase;
  playerName: string;
  /** Index der Schicht (0–2) */
  shift: number;
  minute: number;
  flow: number;
  trust: number;
  /** Startwert für die nächste Ziehung */
  seed: number;
  /** IDs aller bisher gezogenen Ereignisse (neueste am Ende), bleibt auch bei „Nochmal spielen“ erhalten */
  seenEvents: string[];
  /** Für die aktuelle Schicht gezogene Ereignisse */
  events: ScheduledEvent[];
  /** Index des nächsten Ereignisses in events */
  nextEvent: number;
  activeEvent: GameEvent | null;
  countdown: number;
  outcome: Outcome | null;
  gameOverReason: "flow" | "trust" | null;
  usedSources: SourceId[];
}

export type Action =
  | { type: "start"; name: string; seed: number }
  | { type: "beginShift" }
  | { type: "tick" }
  | { type: "choose"; index: number }
  | { type: "continue" }
  | { type: "restartShift" }
  | { type: "nextShift" }
  | { type: "reset" };

const MAX_NAME_LENGTH = 20;

export const initialState: GameState = {
  phase: "start",
  playerName: "",
  shift: 0,
  minute: 0,
  flow: START_VALUE,
  trust: START_VALUE,
  seed: 0,
  seenEvents: [],
  events: [],
  nextEvent: 0,
  activeEvent: null,
  countdown: 0,
  outcome: null,
  gameOverReason: null,
  usedSources: [],
};

/** Beginnt eine Schicht von vorn und zieht dafür neue Ereignisse. */
function enterShift(state: GameState, shift: number): GameState {
  const random = createRandom(state.seed);
  const events = drawEvents(SHIFTS[shift].events, state.seenEvents, random);
  const drawn = events.map((e) => e.id);
  return {
    ...initialState,
    phase: "briefing",
    playerName: state.playerName,
    shift,
    events,
    seenEvents: [...state.seenEvents.filter((id) => !drawn.includes(id)), ...drawn],
    seed: Math.floor(random() * 2 ** 32),
  };
}

const clamp = (value: number) => Math.max(0, Math.min(100, value));

function normaliseName(name: string): string {
  const trimmed = name.trim().slice(0, MAX_NAME_LENGTH).trim();
  return trimmed === "" ? "Unbekannt" : trimmed;
}

/** Beendet den offenen Alarm mit einer Option (oder als Zeitablauf). */
function resolve(state: GameState, option: EventOption | null): GameState {
  const event = state.activeEvent!;
  const delta = option ?? TIMEOUT_PENALTY;
  const usedSources =
    option?.source && !state.usedSources.includes(option.source)
      ? [...state.usedSources, option.source]
      : state.usedSources;
  return {
    ...state,
    phase: "feedback",
    flow: clamp(state.flow + delta.flow),
    trust: clamp(state.trust + delta.trust),
    activeEvent: null,
    countdown: 0,
    nextEvent: state.nextEvent + 1,
    outcome: { event, option, timedOut: option === null },
    usedSources,
  };
}

function tick(state: GameState): GameState {
  const minute = Math.min(SHIFT_MINUTES, state.minute + MINUTES_PER_TICK);

  if (state.activeEvent) {
    const flow = clamp(state.flow - ALARM_DRAIN);
    const countdown = state.countdown - 1;
    if (flow <= 0) {
      return { ...state, minute, flow: 0, countdown, activeEvent: null, phase: "gameover", gameOverReason: "flow" };
    }
    const next = { ...state, minute, flow, countdown };
    return countdown <= 0 ? resolve(next, null) : next;
  }

  const upcoming = state.events[state.nextEvent];
  if (upcoming && upcoming.at <= minute) {
    return { ...state, minute, activeEvent: upcoming, countdown: ALARM_SECONDS };
  }
  if (!upcoming && minute >= SHIFT_MINUTES) {
    return { ...state, minute, phase: "report" };
  }
  return { ...state, minute };
}

export function gameReducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case "start":
      if (state.phase !== "start") return state;
      return enterShift({ ...state, playerName: normaliseName(action.name), seed: action.seed }, 0);

    case "beginShift":
      if (state.phase !== "briefing") return state;
      return { ...state, phase: "playing" };

    case "tick":
      if (state.phase !== "playing") return state;
      return tick(state);

    case "choose": {
      if (state.phase !== "playing" || !state.activeEvent) return state;
      const option = state.activeEvent.options[action.index];
      if (!option) return state;
      return resolve(state, option);
    }

    case "continue":
      if (state.phase !== "feedback") return state;
      if (state.flow <= 0) return { ...state, phase: "gameover", gameOverReason: "flow" };
      if (state.trust <= 0) return { ...state, phase: "gameover", gameOverReason: "trust" };
      return { ...state, phase: "playing" };

    case "restartShift":
      if (state.phase !== "gameover") return state;
      return enterShift(state, state.shift);

    case "nextShift":
      if (state.phase !== "report") return state;
      if (state.shift >= SHIFTS.length - 1) return { ...state, phase: "finale" };
      return enterShift(state, state.shift + 1);

    case "reset":
      return { ...initialState, seenEvents: state.seenEvents };
  }
}

/** 0 → "06:00", 97.5 → "07:37", 180 → "09:00" */
export function formatClock(minute: number): string {
  const total = 6 * 60 + Math.floor(minute);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
