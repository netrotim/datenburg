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
  /** Spielminute (0 = 06:00, 180 = 09:00), ab der der Alarm kommt */
  at: number;
  spot: SpotId;
  title: string;
  text: string;
  options: EventOption[];
  /** Hintergrundwissen, das nach der Entscheidung erklärt wird */
  info: string;
}

export interface Shift {
  number: 1 | 2 | 3;
  question: string;
  /** Funkspruch der Schichtleiterin vor der Schicht */
  briefing: string[];
  events: GameEvent[];
  /** Schichtbericht = Antwort auf die Frage */
  report: string[];
}

export interface DataSource {
  id: SourceId;
  icon: string;
  name: string;
}
