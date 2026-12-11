import {
  Backpack,
  CircleCheck,
  CircleX,
  Clock,
  House,
  Lock,
  Microscope,
  TrafficCone,
  TriangleAlert,
  Volleyball,
} from "lucide-react";
import Link from "next/link";
import { SHIFTS } from "@/data/shifts";
import { CityMap, type MapPoint } from "./CityMap";
import { Icon } from "./Icon";

const POINTS: MapPoint[] = [
  { spot: "wohngebiet", label: "07:12" },
  { spot: "schule", label: "07:41" },
  { spot: "innenstadt", label: "16:05" },
];

const POINT_TEXT = [
  "07:12 und 18:30 – Wohngebiet Nord, jeden Tag",
  "07:41 – Schulstraße, Montag bis Freitag bis ca. 13:15",
  "16:05 – Sporthalle Innenstadt, nur dienstags und donnerstags, 90 Minuten",
];

const CONCLUSIONS = [
  { icon: House, text: "Du wohnst im Wohngebiet Nord – dort beginnt und endet jeder Tag." },
  { icon: Backpack, text: "Du gehst zur Schule an der Schulstraße." },
  { icon: Volleyball, text: "Dienstags und donnerstags hast du Training in der Sporthalle." },
  { icon: Clock, text: "Du bist pünktlich: Du gehst fast immer um 07:12 Uhr los." },
];

function rating(flow: number, trust: number): string {
  if (flow >= 60 && trust >= 60) return "Ausgezeichnet! Du hast eine gute Balance zwischen Verkehr und Datenschutz gefunden.";
  if (flow - trust >= 25) return "Effizient – aber auf Kosten der Privatsphäre. Die Straßen sind frei, die Bürger misstrauisch.";
  if (trust - flow >= 25) return "Datenschutz-Profi – aber die Straßen waren ziemlich voll.";
  return "Solide Schicht: nicht perfekt, aber ausgewogen.";
}

interface FinaleProps {
  name: string;
  flow: number;
  trust: number;
  onRestart: () => void;
}

export function Finale({ name, flow, trust, onRestart }: FinaleProps) {
  const pros = SHIFTS[2].report.filter((l) => l.kind === "pro").map((l) => l.text);
  const cons = SHIFTS[2].report.filter((l) => l.kind === "con").map((l) => l.text);

  return (
    <main className="mx-auto w-full max-w-4xl p-4 sm:p-8">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-phosphor/70">Alle Schichten geschafft</p>
      <h1 className="glow mt-2 font-mono text-3xl font-bold text-phosphor sm:text-4xl">Danke für deine Arbeit, {name}!</h1>

      <section className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-foreground/15 bg-black/40 p-4 font-mono">
          <div className="text-xs uppercase text-foreground/60">
            <Icon as={TrafficCone} /> Verkehrsfluss
          </div>
          <div className="text-3xl font-bold text-phosphor">{Math.round(flow)}</div>
        </div>
        <div className="rounded-lg border border-foreground/15 bg-black/40 p-4 font-mono">
          <div className="text-xs uppercase text-foreground/60">
            <Icon as={Lock} /> Vertrauen
          </div>
          <div className="text-3xl font-bold text-phosphor">{Math.round(trust)}</div>
        </div>
        <p className="rounded-lg border border-foreground/15 bg-black/40 p-4 text-sm text-foreground/90 sm:col-span-1">
          {rating(flow, trust)}
        </p>
      </section>

      <section className="alarm-flash mt-10 rounded-xl border-2 border-alarm bg-[#14070a] p-5 sm:p-7">
        <p className="blink font-mono text-sm font-bold uppercase tracking-widest text-alarm">
          <Icon as={TriangleAlert} /> Eine Sache noch …
        </p>
        <h2 className="mt-2 text-2xl font-bold text-white">Was die Zentrale über dich weiß, {name}</h2>
        <p className="mt-2 text-foreground/90">
          Deinen Namen haben wir nie zusammen mit Daten gespeichert. Wir haben nur ein paar „anonyme“ Standortpunkte von
          einem Handy aus den letzten Wochen:
        </p>
        <div className="mt-4 grid items-start gap-4 md:grid-cols-[3fr_2fr]">
          <div className="scanlines overflow-hidden rounded-lg border border-warn/40 bg-screen p-2">
            <CityMap points={POINTS} />
          </div>
          <ol className="space-y-2 font-mono text-sm text-warn">
            {POINT_TEXT.map((t, i) => (
              <li key={i}>
                <span className="mr-2 inline-block h-5 w-5 rounded-full bg-warn text-center text-xs leading-5 font-bold text-black">
                  {i + 1}
                </span>
                {t}
              </li>
            ))}
          </ol>
        </div>
        <p className="mt-5 font-semibold text-white">Daraus lässt sich ablesen:</p>
        <ul className="mt-2 space-y-1 text-foreground/90">
          {CONCLUSIONS.map((c) => (
            <li key={c.text}>
              <Icon as={c.icon} className="mr-1 text-warn" /> {c.text}
            </li>
          ))}
        </ul>
        <div className="mt-5 rounded-lg border border-foreground/20 bg-black/40 p-4">
          <p className="font-mono text-xs uppercase tracking-widest text-warn">
            <Icon as={Microscope} /> Das ist keine Übertreibung
          </p>
          <p className="mt-2 leading-relaxed text-foreground/90">
            Forscher haben 2013 die Handy-Bewegungsdaten von 1,5 Millionen Menschen untersucht. Schon{" "}
            <strong className="text-white">4 Orts- und Zeitpunkte</strong> reichten, um{" "}
            <strong className="text-white">95 % der Personen eindeutig</strong> zu erkennen – obwohl keine Namen in den
            Daten standen.
          </p>
          <p className="mt-2 text-xs text-foreground/60">
            Quelle: de Montjoye u. a., „Unique in the Crowd: The privacy bounds of human mobility“, Scientific Reports
            3 (2013)
          </p>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-mono text-2xl font-bold text-phosphor">Big Data im Verkehr: Vor- und Nachteile</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-phosphor/40 bg-phosphor/5 p-4">
            <h3 className="font-mono font-bold text-phosphor">
              <Icon as={CircleCheck} /> Vorteile
            </h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-foreground/90">
              {pros.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg border border-alarm/40 bg-alarm/5 p-4">
            <h3 className="font-mono font-bold text-alarm">
              <Icon as={CircleX} /> Nachteile
            </h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-foreground/90">
              {cons.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-4 text-foreground/80">
          Fazit: Big Data macht Verkehr schneller, sauberer und sicherer – aber nur, wenn Datenschutz und IT-Sicherheit
          von Anfang an mitgedacht werden.
        </p>
      </section>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button
          onClick={onRestart}
          className="rounded-md bg-phosphor px-5 py-3 font-mono font-bold uppercase tracking-wider text-black hover:brightness-110"
        >
          Nochmal spielen
        </button>
        <Link
          href="/wissen/"
          className="rounded-md border border-phosphor px-5 py-3 text-center font-mono font-bold uppercase tracking-wider text-phosphor hover:bg-phosphor/10"
        >
          Zur Wissensseite
        </Link>
      </div>
    </main>
  );
}
