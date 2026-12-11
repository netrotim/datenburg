import type { LucideIcon } from "lucide-react";
import { Icon } from "./Icon";

interface MeterProps {
  icon: LucideIcon;
  label: string;
  value: number;
}

export function Meter({ icon, label, value }: MeterProps) {
  const rounded = Math.round(value);
  const color = rounded >= 60 ? "bg-phosphor" : rounded >= 30 ? "bg-warn" : "bg-alarm";
  return (
    <div className="min-w-36 flex-1">
      <div className="flex justify-between text-xs uppercase tracking-wider text-foreground/70">
        <span>
          <Icon as={icon} /> {label}
        </span>
        <span className={rounded < 30 ? "text-alarm blink" : ""}>{rounded}</span>
      </div>
      <div
        className="mt-1 h-3 overflow-hidden rounded-sm border border-foreground/20 bg-black/50"
        role="meter"
        aria-label={label}
        aria-valuenow={rounded}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className={`h-full ${color} transition-all duration-500`} style={{ width: `${rounded}%` }} />
      </div>
    </div>
  );
}
