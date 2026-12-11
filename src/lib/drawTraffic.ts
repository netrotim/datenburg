import type { Effect, IncidentKind, Tone, VehicleKind } from "@/data/sceneTypes";
import { RAIL_PATH, ROADS } from "./cityLayout";
import {
  ICE_CELL,
  JUNCTIONS,
  VEHICLE_LENGTH,
  getPose,
  iceCell,
  isActive,
  isGreen,
  speedRatio,
  type Simulation,
  type Vehicle,
} from "./traffic";

/* Zeichnet die Simulation auf ein Canvas. Alle Werte sind Kartenkoordinaten. */

type Ctx = CanvasRenderingContext2D;
type Of<T extends Effect["type"]> = Extract<Effect, { type: T }>;
export interface Area {
  x: number;
  y: number;
  w: number;
  h: number;
}

const TONES: Record<Tone, string> = { good: "#4ade80", bad: "#f43f5e", info: "#7dd3fc", warn: "#fbbf24" };
const DARK = "#06120e";
const FONT = "ui-monospace, Consolas, monospace";
const BODY: Record<Exclude<VehicleKind, "car">, string> = {
  bus: "#c084fc",
  truck: "#94a3b8",
  van: "#d6a36a",
  salt: "#fb923c",
  ambulance: "#f8fafc",
  police: "#60a5fa",
  tow: "#facc15",
  bike: "#7dd3fc",
  taxi: "#fde047",
};
const KIND_NAME: Partial<Record<VehicleKind, string>> = {
  car: "Pkw",
  truck: "Lkw",
  bike: "Rad",
  bus: "Bus",
  van: "Lfw",
  taxi: "Taxi",
};

function rect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number, fill: string, stroke?: string, width = 0.7) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

function circle(ctx: Ctx, x: number, y: number, r: number, fill: string | null, stroke?: string, width = 0.8) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

function text(ctx: Ctx, value: string, x: number, y: number, size: number, color: string) {
  ctx.font = `bold ${size}px ${FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

/** Immer gleicher „Zufall“ aus zwei Zahlen, damit nichts flackert */
function noise(a: number, b: number): number {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

// ───────────── Straßenzustand ─────────────
function drawZone(ctx: Ctx, sim: Simulation, zone: Of<"zone">) {
  if (zone.look !== "ice" && zone.look !== "water") return;
  const road = ROADS.find((r) => r.id === zone.road)!;
  const edge = road.at - road.width / 2;
  for (let c = Math.floor(zone.a / ICE_CELL) * ICE_CELL; c < zone.b; c += ICE_CELL) {
    const treated = zone.look === "ice" && sim.treated.has(iceCell(zone.road, c));
    if (zone.look === "water") ctx.fillStyle = "rgba(56,152,220,0.6)";
    else ctx.fillStyle = treated ? "rgba(251,191,36,0.12)" : "rgba(190,235,255,0.5)";
    if (road.dir === "h") ctx.fillRect(c, edge, ICE_CELL, road.width);
    else ctx.fillRect(edge, c, road.width, ICE_CELL);
    // Salzkörner bzw. Glitzern
    ctx.fillStyle = treated ? "#fef3c7" : "#ffffff";
    for (let i = 0; i < 4; i++) {
      const along = c + noise(c, i) * ICE_CELL;
      const across = edge + noise(i, c) * road.width;
      const [x, y] = road.dir === "h" ? [along, across] : [across, along];
      ctx.fillRect(x, y, treated ? 0.9 : 1.4, 0.7);
    }
  }
}

function drawCounter(ctx: Ctx, sim: Simulation, e: Of<"counter">) {
  const road = ROADS.find((r) => r.id === e.road)!;
  const half = road.width / 2;
  const horizontal = road.dir === "h";
  const [x, y] = horizontal ? [e.at, road.at] : [road.at, e.at];
  const [w, h] = horizontal ? [8, road.width - 2] : [road.width - 2, 8];
  ctx.setLineDash([2, 1]);
  rect(ctx, x - w / 2, y - h / 2, w, h, 1, "rgba(125,211,252,0.2)", TONES.info, 1);
  ctx.setLineDash([]);
  // ganz oben auf der Karte unter die Straße, sonst wäre die Zahl abgeschnitten
  const below = y < 20 ? 1 : -1;
  const [labelX, labelY] = horizontal ? [x, y + below * (half + 7)] : [x + half + 11, y];
  rect(ctx, labelX - 9, labelY - 5, 18, 10, 2, DARK, TONES.info);
  text(ctx, String(sim.counts[sim.effects.indexOf(e)]), labelX, labelY + 0.5, 7, TONES.info);
}

// ───────────── Fahrzeuge ─────────────
function drawVehicle(ctx: Ctx, sim: Simulation, v: Vehicle) {
  const { x, y, angle } = getPose(v);
  const length = VEHICLE_LENGTH[v.kind];
  const left = -length / 2;
  const blink = Math.floor(sim.time * 5) % 2 === 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  if (v.kind === "bike") {
    circle(ctx, -1.3, 0, 1, null, BODY.bike, 0.6);
    circle(ctx, 1.5, 0, 1, null, BODY.bike, 0.6);
    circle(ctx, 0, 0, 1.1, "#e0f2fe");
    ctx.restore();
    return;
  }

  const width = v.kind === "car" || v.kind === "taxi" ? 3.8 : 4.8;
  if (v.kind === "car") {
    const ratio = speedRatio(v);
    rect(ctx, left, -width / 2, length, width, 1.1, ratio > 0.38 ? "#4ade80" : ratio > 0.16 ? "#fbbf24" : "#f43f5e");
  } else {
    rect(ctx, left, -width / 2, length, width, 1.1, BODY[v.kind], DARK, 0.5);
  }

  ctx.fillStyle = "rgba(6,18,14,0.6)";
  if (v.kind === "bus") {
    for (let i = left + 2; i < length / 2 - 3; i += 3) ctx.fillRect(i, -1.5, 2, 3);
  } else if (v.kind === "truck" || v.kind === "salt" || v.kind === "van" || v.kind === "tow") {
    ctx.fillRect(length / 2 - 3.5, -width / 2, 0.7, width);
  } else if (v.kind !== "ambulance") {
    ctx.fillRect(-1, -1.4, 2.4, 2.8);
  }

  // Scheinwerfer und Bremslichter
  ctx.fillStyle = "#fef9c3";
  ctx.fillRect(length / 2 - 0.6, -width / 2 + 0.3, 0.9, width - 0.6);
  if (v.speed < 6) {
    ctx.fillStyle = "#ff2020";
    ctx.fillRect(left - 0.4, -width / 2 + 0.3, 1, width - 0.6);
  }

  if (v.kind === "salt") {
    const tick = Math.floor(sim.time * 14);
    ctx.fillStyle = "#fef3c7";
    for (let i = 0; i < 12; i++) ctx.fillRect(left - 1 - noise(i, tick) * 9, (noise(i + 40, tick) - 0.5) * 15, 0.9, 0.9);
  }
  if (v.kind === "salt" || v.kind === "tow") circle(ctx, 1, 0, blink ? 1.5 : 0.8, "#fef08a");
  if (v.kind === "ambulance" || v.kind === "police") {
    if (v.kind === "ambulance") {
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(-3, -0.6, 3.4, 1.2);
      ctx.fillRect(-1.9, -1.7, 1.2, 3.4);
    }
    circle(ctx, 2, blink ? -1.2 : 1.2, 4, "rgba(59,130,246,0.35)");
    circle(ctx, 2, blink ? -1.2 : 1.2, 1.2, "#3b82f6");
  }
  ctx.restore();
}

let railPath: Path2D | null = null;
/** Abstand zwischen zwei Zügen in Kartenpunkten */
const TRAIN_INTERVAL = 1300;

function drawTrain(ctx: Ctx, position: number) {
  railPath ??= new Path2D(RAIL_PATH);
  ctx.lineWidth = 4.2;
  ctx.strokeStyle = "#e2e8f0";
  // drei Wagen mit kleinen Lücken
  ctx.setLineDash([19, 1.5, 19, 1.5, 19, TRAIN_INTERVAL - 60]);
  ctx.lineDashOffset = 60 - (position % TRAIN_INTERVAL);
  ctx.stroke(railPath);
  ctx.setLineDash([]);
  ctx.lineDashOffset = 0;
}

// ───────────── Vorfälle und Schilder ─────────────
function sign(ctx: Ctx, x: number, y: number, label: string, fill: string, color: string, border: string) {
  circle(ctx, x, y, 5.5, fill, border, 1.2);
  text(ctx, label, x, y + 0.4, label.length > 1 ? 5.5 : 8, color);
}

function drawIncident(ctx: Ctx, time: number, kind: IncidentKind, x: number, y: number) {
  const blink = Math.floor(time * 3) % 2 === 0;
  switch (kind) {
    case "crash":
      for (const [dx, dy, angle, color] of [
        [-2, -3, 0.7, "#e2e8f0"],
        [1.5, 3, 2.2, "#f97316"],
      ] as const) {
        ctx.save();
        ctx.translate(x + dx, y + dy);
        ctx.rotate(angle);
        rect(ctx, -3.5, -2, 7, 4, 1, color, DARK, 0.5);
        ctx.restore();
      }
      for (let i = 0; i < 4; i++) {
        const t = (time * 0.4 + i / 4) % 1;
        circle(ctx, x + Math.sin(i * 2 + t * 3) * 3, y - t * 15, 1.5 + t * 3, `rgba(203,213,225,${0.4 * (1 - t)})`);
      }
      if (blink) circle(ctx, x, y, 2, "#fbbf24");
      return;
    case "object":
      rect(ctx, x - 3, y - 2.5, 6, 5, 1, "#e7d3b1", "#7c5a2a", 0.6);
      return;
    case "pothole":
      circle(ctx, x, y, 2.6, "#020617", "#a16207", 0.9);
      return;
    case "worker":
      ctx.fillStyle = "#fb923c";
      for (const dx of [-5, 5]) {
        ctx.beginPath();
        ctx.moveTo(x + dx - 1.8, y + 2.5);
        ctx.lineTo(x + dx, y - 2.5);
        ctx.lineTo(x + dx + 1.8, y + 2.5);
        ctx.fill();
      }
      circle(ctx, x, y + Math.sin(time * 6) * 0.6, 2.3, "#fde047", DARK);
      return;
    case "barrier":
      for (let i = 0; i < 4; i++) rect(ctx, x - 8 + i * 4, y - 1.8, 4, 3.6, 0, i % 2 ? "#f8fafc" : "#ef4444");
      if (blink) circle(ctx, x, y - 3.5, 1.5, "#fbbf24");
      return;
    case "warn":
      ctx.beginPath();
      ctx.moveTo(x, y - 6);
      ctx.lineTo(x + 6, y + 4.5);
      ctx.lineTo(x - 6, y + 4.5);
      ctx.closePath();
      ctx.lineJoin = "round";
      ctx.fillStyle = blink ? "#fbbf24" : "#b45309";
      ctx.fill();
      ctx.strokeStyle = DARK;
      ctx.lineWidth = 1;
      ctx.stroke();
      text(ctx, "!", x, y + 1, 7, DARK);
      return;
    case "limit80":
      sign(ctx, x, y, "80", "#fff", "#111", "#ef4444");
      return;
    case "noentry":
      circle(ctx, x, y, 5.5, "#dc2626", "#fff", 1.2);
      rect(ctx, x - 3.2, y - 1, 6.4, 2, 0, "#fff");
      return;
    case "busstop":
      sign(ctx, x, y, "H", "#15803d", "#fde047", "#fde047");
      return;
    case "officer":
      circle(ctx, x, y, 3, "#1d4ed8", "#fff");
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(time * 2) * 6.5, y + Math.sin(time * 2) * 6.5);
      ctx.stroke();
      return;
    case "van":
      rect(ctx, x - 2.4, y - 4.5, 4.8, 9, 1, BODY.van, DARK, 0.5);
      if (blink) for (const dx of [-2, 2]) circle(ctx, x + dx, y - 4, 0.9, "#fbbf24");
      return;
    case "ambulance":
      rect(ctx, x - 4.5, y - 2.4, 9, 4.8, 1, "#f8fafc", DARK, 0.5);
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(x - 2.5, y - 0.6, 3.6, 1.2);
      ctx.fillRect(x - 1.3, y - 1.8, 1.2, 3.6);
      circle(ctx, x + 2.5, y, blink ? 5 : 2, "rgba(59,130,246,0.45)");
      return;
    case "bike":
      circle(ctx, x - 1.7, y + 0.8, 1.4, null, BODY.bike, 0.8);
      circle(ctx, x + 1.7, y + 0.8, 1.4, null, BODY.bike, 0.8);
      circle(ctx, x, y - 1.6, 1.4, "#e0f2fe");
      return;
    case "tunnel":
      rect(ctx, x - 12, y - 22, 24, 44, 2, "rgba(15,23,42,0.5)", "#94a3b8", 1);
      rect(ctx, x - 13, y - 24, 26, 4, 1, "#64748b");
      rect(ctx, x - 13, y + 20, 26, 4, 1, "#64748b");
  }
}

function drawCrowd(ctx: Ctx, time: number, e: Of<"crowd">) {
  const color = e.tone ? TONES[e.tone] : "#fde68a";
  const columns = Math.ceil(Math.sqrt(e.count * 2.5));
  const isScooter = e.shape === "scooter";
  const wobble = isScooter ? 0 : 0.8;
  for (let i = 0; i < e.count; i++) {
    const column = (i % columns) - (columns - 1) / 2;
    const row = Math.floor(i / columns) - (e.count / columns - 1) / 2;
    const x = e.x + column * 4 + (noise(i, 1) - 0.5) * 3 + Math.sin(time * 2 + i * 1.7) * wobble;
    const y = e.y + row * 4 + (noise(i, 2) - 0.5) * 2.5 + Math.cos(time * 2.4 + i) * wobble;
    if (isScooter) {
      ctx.strokeStyle = "#a3e635";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(x - 1.5, y + 1.2);
      ctx.lineTo(x + 1.2, y + 1.2);
      ctx.lineTo(x + 0.6, y - 1.8);
      ctx.stroke();
      continue;
    }
    circle(ctx, x, y, 1.25, color, DARK, 0.4);
    if (e.mark === "face") {
      ctx.strokeStyle = TONES.bad;
      ctx.lineWidth = 0.4;
      ctx.strokeRect(x - 2, y - 2, 4, 4);
    } else if (e.mark === "count") {
      circle(ctx, x, y, 2, null, TONES.info, 0.4);
    }
  }
}

// ───────────── Daten, Wetter, Hinweise ─────────────
function drawScan(ctx: Ctx, sim: Simulation, e: Of<"scan">) {
  const t = (sim.time * 0.6) % 1;
  if (e.mark !== "ping") {
    ctx.setLineDash([3, 3]);
    circle(ctx, e.x, e.y, e.r, "rgba(125,211,252,0.05)", "rgba(125,211,252,0.5)", 0.7);
    ctx.setLineDash([]);
  }
  for (const v of sim.vehicles) {
    const { x, y } = getPose(v);
    if (Math.hypot(x - e.x, y - e.y) > e.r || (e.mark === "taxi" && v.kind !== "taxi")) continue;
    if (e.mark === "ping") {
      circle(ctx, x, y, 2 + t * 8, null, `rgba(125,211,252,${1 - t})`, 1);
      continue;
    }
    const color = e.mark === "kind" ? TONES.info : TONES.bad;
    const half = VEHICLE_LENGTH[v.kind] / 2 + 1.5;
    ctx.strokeStyle = color;
    ctx.lineWidth = 0.6;
    ctx.strokeRect(x - half, y - half, half * 2, half * 2);
    const label = e.mark === "kind" ? KIND_NAME[v.kind] : `DB-${100 + ((v.id * 37) % 900)}`;
    if (label) text(ctx, label, x, y - half - 2.5, 4.2, color);
  }
}

function drawData(ctx: Ctx, time: number, e: Of<"data">) {
  const color = TONES[e.tone];
  const [tx, ty] = e.to;
  for (const [x, y] of e.from) {
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = color;
    ctx.lineWidth = 0.6;
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    for (let i = 0; i < 4; i++) {
      const t = (time * 0.35 + i / 4) % 1;
      rect(ctx, x + (tx - x) * t - 1.4, y + (ty - y) * t - 1.4, 2.8, 2.8, 0.5, color);
    }
  }
}

function drawCells(ctx: Ctx, time: number, e: Of<"cells">) {
  for (const [x, y] of e.at) {
    circle(ctx, x, y, 48, "rgba(192,132,252,0.12)", "rgba(192,132,252,0.6)");
    circle(ctx, x, y, ((time * 0.5) % 1) * 48, null, "rgba(192,132,252,0.5)");
  }
}

function drawWeather(ctx: Ctx, time: number, kind: "rain" | "snow", area: Area) {
  const isRain = kind === "rain";
  const count = Math.round((area.w * area.h) / 900);
  ctx.fillStyle = isRain ? "rgba(30,58,95,0.18)" : "rgba(186,230,253,0.07)";
  ctx.fillRect(area.x, area.y, area.w, area.h);
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const t = (noise(i, 3) + time * (isRain ? 1.6 : 0.14) * (0.8 + noise(i, 4) * 0.4)) % 1;
    const x = area.x + noise(i, 5) * area.w + (isRain ? -t * 12 : Math.sin(time + i) * 4);
    const y = area.y + t * area.h;
    if (isRain) {
      ctx.moveTo(x, y);
      ctx.lineTo(x - 1.3, y + 6);
    } else {
      ctx.moveTo(x + 0.9, y);
      ctx.arc(x, y, 0.9, 0, Math.PI * 2);
    }
  }
  if (isRain) {
    ctx.strokeStyle = "rgba(147,197,253,0.6)";
    ctx.lineWidth = 0.6;
    ctx.stroke();
  } else {
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.fill();
  }
}

function drawNote(ctx: Ctx, e: Of<"note">) {
  ctx.font = `bold 7px ${FONT}`;
  const w = ctx.measureText(e.text).width + 9;
  // nicht über den Rand des immer sichtbaren Bereichs hinaus
  const x = Math.max(w / 2 + 2, Math.min(398 - w / 2, e.x));
  rect(ctx, x - w / 2, e.y - 6.5, w, 13, 3, "rgba(6,18,14,0.92)", TONES[e.tone], 0.9);
  text(ctx, e.text, x, e.y + 0.4, 7, TONES[e.tone]);
}

/** @param area sichtbarer Ausschnitt der Karte */
export function drawTraffic(ctx: Ctx, sim: Simulation, area: Area) {
  const { time } = sim;
  const active = sim.effects.filter((e) => isActive(sim, e));
  const each = <T extends Effect["type"]>(type: T, draw: (e: Of<T>) => void) => {
    for (const e of active) if (e.type === type) draw(e as Of<T>);
  };

  each("cells", (e) => drawCells(ctx, time, e));
  each("zone", (e) => drawZone(ctx, sim, e));
  each("counter", (e) => drawCounter(ctx, sim, e));
  each("incident", (e) => e.kind === "pothole" && drawIncident(ctx, time, e.kind, e.x, e.y));

  for (const v of sim.vehicles) {
    const { x, y } = getPose(v);
    const visible = x > area.x - 20 && x < area.x + area.w + 20 && y > area.y - 20 && y < area.y + area.h + 20;
    if (visible) drawVehicle(ctx, sim, v);
  }
  for (const g of sim.ghosts) {
    ctx.globalAlpha = 1 - g.t * 0.8;
    rect(ctx, g.x + (g.tx - g.x) * g.t - 1.9, g.y + (g.ty - g.y) * g.t - 3.5, 3.8, 7, 1, "#4ade80");
    ctx.globalAlpha = 1;
  }

  drawTrain(ctx, sim.trainPosition);
  each("train", (e) => e.mode === "extra" && drawTrain(ctx, sim.trainPosition + TRAIN_INTERVAL / 2));

  JUNCTIONS.forEach(({ x, y }, i) => {
    for (const axis of ["h", "v"] as const) {
      const color = isGreen(sim, i, axis) ? "#4ade80" : "#f43f5e";
      const side = axis === "h" ? 1 : -1;
      circle(ctx, x - 10, y + 10 * side, 2, color, "#000", 0.7);
      circle(ctx, x + 10, y - 10 * side, 2, color, "#000", 0.7);
    }
  });

  each("incident", (e) => e.kind !== "pothole" && drawIncident(ctx, time, e.kind, e.x, e.y));
  each("crowd", (e) => drawCrowd(ctx, time, e));
  each("scan", (e) => drawScan(ctx, sim, e));
  each("data", (e) => drawData(ctx, time, e));
  each("weather", (e) => drawWeather(ctx, time, e.kind, area));
  each("note", (e) => drawNote(ctx, e));
}
