import { DATA_SOURCES } from "@/data/shifts";
import type { SourceId } from "@/data/types";
import { Icon } from "./Icon";

export function SourceIcon({ id, className }: { id: SourceId; className?: string }) {
  const source = DATA_SOURCES.find((s) => s.id === id);
  return source ? <Icon as={source.icon} className={className} /> : null;
}
