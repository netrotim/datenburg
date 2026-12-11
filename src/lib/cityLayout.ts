import type { RoadId } from "@/data/sceneTypes";
import { createRandom } from "./draw";

/*
 * Geometrie der Stadtkarte. Wichtig sind nur die Orte im Bereich 0–400 × 0–260,
 * die Stadt geht aber darüber hinaus weiter, damit die Karte jedes Seitenverhältnis
 * füllt. Alles wird einmal beim Laden berechnet, mit festem Startwert: Die Stadt
 * sieht immer gleich aus, auch beim Vorrendern auf dem Server.
 */

export const WORLD = { left: -220, right: 620, top: -470, bottom: 730 };

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Road {
  dir: "h" | "v";
  /** y-Wert (waagerecht) bzw. x-Wert (senkrecht) der Straßenmitte */
  at: number;
  width: number;
  kind: "highway" | "main" | "side";
  /** Nur Straßen mit id haben Verkehr */
  id?: RoadId;
  /** Anfang und Ende, falls die Straße nicht durch die ganze Stadt geht */
  from?: number;
  to?: number;
}

const road = (dir: Road["dir"], at: number, kind: Road["kind"] = "side", id?: RoadId): Road => ({
  dir,
  at,
  kind,
  id,
  width: { highway: 20, main: 14, side: 8 }[kind],
});

export const ROADS: Road[] = [
  ...[-420, -320, -220, -120].map((y) => road("h", y)),
  road("h", -20, "side", "rand-nord"),
  road("h", 80, "main", "nord"),
  road("h", 180, "main", "sued"),
  road("h", 270, "side", "rand-sued"),
  ...[370, 470, 570, 670].map((y) => road("h", y)),
  ...[-130, -40].map((x) => road("v", x)),
  road("v", 120, "main", "west"),
  road("v", 290, "main", "ost"),
  road("v", 362, "highway", "b12"),
  ...[440, 530].map((x) => road("v", x)),
  { ...road("h", 8, "side", "schul"), from: 120, to: 290 },
  { ...road("v", 88, "side", "wohn"), from: 180, to: 270 },
];

/** Gerader Pfad entlang einer Straße, um `offset` zur Seite verschoben. */
export function roadPath({ dir, at, from, to }: Road, offset = 0): string {
  return dir === "h"
    ? `M${from ?? WORLD.left} ${at + offset}H${to ?? WORLD.right}`
    : `M${at + offset} ${from ?? WORLD.top}V${to ?? WORLD.bottom}`;
}

// Eine Nachkommastelle reicht und ist in jedem Browser gleich.
const round = (n: number) => Math.round(n * 10) / 10;

type Point = [number, number];
const toPath = (points: Point[]) => "M" + points.map(([x, y]) => `${round(x)} ${round(y)}`).join("L");

// ───────────── Fluss und Bahnstrecke ─────────────
export const RIVER_WIDTH = 16;
export const riverX = (y: number) => round(250 + 9 * Math.sin(y / 40));

const RIVER: Point[] = [];
for (let y = WORLD.top; y <= WORLD.bottom; y += 10) RIVER.push([riverX(y), y]);

const RAIL: Point[] = [];
for (let x = WORLD.right; x > 200; x -= 10) RAIL.push([x, 222]);
for (let t = 0; t <= 1; t += 0.125) {
  // Kurve nach Süden
  RAIL.push([200 * (1 - t) ** 2 + 320 * t * (1 - t) + 160 * t ** 2, 222 * (1 - t) ** 2 + 444 * t * (1 - t) + 270 * t ** 2]);
}
for (let y = 280; y <= WORLD.bottom; y += 10) RAIL.push([160, y]);

export const RIVER_PATH = toPath(RIVER);
export const RAIL_PATH = toPath(RAIL);

// ───────────── Häuserblöcke ─────────────
function gaps(dir: Road["dir"], start: number, end: number): [number, number][] {
  const result: [number, number][] = [];
  let from = start;
  for (const r of ROADS.filter((r) => r.dir === dir && r.from === undefined)) {
    result.push([from, r.at - r.width / 2 - 2]);
    from = r.at + r.width / 2 + 2;
  }
  return [...result, [from, end]];
}

export const BLOCKS: Rect[] = gaps("v", WORLD.left, WORLD.right).flatMap(([x0, x1]) =>
  gaps("h", WORLD.top, WORLD.bottom).map(([y0, y1]) => ({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 })),
);

export const PARKS: Rect[] = [
  { x: 22, y: 93, w: 86, h: 74 },
  { x: -120, y: -10, w: 70, h: 80 },
  { x: 136, y: 282, w: 14, h: 76 },
  { x: 452, y: 92, w: 66, h: 76 },
];

/** Teich im Stadtpark (Ellipse) */
export const POND = { x: 86, y: 146, rx: 13, ry: 8 };

/** Hier stehen Wahrzeichen und Beschriftungen, deshalb keine normalen Häuser. */
const RESERVED: Rect[] = [
  ...PARKS,
  { x: 136, y: 12, w: 94, h: 50 }, // Schule
  { x: 131, y: 90, w: 67, h: 12 }, // Hauptkreuzung
  { x: 141, y: 104, w: 19, h: 18 }, // Parkhaus
  { x: 182, y: 116, w: 46, h: 39 }, // Rathaus
  { x: 302, y: 92, w: 46, h: 34 }, // Krankenhaus
  { x: 299, y: 190, w: 52, h: 62 }, // Bahnhof
  { x: 374, y: 26, w: 26, h: 40 }, // Arena
  { x: 2, y: 215, w: 78, h: 13 }, // Wohngebiet
  { x: 82, y: 180, w: 12, h: 90 }, // Wohnstraße
  { x: 120, y: 2, w: 170, h: 12 }, // Schulstraße
];

const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

const touchesLine = (r: Rect, line: Point[], distance: number) =>
  line.some(([x, y]) => x > r.x - distance && x < r.x + r.w + distance && y > r.y - distance && y < r.y + r.h + distance);

const rectPath = ({ x, y, w, h }: Rect) => `M${round(x)} ${round(y)}h${round(w)}v${round(h)}h${round(-w)}z`;
const circlePath = (x: number, y: number, r: number) =>
  `M${round(x - r)} ${round(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;

/** Größe der Grundstücke und Anteil der bebauten Fläche je nach Stadtteil. */
function district(block: Rect) {
  const x = block.x + block.w / 2;
  const y = block.y + block.h / 2;
  if (x > 362) return { lotW: 28, lotH: 21, built: 0.8 }; // Gewerbegebiet
  if (x < 120) return { lotW: 14, lotH: 12, built: 0.7 }; // Wohngebiet
  if (y > 80 && y < 180) return { lotW: 15, lotH: 13, built: 0.97 }; // Innenstadt
  return { lotW: 18, lotH: 15, built: 0.85 };
}

function buildCity() {
  const random = createRandom(12);
  const houses = ["", "", ""];
  let windows = "";
  let trees = "";

  for (const block of BLOCKS) {
    const { lotW, lotH, built } = district(block);
    const cols = Math.max(1, Math.floor((block.w - 4) / lotW));
    const rows = Math.max(1, Math.floor((block.h - 4) / lotH));
    const stepX = (block.w - 4) / cols;
    const stepY = (block.h - 4) / rows;
    for (let col = 0; col < cols; col++) {
      for (let row = 0; row < rows; row++) {
        const w = stepX * (0.6 + random() * 0.26);
        const h = stepY * (0.6 + random() * 0.24);
        const lot = {
          x: block.x + 2 + col * stepX + (stepX - w) / 2,
          y: block.y + 2 + row * stepY + (stepY - h) / 2,
          w,
          h,
        };
        const isBuilt = random() < built;
        const shade = Math.floor(random() * houses.length);
        const lit = random() < 0.4;
        if (RESERVED.some((r) => overlaps(lot, r))) continue;
        if (touchesLine(lot, RIVER, RIVER_WIDTH / 2 + 2) || touchesLine(lot, RAIL, 5)) continue;
        if (!isBuilt) {
          trees += circlePath(lot.x + w / 2, lot.y + h / 2, 2.5);
          continue;
        }
        houses[shade] += rectPath(lot);
        if (lit) windows += rectPath({ x: lot.x + w * 0.3, y: lot.y + h * 0.35, w: 1.4, h: 1.4 });
      }
    }
  }

  for (const park of PARKS) {
    const count = Math.round((park.w * park.h) / 190);
    for (let i = 0; i < count; i++) {
      const x = park.x + 4 + random() * (park.w - 8);
      const y = park.y + 4 + random() * (park.h - 8);
      const r = 2 + Math.floor(random() * 3) / 2;
      const inPond = ((x - POND.x) / (POND.rx + r)) ** 2 + ((y - POND.y) / (POND.ry + r)) ** 2 < 1;
      if (!inPond) trees += circlePath(x, y, r);
    }
  }

  return { houses, windows, trees };
}

export const CITY = buildCity();
