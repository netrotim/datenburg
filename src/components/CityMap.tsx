import type { SpotId } from "@/data/types";

/** Position der Orte auf der Karte (viewBox 400 × 260). */
export const SPOTS: Record<SpotId, { x: number; y: number; name: string }> = {
  kreuzung: { x: 120, y: 80, name: "Hauptkreuzung" },
  b12: { x: 362, y: 130, name: "B12" },
  bahnhof: { x: 290, y: 180, name: "Bahnhof" },
  wohngebiet: { x: 55, y: 220, name: "Wohngebiet Nord" },
  schule: { x: 205, y: 34, name: "Schulstraße" },
  innenstadt: { x: 205, y: 130, name: "Innenstadt" },
};

const ROADS = ["M0 80 H400", "M400 180 H0", "M120 0 V260", "M290 260 V0", "M362 0 V260"];

const BLOCKS = [
  { x: 10, y: 10, w: 95, h: 55 },
  { x: 135, y: 10, w: 140, h: 55 },
  { x: 305, y: 10, w: 42, h: 55 },
  { x: 10, y: 95, w: 95, h: 70 },
  { x: 135, y: 95, w: 140, h: 70 },
  { x: 305, y: 95, w: 42, h: 70 },
  { x: 10, y: 195, w: 95, h: 55 },
  { x: 135, y: 195, w: 140, h: 55 },
  { x: 305, y: 195, w: 42, h: 55 },
];

// Jedes Auto: welche Straße und mit welchem Versatz es startet.
const CARS = [
  { road: 0, offset: 0 },
  { road: 0, offset: 0.5 },
  { road: 1, offset: 0.2 },
  { road: 1, offset: 0.7 },
  { road: 2, offset: 0.1 },
  { road: 2, offset: 0.6 },
  { road: 3, offset: 0.3 },
  { road: 3, offset: 0.8 },
  { road: 4, offset: 0.4 },
  { road: 4, offset: 0.9 },
];

export interface MapPoint {
  spot: SpotId;
  label: string;
}

interface CityMapProps {
  flow: number;
  alertSpot?: SpotId | null;
  points?: MapPoint[];
  /** Autos anzeigen (im Finale ausgeschaltet) */
  showTraffic?: boolean;
}

export function CityMap({ flow, alertSpot = null, points = [], showTraffic = true }: CityMapProps) {
  // Je schlechter der Verkehrsfluss, desto langsamer und röter die Autos.
  const speed = flow >= 60 ? "fast" : flow >= 30 ? "slow" : "jam";
  const duration = { fast: 7, slow: 12, jam: 22 }[speed];
  const carColor = { fast: "#4ade80", slow: "#fbbf24", jam: "#f43f5e" }[speed];

  return (
    <svg viewBox="0 0 400 260" className="h-auto w-full" role="img" aria-label="Stadtkarte von Datenburg">
      <rect width="400" height="260" fill="#06120e" />
      {BLOCKS.map((b, i) => (
        <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx="3" fill="#0d2a20" stroke="#14532d" strokeWidth="0.6" />
      ))}
      {ROADS.map((d, i) => (
        <g key={i}>
          <path d={d} stroke="#1f2937" strokeWidth="14" fill="none" />
          <path d={d} stroke="#4b5563" strokeWidth="0.8" strokeDasharray="6 6" fill="none" />
        </g>
      ))}
      <text x="368" y="20" fill="#9ca3af" fontSize="9" fontFamily="monospace">B12</text>

      {Object.entries(SPOTS).map(([id, s]) =>
        id === "b12" ? null : (
          <text key={id} x={s.x} y={s.y + (id === "schule" ? -16 : 22)} fill="#6ee7b7" fillOpacity="0.55" fontSize="8" textAnchor="middle" fontFamily="monospace">
            {s.name}
          </text>
        ),
      )}

      {showTraffic &&
        CARS.map((car, i) => (
          <rect key={`${speed}-${i}`} x="-4" y="-2.5" width="8" height="5" rx="1.5" fill={carColor}>
            <animateMotion
              dur={`${duration}s`}
              begin={`-${car.offset * duration}s`}
              repeatCount="indefinite"
              rotate="auto"
              path={ROADS[car.road]}
            />
          </rect>
        ))}

      {alertSpot && (
        <g>
          <circle cx={SPOTS[alertSpot].x} cy={SPOTS[alertSpot].y} r="10" fill="none" stroke="#f43f5e" strokeWidth="2">
            <animate attributeName="r" values="6;22;6" dur="1.2s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="1;0.2;1" dur="1.2s" repeatCount="indefinite" />
          </circle>
          <circle cx={SPOTS[alertSpot].x} cy={SPOTS[alertSpot].y} r="4" fill="#f43f5e" />
        </g>
      )}

      {points.length > 1 && (
        <polyline
          points={points.map((p) => `${SPOTS[p.spot].x},${SPOTS[p.spot].y}`).join(" ")}
          fill="none"
          stroke="#fbbf24"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
      )}
      {points.map((p, i) => {
        const s = SPOTS[p.spot];
        return (
          <g key={i}>
            <circle cx={s.x} cy={s.y} r="6" fill="#fbbf24" />
            <text x={s.x} y={s.y + 2.5} fontSize="7" textAnchor="middle" fill="#000" fontWeight="bold">
              {i + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
