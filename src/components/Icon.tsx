import type { LucideIcon } from "lucide-react";

/** Lucide-Icon im Textfluss: so groß wie die Schrift daneben, für Screenreader unsichtbar. */
export function Icon({ as: Component, className = "" }: { as: LucideIcon; className?: string }) {
  return <Component aria-hidden className={`inline-block size-[1.2em] shrink-0 align-[-0.22em] ${className}`} />;
}
