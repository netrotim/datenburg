import type { GameEvent } from "@/data/types";
import { ALARM_SECONDS } from "@/lib/game";

interface AlarmPanelProps {
  event: GameEvent | null;
  countdown: number;
  question: string;
  onChoose: (index: number) => void;
}

export function AlarmPanel({ event, countdown, question, onChoose }: AlarmPanelProps) {
  if (!event) {
    return (
      <section className="scanlines flex h-full flex-col justify-center rounded-lg border border-phosphor/30 bg-screen p-5 font-mono">
        <p className="text-xs uppercase tracking-widest text-phosphor/60">Status</p>
        <p className="glow mt-2 text-lg text-phosphor">
          Systeme überwachen<span className="blink">_</span>
        </p>
        <p className="mt-4 text-sm text-foreground/60">Frage dieser Schicht:</p>
        <p className="text-sm text-foreground/90">{question}</p>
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
        <span className="blink text-sm font-bold uppercase tracking-widest text-alarm">⚠ Alarm</span>
        <span className={`text-2xl font-bold tabular-nums ${urgent ? "text-alarm blink" : "text-warn"}`}>
          ⏱ {countdown}s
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
            {option.label}
          </button>
        ))}
      </div>
    </section>
  );
}
