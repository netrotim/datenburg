import type { LucideIcon } from "lucide-react";

/** Datenquellen, die in der Leiste unten angezeigt werden. */
export type SourceId = "gps" | "schleife" | "kamera" | "ticket" | "fahrzeug" | "mobilfunk" | "wetter";

/** Orte auf der Stadtkarte, an denen ein Alarm blinken kann. */
export type SpotId = "kreuzung" | "b12" | "bahnhof" | "wohngebiet" | "schule" | "innenstadt";

export interface EventOption {
  label: string;
  /** Änderung der Anzeige „Verkehrsfluss“ */
  flow: number;
  /** Änderung der Anzeige „Vertrauen“ */
  trust: number;
  /** Text, der nach der Entscheidung angezeigt wird */
  feedback: string;
  /** Welche Datenquelle diese Entscheidung nutzt (leuchtet unten auf) */
  source?: SourceId;
}

export interface GameEvent {
  id: string;
  spot: SpotId;
  title: string;
  text: string;
  options: EventOption[];
  /** Hintergrundwissen, das nach der Entscheidung erklärt wird */
  info: string;
}

/** Ein für die laufende Schicht gezogenes Ereignis mit Alarmzeit. */
export interface ScheduledEvent extends GameEvent {
  /** Spielminute (0 = 06:00, 180 = 09:00), ab der der Alarm kommt */
  at: number;
}

/** Zeile im Schichtbericht, optional mit dem Icon einer Datenquelle oder als Vor-/Nachteil. */
export interface ReportLine {
  text: string;
  source?: SourceId;
  kind?: "pro" | "con";
}

export interface Shift {
  number: 1 | 2 | 3;
  question: string;
  /** Die Antworten sind Datenquellen und bekommen deren Icon */
  asksForSource?: boolean;
  /** Funkspruch der Schichtleiterin vor der Schicht */
  briefing: string[];
  /** Pool, aus dem pro Durchgang zufällig gezogen wird */
  events: GameEvent[];
  /** Schichtbericht = Antwort auf die Frage */
  report: ReportLine[];
}

export interface DataSource {
  id: SourceId;
  icon: LucideIcon;
  name: string;
}
