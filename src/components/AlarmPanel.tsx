import { Circle, Timer, TriangleAlert } from "lucide-react";
import type { GameEvent } from "@/data/types";
import { ALARM_SECONDS, type Outcome } from "@/lib/game";
import { Icon } from "./Icon";
import { SourceIcon } from "./SourceIcon";

interface AlarmPanelProps {
  event: GameEvent | null;
  countdown: number;
  question: string;
  /** Letzte Entscheidung, deren Folgen gerade auf der Karte laufen */
  lastOutcome: Outcome | null;
  /** Icon der Datenquelle vor jeder Antwort zeigen */
  showSources: boolean;
  onChoose: (index: number) => void;
}

export function AlarmPanel({ event, countdown, question, lastOutcome, showSources, onChoose }: AlarmPanelProps) {
  if (!event) {
    return (
      <section className="scanlines flex h-full flex-col justify-center rounded-lg border border-phosphor/30 bg-screen p-5 font-mono">
        <p className="text-xs uppercase tracking-widest text-phosphor/60">Status</p>
        <p className="glow mt-2 text-lg text-phosphor">
          Systeme überwachen<span className="blink">_</span>
        </p>
        <p className="mt-4 text-sm text-foreground/60">Frage dieser Schicht:</p>
        <p className="text-sm text-foreground/90">{question}</p>
        {lastOutcome && (
          <div className="mt-6 border-l-2 border-phosphor/50 pl-3">
            <p className="text-xs uppercase tracking-widest text-phosphor/60">
              <Icon as={Circle} className="blink scale-60 fill-current" /> Live auf der Karte
            </p>
            <p className="mt-1 text-sm font-bold text-white">{lastOutcome.event.title}</p>
            <p className="text-sm text-foreground/80">{lastOutcome.option?.label ?? "Niemand hat reagiert"}</p>
          </div>
        )}
      </section>
    );
  }

  const urgent = countdown <= 5;
  return (
    <section
      className="alarm-flash scanlines flex h-full flex-col rounded-lg border-2 border-alarm bg-[#1a0a0e] p-4 font-mono"
      role="alertdialog"
      aria-labelledby="alarm-title"
    >
      <div className="flex items-center justify-between">
        <span className="blink text-sm font-bold uppercase tracking-widest text-alarm">
          <Icon as={TriangleAlert} /> Alarm
        </span>
        <span className={`text-2xl font-bold tabular-nums ${urgent ? "text-alarm blink" : "text-warn"}`}>
          <Icon as={Timer} /> {countdown}s
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded bg-black/60">
        <div
          className={`h-full ${urgent ? "bg-alarm" : "bg-warn"} transition-all duration-1000 ease-linear`}
          style={{ width: `${(countdown / ALARM_SECONDS) * 100}%` }}
        />
      </div>
      <h2 id="alarm-title" className="mt-3 text-xl font-bold text-white">
        {event.title}
      </h2>
      <p className="mt-2 font-sans text-[15px] leading-snug text-foreground/90">{event.text}</p>
      <div className="mt-auto flex flex-col gap-2 pt-4">
        {event.options.map((option, i) => (
          <button
            key={i}
            onClick={() => onChoose(i)}
            className="rounded-md border border-phosphor/50 bg-black/40 px-3 py-2.5 text-left font-sans text-[15px] text-foreground transition hover:border-phosphor hover:bg-phosphor/15 focus-visible:outline-2 focus-visible:outline-phosphor"
          >
            <span className="mr-2 font-mono text-phosphor">[{i + 1}]</span>
            {showSources && option.source && <SourceIcon id={option.source} className="mr-2 text-phosphor" />}
            {option.label}
          </button>
        ))}
      </div>
    </section>
  );
}
