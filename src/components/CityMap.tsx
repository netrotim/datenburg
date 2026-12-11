import { memo } from "react";
import type { SpotId } from "@/data/types";
import { BLOCKS, CITY, PARKS, POND, RAIL_PATH, RIVER_PATH, RIVER_WIDTH, ROADS, WORLD, riverX, roadPath } from "@/lib/cityLayout";

interface Spot {
  x: number;
  y: number;
  name: string;
  /** Position der Beschriftung, fehlt bei der B12 (dort steht ein Straßenschild) */
  label?: { x: number; y: number; anchor?: "start" };
}

/** Immer sichtbarer Bereich der Karte */
export const MAP_WIDTH = 400;
export const MAP_HEIGHT = 260;

/** Position der Orte auf der Karte */
export const SPOTS: Record<SpotId, Spot> = {
  kreuzung: { x: 120, y: 80, name: "Hauptkreuzung", label: { x: 133, y: 99, anchor: "start" } },
  b12: { x: 362, y: 130, name: "B12" },
  bahnhof: { x: 325, y: 204, name: "Bahnhof", label: { x: 325, y: 244 } },
  wohngebiet: { x: 88, y: 222, name: "Wohngebiet Nord", label: { x: 41, y: 225 } },
  schule: { x: 205, y: 34, name: "Schulstraße", label: { x: 197, y: 57 } },
  innenstadt: { x: 205, y: 130, name: "Innenstadt", label: { x: 205, y: 152 } },
};

const ROAD_COLOR = { highway: "#334155", main: "#263244", side: "#1b2634" };
const BIG_ROADS = ROADS.filter((r) => r.kind !== "side");
const BRIDGES = ROADS.filter((r) => r.dir === "h");

/** Alles, was sich nie ändert. memo, weil die Karte im Spiel jede Sekunde neu gezeichnet wird. */
export const CityBase = memo(function CityBase() {
  return (
    <g>
      <rect
        x={WORLD.left}
        y={WORLD.top}
        width={WORLD.right - WORLD.left}
        height={WORLD.bottom - WORLD.top}
        fill="#06120e"
      />
      {BLOCKS.map((b, i) => (
        <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx="2" fill="#0a2019" stroke="#14532d" strokeWidth="0.5" />
      ))}
      {PARKS.map((p, i) => (
        <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} rx="5" fill="#0f3d22" />
      ))}
      {/* Wege und Teich im Stadtpark */}
      <path d="M22 110Q60 118 70 167M108 120Q80 125 62 136" stroke="#2f5f3c" strokeWidth="1.5" fill="none" />
      <ellipse cx={POND.x} cy={POND.y} rx={POND.rx} ry={POND.ry} fill="#0e3a52" stroke="#1d5f80" strokeWidth="0.6" />

      <path d={RIVER_PATH} stroke="#1d5f80" strokeWidth={RIVER_WIDTH + 1.5} fill="none" />
      <path d={RIVER_PATH} stroke="#0e3a52" strokeWidth={RIVER_WIDTH} fill="none" />
      <path d={RIVER_PATH} stroke="#2b7ba3" strokeOpacity="0.5" strokeWidth="0.7" strokeDasharray="9 14" fill="none" />

      {CITY.houses.map((d, i) => (
        <path key={i} d={d} fill={["#14382c", "#1a4536", "#215243"][i]} stroke="#2c6b55" strokeWidth="0.3" />
      ))}
      <path d={CITY.windows} fill="#fde68a" fillOpacity="0.7" />
      <path d={CITY.trees} fill="#1f7a3d" fillOpacity="0.8" />

      {/* Straßen: erst kleine, dann große, damit Kreuzungen sauber aussehen */}
      {(["side", "main", "highway"] as const).map((kind) =>
        ROADS.filter((r) => r.kind === kind).map((r) => (
          <path key={r.dir + r.at} d={roadPath(r)} stroke={ROAD_COLOR[kind]} strokeWidth={r.width} />
        )),
      )}
      {BIG_ROADS.map((r) =>
        r.kind === "highway" ? (
          <g key={r.dir + r.at} strokeWidth="0.6">
            <path d={roadPath(r)} stroke="#94a3b8" strokeWidth="1.2" />
            {[-5, 5].map((o) => (
              <path key={o} d={roadPath(r, o)} stroke="#64748b" strokeDasharray="4 6" />
            ))}
          </g>
        ) : (
          <path key={r.dir + r.at} d={roadPath(r)} stroke="#64748b" strokeWidth="0.7" strokeDasharray="5 5" />
        ),
      )}

      {/* Brückengeländer */}
      {BRIDGES.map((r) =>
        [-1, 1].map((side) => (
          <path
            key={`${r.at}${side}`}
            d={`M${riverX(r.at) - RIVER_WIDTH / 2 - 3} ${r.at + (side * r.width) / 2}h${RIVER_WIDTH + 6}`}
            stroke="#94a3b8"
            strokeWidth="1.2"
          />
        )),
      )}

      {/* Bahnstrecke */}
      <path d={RAIL_PATH} stroke="#0b1512" strokeWidth="7" fill="none" />
      <path d={RAIL_PATH} stroke="#7c6f5a" strokeWidth="5" strokeDasharray="1 2.5" fill="none" />
      <path d={RAIL_PATH} stroke="#a8b3bd" strokeWidth="2.8" fill="none" />
      <path d={RAIL_PATH} stroke="#0b1512" strokeWidth="1.8" fill="none" />

      <Landmarks />
    </g>
  );
});

function Landmarks() {
  return (
    <g fill="#2d6f5a" stroke="#6ee7b7" strokeWidth="0.7">
      {/* Schule mit Sportplatz */}
      <path d="M190 24h30v9h-9v11h-12v-11h-9z" />
      <rect x="142" y="20" width="36" height="24" rx="1" fill="#14532d" />
      <path d="M160 20v24M142 28h5v8h-5M178 28h-5v8h5" fill="none" strokeWidth="0.5" />
      <circle cx="160" cy="32" r="4" fill="none" strokeWidth="0.5" />

      {/* Rathaus mit Platz */}
      <rect x="184" y="118" width="42" height="24" rx="2" fill="#17342c" strokeWidth="0.4" />
      <path d="M194 123h22v14h-22zM201 123v-4h8v4" />

      {/* Krankenhaus */}
      <rect x="307" y="97" width="36" height="22" rx="1.5" />
      <path d="M322.5 101h5v4.5h4.5v5h-4.5v4.5h-5v-4.5h-4.5v-5h4.5z" fill="#f8fafc" stroke="none" />

      {/* Bahnhof mit Bahnsteigen */}
      <path d="M304 198h42v12h-42zM318 198v-4h14v4" />
      <path d="M304 215.5h42v2.5h-42zM304 226h42v2.5h-42z" fill="#64748b" stroke="none" />

      {/* Arena */}
      <ellipse cx="387" cy="46" rx="11" ry="17" />
      <ellipse cx="387" cy="46" rx="6" ry="11" fill="#166534" strokeWidth="0.5" />

      {/* Parkhaus */}
      <rect x="143" y="106" width="15" height="14" rx="2" fill="#1d4ed8" stroke="#bfdbfe" />
      <text x="150.5" y="116.5" fontSize="10" fontWeight="bold" textAnchor="middle" fill="#fff" stroke="none">
        P
      </text>
    </g>
  );
}

/** Färbt die großen Straßen nach Verkehrslage, wie in einer Navi-App. */
export function TrafficTint({ flow }: { flow: number }) {
  const color = flow >= 60 ? "#4ade80" : flow >= 30 ? "#fbbf24" : "#f43f5e";
  return BIG_ROADS.map((r) => (
    <path key={r.dir + r.at} d={roadPath(r)} stroke={color} strokeOpacity="0.14" strokeWidth={r.width} />
  ));
}

/** Straßenschild, gehört über die Autos */
export function RoadSign() {
  return (
    <g transform="translate(362 14)">
      <rect x="-10" y="-6" width="20" height="12" rx="2" fill="#facc15" stroke="#000" strokeWidth="0.8" />
      <text y="3" fill="#000" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
        B12
      </text>
    </g>
  );
}

export function SpotLabels({ highlight = null }: { highlight?: SpotId | null }) {
  return (
    <g>
      {Object.entries(SPOTS).map(([id, { name, label }]) =>
        label ? (
          <text
            key={id}
            x={label.x}
            y={label.y}
            fill={id === highlight ? "#fda4af" : "#a7f3d0"}
            stroke="#06120e"
            strokeWidth="2.5"
            strokeLinejoin="round"
            paintOrder="stroke"
            fontSize="8"
            fontWeight="bold"
            textAnchor={label.anchor ?? "middle"}
            fontFamily="monospace"
          >
            {name}
          </text>
        ) : null,
      )}
    </g>
  );
}

/** Pulsierender Ring um den Ort des Alarms */
export function AlertMarker({ spot }: { spot: SpotId }) {
  const { x, y } = SPOTS[spot];
  return (
    <circle cx={x} cy={y} r="14" fill="none" stroke="#f43f5e" strokeWidth="2">
      <animate attributeName="r" values="12;28;12" dur="1.4s" repeatCount="indefinite" />
      <animate attributeName="opacity" values="1;0.15;1" dur="1.4s" repeatCount="indefinite" />
    </circle>
  );
}

export interface MapPoint {
  spot: SpotId;
  label: string;
}

/** Stehende Karte mit eingezeichneten Punkten (Finale). Die Karte im Spiel ist LiveMap. */
export function CityMap({ points }: { points: MapPoint[] }) {
  return (
    <svg
      viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
      className="h-auto w-full"
      role="img"
      aria-label="Stadtkarte von Datenburg"
    >
      <CityBase />
      <SpotLabels />
      <RoadSign />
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
