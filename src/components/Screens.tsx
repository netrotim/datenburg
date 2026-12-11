"use client";

import {
  BookOpen,
  Car,
  CircleCheck,
  CircleX,
  ClipboardList,
  Clock,
  Lock,
  Megaphone,
  Radio,
  Timer,
  TrafficCone,
} from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { SHIFTS } from "@/data/shifts";
import { Icon } from "./Icon";
import { SourceIcon } from "./SourceIcon";

/** Halbtransparente Ebene mit Karte über der Zentrale. */
export function Overlay({ children, tone = "normal" }: { children: ReactNode; tone?: "normal" | "alarm" }) {
  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/75 p-3 backdrop-blur-[2px]">
      <div
        className={`scanlines max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-xl border-2 bg-[#07110e] p-5 shadow-2xl sm:p-7 ${
          tone === "alarm" ? "border-alarm" : "border-phosphor/60"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

function PrimaryButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      autoFocus
      className="mt-6 w-full rounded-md bg-phosphor px-5 py-3 font-mono text-base font-bold uppercase tracking-wider text-black transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-auto"
    >
      {children}
    </button>
  );
}

export function StartScreen({ onStart }: { onStart: (name: string) => void }) {
  const [name, setName] = useState("");
  return (
    <Overlay>
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-phosphor/70">Verkehrszentrale · Datenburg</p>
      <h1 className="glow mt-2 font-mono text-3xl font-bold text-phosphor sm:text-4xl">Schicht in der Zentrale</h1>
      <p className="mt-4 text-foreground/90">
        Du übernimmst die Morgenschicht in der Verkehrszentrale von Datenburg. Alarme kommen, die Uhr läuft – und du
        entscheidest, wie die Stadt ihre Daten nutzt.
      </p>
      <ul className="mt-4 space-y-1 text-sm text-foreground/75">
        <li><Icon as={Clock} /> 3 Schichten von 06:00 bis 09:00 Uhr</li>
        <li><Icon as={TrafficCone} /> Halte den Verkehr am Laufen</li>
        <li><Icon as={Lock} /> Verliere nicht das Vertrauen der Bürger</li>
        <li><Icon as={Timer} /> 20 Sekunden pro Alarm</li>
      </ul>
      <form
        className="mt-6"
        onSubmit={(e) => {
          e.preventDefault();
          onStart(name);
        }}
      >
        <label htmlFor="name" className="block font-mono text-xs uppercase tracking-widest text-foreground/60">
          Dein Vorname
        </label>
        <input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={20}
          autoComplete="off"
          placeholder="z. B. Lena"
          className="mt-1 w-full rounded-md border border-phosphor/40 bg-black/50 px-3 py-2 font-mono text-lg text-phosphor outline-none focus:border-phosphor"
        />
        <button
          type="submit"
          className="mt-4 w-full rounded-md bg-phosphor px-5 py-3 font-mono text-base font-bold uppercase tracking-wider text-black transition hover:brightness-110"
        >
          Schicht beginnen
        </button>
      </form>
      <p className="mt-4 text-center text-sm">
        <Link href="/wissen/" className="text-phosphor underline underline-offset-4 hover:brightness-125">
          <Icon as={BookOpen} /> Erst nachlesen? Zur Wissensseite
        </Link>
      </p>
    </Overlay>
  );
}

export function BriefingScreen({ shift, onBegin }: { shift: number; onBegin: () => void }) {
  const s = SHIFTS[shift];
  return (
    <Overlay>
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-warn">
        <Icon as={Radio} /> Funkspruch · Schichtleiterin Kim
      </p>
      <h2 className="mt-2 font-mono text-2xl font-bold text-phosphor">Schicht {s.number} von 3</h2>
      <p className="mt-1 text-lg font-semibold text-white">{s.question}</p>
      <div className="mt-4 space-y-3 border-l-2 border-warn/60 pl-4">
        {s.briefing.map((line, i) => (
          <p key={i} className="text-foreground/90">
            {line}
          </p>
        ))}
      </div>
      <PrimaryButton onClick={onBegin}>Los geht&apos;s</PrimaryButton>
    </Overlay>
  );
}

export function ReportScreen({ shift, onNext }: { shift: number; onNext: () => void }) {
  const s = SHIFTS[shift];
  const isLast = shift === SHIFTS.length - 1;
  return (
    <Overlay>
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-phosphor/70">
        09:00 · Schicht {s.number} geschafft
      </p>
      <h2 className="mt-2 font-mono text-2xl font-bold text-phosphor">
        <Icon as={ClipboardList} /> Schichtbericht
      </h2>
      <p className="mt-1 text-lg font-semibold text-white">{s.question}</p>
      <ul className="mt-4 space-y-2">
        {s.report.map((line, i) => (
          <li key={i} className="flex gap-2 rounded-md bg-black/30 px-3 py-2 text-foreground/90">
            {line.kind === "pro" && <Icon as={CircleCheck} className="mt-0.5 text-phosphor" />}
            {line.kind === "con" && <Icon as={CircleX} className="mt-0.5 text-alarm" />}
            {line.source && <SourceIcon id={line.source} className="mt-0.5 text-phosphor" />}
            <span>{line.text}</span>
          </li>
        ))}
      </ul>
      <PrimaryButton onClick={onNext}>{isLast ? "Zur Auswertung" : "Nächste Schicht"}</PrimaryButton>
    </Overlay>
  );
}

export function GameOverScreen({ reason, onRestart }: { reason: "flow" | "trust"; onRestart: () => void }) {
  return (
    <Overlay tone="alarm">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-alarm">Schicht abgebrochen</p>
      {reason === "flow" ? (
        <>
          <h2 className="mt-2 font-mono text-3xl font-bold text-alarm">
            <Icon as={Car} />
            <Icon as={Car} />
            <Icon as={Car} /> Dauerstau
          </h2>
          <p className="mt-3 text-foreground/90">
            Ganz Datenburg steht still. Busse kommen nicht durch, Rettungswagen stecken fest.
          </p>
          <p className="mt-2 text-foreground/75">
            Merke: Ohne Daten und schnelle Entscheidungen lässt sich moderner Verkehr kaum noch steuern.
          </p>
        </>
      ) : (
        <>
          <h2 className="mt-2 font-mono text-3xl font-bold text-alarm">
            <Icon as={Megaphone} /> Proteste vor der Zentrale
          </h2>
          <p className="mt-3 text-foreground/90">
            Die Menschen in Datenburg fühlen sich überwacht. Der Bürgermeister zieht dich von der Schicht ab.
          </p>
          <p className="mt-2 text-foreground/75">
            Merke: Big Data funktioniert nur, wenn die Menschen dem System vertrauen – Datenschutz gehört dazu.
          </p>
        </>
      )}
      <PrimaryButton onClick={onRestart}>Schicht neu starten</PrimaryButton>
    </Overlay>
  );
}
