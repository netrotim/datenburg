import { ClockAlert, Lightbulb } from "lucide-react";
import { TIMEOUT_PENALTY, type Outcome } from "@/lib/game";
import { Icon } from "./Icon";
import { SourceIcon } from "./SourceIcon";

function Delta({ label, value }: { label: string; value: number }) {
  if (value === 0) return null;
  return (
    <span
      className={`rounded px-2 py-1 font-mono text-sm font-bold ${
        value > 0 ? "bg-phosphor/15 text-phosphor" : "bg-alarm/15 text-alarm"
      }`}
    >
      {value > 0 ? "+" : ""}
      {value} {label}
    </span>
  );
}

// Fokus für „Enter“, aber ohne auf dem Handy am Text vorbeizuscrollen
const focusWithoutScroll = (button: HTMLButtonElement | null) => button?.focus({ preventScroll: true });

interface FeedbackPanelProps {
  outcome: Outcome;
  showSources: boolean;
  onContinue: () => void;
}

/** Steht neben der Karte statt darüber, damit man die Folgen der Entscheidung live sieht. */
export function FeedbackPanel({ outcome, showSources, onContinue }: FeedbackPanelProps) {
  const { event, option } = outcome;
  const { flow, trust } = option ?? TIMEOUT_PENALTY;
  return (
    <section
      className={`scanlines flex h-full flex-col rounded-lg border-2 bg-screen p-4 ${
        option ? "border-phosphor/60" : "border-alarm"
      }`}
      aria-live="polite"
    >
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-foreground/60">{event.title}</p>
      {option ? (
        <>
          <h2 className="mt-2 text-lg leading-snug font-bold text-white">
            {showSources && option.source && <SourceIcon id={option.source} className="mr-2 text-phosphor" />}
            {option.label}
          </h2>
          <p className="mt-2 text-[15px] leading-snug text-foreground/90">{option.feedback}</p>
        </>
      ) : (
        <>
          <h2 className="mt-2 font-mono text-xl font-bold text-alarm">
            <Icon as={ClockAlert} /> Zu spät!
          </h2>
          <p className="mt-2 text-[15px] leading-snug text-foreground/90">
            Niemand in der Zentrale hat reagiert – das Problem wurde größer.
          </p>
        </>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <Delta label="Verkehrsfluss" value={flow} />
        <Delta label="Vertrauen" value={trust} />
      </div>
      <div className="mt-4 rounded-lg border border-phosphor/30 bg-phosphor/5 p-3">
        <p className="font-mono text-xs uppercase tracking-widest text-phosphor">
          <Icon as={Lightbulb} /> Hintergrund
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-foreground/90">{event.info}</p>
      </div>
      <div className="mt-auto pt-4">
        <button
          ref={focusWithoutScroll}
          onClick={onContinue}
          className="w-full rounded-md bg-phosphor px-5 py-3 font-mono text-base font-bold uppercase tracking-wider text-black transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Weiter
        </button>
      </div>
    </section>
  );
}
