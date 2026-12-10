# Datenburg Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A small Next.js learning game: the player runs a traffic control centre for three shifts, answers alarm events under a countdown, and learns what Big Data does in traffic.

**Architecture:** One client-side game page driven by a pure reducer (`src/lib/game.ts`) and a 1-second interval. All text lives in `src/data/shifts.ts`. A second static page `/wissen` holds the full answers. Static export to `out/`.

**Tech Stack:** Next.js 16 (App Router, TypeScript), Tailwind 4, Vitest for the reducer and content checks, Playwright (pre-installed) for a screenshot smoke test.

**Spec:** `docs/design.md`

## Global Constraints

- All user-facing text in German.
- No FNAF characters, art, names or sounds; no horror or jumpscares. Only the control-room / survive-the-shift principle.
- No server, no database, no image files; graphics with CSS/SVG only.
- `next.config.ts`: `output: "export"`, `trailingSlash: true`, `images: { unoptimized: true }`.
- No `next/font/google` (build must not need Google Fonts); use a system monospace stack.
- Shift clock 06:00 → 09:00 (180 in-game minutes), 3 shifts, 4–5 events each.
- Designed for laptop/beamer (≥1024 px wide); usable on a 390 px phone.
- No git commits (user did not ask); project lives in `/home/user/datenburg`.

## Review Focus

1. Double click on an option, or a click in the same second the countdown hits 0 → resolved exactly once (Task 2 test `ignores choose outside playing`).
2. Empty, whitespace-only or very long name → "Unbekannt" / cut to 20 chars (Task 2 test `normalises player name`).
3. Flow meter drained to 0 by an unanswered alarm → game over, not a negative meter (Task 2 test `alarm drain can end the game`).
4. Last event still open at 09:00 → shift does not end until it is resolved (Task 2 test `shift waits for open alarm`).
5. Small screens (1024×768 beamer, 390×844 phone) → no horizontal overflow, alarm buttons reachable (Task 4 Playwright check).

---

### Task 1: Scaffold, config and content

**Files:**
- Create: project via `create-next-app` in `/home/user/datenburg`
- Modify: `next.config.ts`, `src/app/layout.tsx`, `src/app/globals.css`, `package.json` (add `"test": "vitest run"`)
- Create: `src/data/types.ts`, `src/data/shifts.ts`, `src/data/shifts.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export type SourceId = "gps" | "schleife" | "kamera" | "ticket" | "fahrzeug" | "mobilfunk" | "wetter";
  export type SpotId = "kreuzung" | "b12" | "bahnhof" | "wohngebiet" | "schule" | "innenstadt";
  export interface EventOption { label: string; flow: number; trust: number; feedback: string; source?: SourceId }
  export interface GameEvent { id: string; at: number; spot: SpotId; title: string; text: string; options: EventOption[]; info: string }
  export interface Shift { number: 1 | 2 | 3; question: string; briefing: string[]; events: GameEvent[]; report: string[] }
  export interface DataSource { id: SourceId; icon: string; name: string }
  // shifts.ts
  export const SHIFTS: Shift[];          // length 3
  export const DATA_SOURCES: DataSource[]; // one per SourceId
  ```

- [ ] **Step 1:** `npx create-next-app@latest datenburg --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --disable-git --yes`, then `npm i -D vitest`. Set next.config per Global Constraints, drop `next/font/google` from layout, `lang="de"`, dark base styles.
- [ ] **Step 2: Write content test** `src/data/shifts.test.ts`:
  - `SHIFTS.length === 3`, numbers 1,2,3
  - each shift: 4–5 events, `at` strictly ascending, first `at >= 5`, last `at <= 150`, unique `id`s across all shifts
  - each event: 2–4 options, non-empty `label`/`feedback`/`info`
  - every shift-2 option has a `source`; every `source` exists in `DATA_SOURCES`
  - each shift: ≥3 `briefing` lines, ≥3 `report` lines
- [ ] **Step 3:** Run `npx vitest run src/data` → FAIL (module missing).
- [ ] **Step 4:** Write `types.ts` and `shifts.ts`. Content per spec: shift 1 = uses (Ampel/grüne Welle, Unfall/Umleitung, überfüllter Bus, Rettungswagen, Weiche/vorausschauende Wartung); shift 2 = pick the right data source (GPS, Induktionsschleife, Kamera, Ticketdaten, Fahrzeugsensoren/eCall, Mobilfunk, Wetter); shift 3 = dilemmas (Versicherung kauft Fahrdaten, Polizei will Bewegungsprofil, Hackerangriff auf Ampeln, Navi-Algorithmus schickt Verkehr durchs Wohngebiet, Gesichtserkennung an Kameras). Balance: good shift-1/2 answers ≈ +10…+15 flow, wrong ≈ −15; shift-3 options always cost one meter to gain the other so that always picking one side reaches 0 within ~4 events.
- [ ] **Step 5:** `npx vitest run src/data` → PASS.

### Task 2: Game reducer

**Files:**
- Create: `src/lib/game.ts`, `src/lib/game.test.ts`

**Interfaces:**
- Consumes: `SHIFTS`, `GameEvent`, `EventOption`, `SourceId` from Task 1.
- Produces:
  ```ts
  export const SHIFT_MINUTES = 180, MINUTES_PER_TICK = 1.5, ALARM_SECONDS = 20, ALARM_DRAIN = 0.5, START_VALUE = 70;
  export const TIMEOUT_PENALTY = { flow: -20, trust: -10 };
  export type Phase = "start" | "briefing" | "playing" | "feedback" | "report" | "gameover" | "finale";
  export interface Outcome { event: GameEvent; option: EventOption | null; timedOut: boolean }
  export interface GameState {
    phase: Phase; playerName: string; shift: number; minute: number; flow: number; trust: number;
    nextEvent: number; activeEvent: GameEvent | null; countdown: number; outcome: Outcome | null;
    gameOverReason: "flow" | "trust" | null; usedSources: SourceId[];
  }
  export type Action =
    | { type: "start"; name: string } | { type: "beginShift" } | { type: "tick" }
    | { type: "choose"; index: number } | { type: "continue" }
    | { type: "restartShift" } | { type: "nextShift" } | { type: "reset" };
  export const initialState: GameState;
  export function gameReducer(state: GameState, action: Action): GameState;
  export function formatClock(minute: number): string; // 0 → "06:00", 97.5 → "07:37", 180 → "09:00"
  ```

Transitions (each action is ignored — returns `state` unchanged — outside the listed phase):
- `start` (start): → briefing, shift 0, name normalised, shift values reset (minute 0, flow/trust 70, nextEvent 0, no alarm, usedSources []).
- `beginShift` (briefing): → playing.
- `tick` (playing): minute += 1.5 (max 180). With an active alarm: countdown −1, flow −0.5; flow ≤ 0 → gameover "flow"; countdown ≤ 0 → resolve as timeout (TIMEOUT_PENALTY, `option: null`). Without alarm: if next event's `at <= minute` → activate (countdown 20); else if all events done and minute ≥ 180 → report.
- `choose` (playing with active alarm): apply option deltas (clamp 0–100), add `source` to usedSources, outcome set, alarm cleared, nextEvent+1, → feedback.
- `continue` (feedback): flow ≤ 0 → gameover "flow"; trust ≤ 0 → gameover "trust"; else → playing.
- `restartShift` (gameover): shift values reset, → briefing.
- `nextShift` (report): last shift → finale; else shift+1, values reset, → briefing.
- `reset` (any): → initialState.

- [ ] **Step 1: Write tests** in `game.test.ts` (helper `play(state, ...actions)`):
  - `normalises player name`: `"  "` → "Unbekannt"; 30 chars → first 20; `" Lena "` → "Lena"
  - `formatClock` values above
  - `activates first event at its minute`: ticks until `minute >= SHIFTS[0].events[0].at` → `activeEvent.id` equals it, countdown 20
  - `choose applies deltas and clamps`: flow stays within 0–100, phase feedback, nextEvent 1
  - `ignores choose outside playing`: second `choose` in feedback returns identical state
  - `timeout applies penalty`: 20 ticks with alarm → outcome.timedOut, trust = 70 − 10
  - `alarm drain can end the game`: flow 0.4 with alarm + tick → gameover "flow", flow 0
  - `continue with trust 0 → gameover "trust"`
  - `shift waits for open alarm`: minute 180, alarm active → tick keeps playing
  - `report after last event and 09:00`, `nextShift` from shift 2 → finale, from 0 → briefing shift 1 with flow 70
  - `restartShift` resets minute 0, nextEvent 0, flow/trust 70
- [ ] **Step 2:** `npx vitest run src/lib` → FAIL.
- [ ] **Step 3:** Implement `game.ts`.
- [ ] **Step 4:** `npm test` → all PASS.

### Task 3: Control room UI

**Files:**
- Create: `src/components/Meter.tsx`, `CityMap.tsx`, `AlarmPanel.tsx`, `ControlRoom.tsx`, `Screens.tsx` (Start, Briefing, Feedback, Report, GameOver), `src/lib/sound.ts`
- Modify: `src/app/page.tsx` (client component: `useReducer(gameReducer, initialState)`, `setInterval(() => dispatch({type:"tick"}), 1000)` only while phase is playing; `playAlarm()` when an alarm activates)

**Interfaces:**
- Consumes: everything from Tasks 1–2.
- Produces: `CityMap({ flow: number; alertSpot: SpotId | null; points?: {spot: SpotId; label: string}[] })` (reused by the finale), `playAlarm(): void`, `setMuted(m: boolean)`.

Layout per spec sketch: top HUD (clock, shift, two meters, mute), left monitor with SVG city (roads, blocks, moving cars via SVG `animateMotion`; cars turn red and slower when flow < 40; pulsing red ring at `alertSpot`), right alarm panel (title, text, option buttons, countdown bar), bottom data-source strip (used sources lit). Feedback/briefing/report as overlay cards on top of the room. Monitor look: dark background, green/amber text, scanline overlay via CSS.

- [ ] **Step 1:** Build components and page.
- [ ] **Step 2:** `npm run build` → succeeds, `out/index.html` exists.

### Task 4: Finale, Wissen page, verification

**Files:**
- Create: `src/components/Finale.tsx`, `src/app/wissen/page.tsx`, `scripts/smoke.mjs`

Finale: "Was die Zentrale über dich weiß, {name}" — `CityMap` with four timed points (07:12 Wohngebiet, 07:41 Schule, 16:05 Sporthalle Di+Do, 18:30 Wohngebiet), the conclusions, the de Montjoye et al. 2013 fact, final meters, two columns Vorteile/Nachteile, buttons "Nochmal spielen" and "Zur Wissensseite".
Wissen: intro (Big Data, 3 V), sections for the three questions, sources list; link back to the game. Start screen links to `/wissen/` too.

- [ ] **Step 1:** Build Finale + Wissen page.
- [ ] **Step 2:** `scripts/smoke.mjs`: serve `out/` (`npx serve` or a tiny node static server), Playwright at 1280×720 and 390×844: enter name, start, wait for first alarm, click an option, continue; screenshot start, alarm, feedback; open `/wissen/`; assert `document.documentElement.scrollWidth <= innerWidth` and no console errors.
- [ ] **Step 3:** `npm test && npm run build && node scripts/smoke.mjs` → all pass; look at screenshots.
- [ ] **Step 4:** Zip source (without `node_modules`, `.next`, `out`) and `out/` separately for the user.
