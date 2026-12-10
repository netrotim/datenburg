import { DATA_SOURCES, SHIFTS } from "@/data/shifts";
import { formatClock, type GameState } from "@/lib/game";
import { AlarmPanel } from "./AlarmPanel";
import { CityMap } from "./CityMap";
import { Meter } from "./Meter";

interface ControlRoomProps {
  state: GameState;
  muted: boolean;
  onToggleMute: () => void;
  onChoose: (index: number) => void;
}

export function ControlRoom({ state, muted, onToggleMute, onChoose }: ControlRoomProps) {
  const shift = SHIFTS[state.shift];
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-3 p-3 sm:p-4">
      {/* Kopfzeile: Uhr, Schicht, Anzeigen */}
      <header className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-lg border border-foreground/15 bg-black/40 px-4 py-3">
        <div className="font-mono">
          <div className="glow text-3xl font-bold tabular-nums text-phosphor">{formatClock(state.minute)}</div>
          <div className="text-xs uppercase tracking-wider text-foreground/60">
            Schicht {shift.number}/3 · bis 09:00
          </div>
        </div>
        <div className="flex min-w-64 flex-1 flex-wrap gap-4">
          <Meter icon="🚦" label="Verkehrsfluss" value={state.flow} />
          <Meter icon="🔒" label="Vertrauen" value={state.trust} />
        </div>
        <button
          onClick={onToggleMute}
          className="rounded border border-foreground/20 px-2 py-1 text-sm text-foreground/70 hover:text-foreground"
          aria-label={muted ? "Ton einschalten" : "Ton ausschalten"}
        >
          {muted ? "🔇" : "🔊"}
        </button>
      </header>

      {/* Monitore */}
      <div className="grid flex-1 gap-3 md:grid-cols-[3fr_2fr]">
        <section className="scanlines overflow-hidden rounded-lg border border-phosphor/30 bg-screen p-2">
          <div className="flex items-center justify-between px-1 pb-1 font-mono text-xs uppercase tracking-widest text-phosphor/70">
            <span>Monitor 1 · Stadtkarte</span>
            <span className={state.activeEvent ? "blink text-alarm" : ""}>
              {state.activeEvent ? "● Störung" : "● Live"}
            </span>
          </div>
          <CityMap flow={state.flow} alertSpot={state.activeEvent?.spot ?? null} />
        </section>
        <AlarmPanel event={state.activeEvent} countdown={state.countdown} question={shift.question} onChoose={onChoose} />
      </div>

      {/* Datenquellen */}
      <footer className="flex flex-wrap items-center gap-2 rounded-lg border border-foreground/15 bg-black/40 px-3 py-2 font-mono text-xs">
        <span className="mr-1 uppercase tracking-widest text-foreground/50">Datenquellen:</span>
        {DATA_SOURCES.map((source) => {
          const used = state.usedSources.includes(source.id);
          return (
            <span
              key={source.id}
              className={`rounded border px-2 py-1 transition ${
                used
                  ? "border-phosphor bg-phosphor/15 text-phosphor shadow-[0_0_8px_rgba(74,222,128,0.4)]"
                  : "border-foreground/15 text-foreground/40"
              }`}
            >
              {source.icon} {source.name}
            </span>
          );
        })}
      </footer>
    </div>
  );
}
