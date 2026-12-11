import { Circle, Lock, TrafficCone, Volume2, VolumeX } from "lucide-react";
import { DATA_SOURCES, SHIFTS } from "@/data/shifts";
import { currentScene } from "@/data/scenes";
import { formatClock, type GameState } from "@/lib/game";
import { AlarmPanel } from "./AlarmPanel";
import { FeedbackPanel } from "./FeedbackPanel";
import { Icon } from "./Icon";
import { LiveMap } from "./LiveMap";
import { Meter } from "./Meter";

interface ControlRoomProps {
  state: GameState;
  muted: boolean;
  onToggleMute: () => void;
  onChoose: (index: number) => void;
  onContinue: () => void;
}

export function ControlRoom({ state, muted, onToggleMute, onChoose, onContinue }: ControlRoomProps) {
  const shift = SHIFTS[state.shift];
  const showSources = shift.asksForSource ?? false;
  const { outcome } = state;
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
          <Meter icon={TrafficCone} label="Verkehrsfluss" value={state.flow} />
          <Meter icon={Lock} label="Vertrauen" value={state.trust} />
        </div>
        <button
          onClick={onToggleMute}
          className="rounded border border-foreground/20 px-2 py-1 text-sm text-foreground/70 hover:text-foreground"
          aria-label={muted ? "Ton einschalten" : "Ton ausschalten"}
        >
          <Icon as={muted ? VolumeX : Volume2} />
        </button>
      </header>

      {/* Monitore */}
      <div className="grid flex-1 gap-3 md:grid-cols-[3fr_2fr]">
        <section className="scanlines flex flex-col overflow-hidden rounded-lg border border-phosphor/30 bg-screen">
          <div className="flex items-center justify-between px-3 py-2 font-mono text-xs uppercase tracking-widest text-phosphor/70">
            <span>Monitor 1 · Stadtkarte</span>
            <span className={state.activeEvent ? "blink text-alarm" : ""}>
              <Icon as={Circle} className="scale-60 fill-current" /> {state.activeEvent ? "Störung" : "Live"}
            </span>
          </div>
          {/* absolute: Die Karte füllt den Kasten, ohne selbst seine Höhe zu bestimmen */}
          <div className="relative aspect-[400/260] flex-1 md:aspect-auto md:min-h-80">
            <LiveMap
              flow={state.flow}
              alertSpot={state.activeEvent?.spot ?? null}
              scene={currentScene(state.activeEvent, outcome)}
            />
          </div>
        </section>
        {state.phase === "feedback" && outcome ? (
          <FeedbackPanel outcome={outcome} showSources={showSources} onContinue={onContinue} />
        ) : (
          <AlarmPanel
            event={state.activeEvent}
            countdown={state.countdown}
            question={shift.question}
            lastOutcome={outcome}
            showSources={showSources}
            onChoose={onChoose}
          />
        )}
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
              <Icon as={source.icon} /> {source.name}
            </span>
          );
        })}
      </footer>
    </div>
  );
}
