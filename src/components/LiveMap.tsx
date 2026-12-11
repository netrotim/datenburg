"use client";

import { useEffect, useRef } from "react";
import type { Effect } from "@/data/sceneTypes";
import type { SpotId } from "@/data/types";
import { drawTraffic } from "@/lib/drawTraffic";
import { createSimulation, setScene, step } from "@/lib/traffic";
import { AlertMarker, CityBase, MAP_HEIGHT, MAP_WIDTH, RoadSign, SpotLabels, TrafficTint } from "./CityMap";

interface LiveMapProps {
  flow: number;
  alertSpot: SpotId | null;
  scene: { key: string; effects: Effect[]; isAlarm: boolean };
}

const LAYER = "absolute inset-0 h-full w-full";
const VIEW_BOX = `0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`;

/**
 * Stadtkarte mit echtem Verkehr: unten die Stadt (SVG, ändert sich kaum),
 * darüber Verkehr und Ereignisse (Canvas, in jedem Bild neu gezeichnet).
 */
export function LiveMap({ flow, alertSpot, scene }: LiveMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Die Zeichenschleife läuft durch und liest hier immer die neuesten Werte.
  const latest = useRef({ flow, scene });
  useEffect(() => {
    latest.current = { flow, scene };
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const sim = createSimulation();
    let frame = 0;
    let previous = performance.now();
    let width = 0;
    let height = 0;
    const observer = new ResizeObserver(([entry]) => {
      ({ width, height } = entry.contentRect);
    });
    observer.observe(canvas);

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const { flow, scene } = latest.current;
      setScene(sim, scene.key, scene.effects, scene.isAlarm);
      // Nach einer Pause (z. B. Tab im Hintergrund) nicht alles nachholen
      const dt = Math.max(0, Math.min(0.1, (now - previous) / 1000));
      previous = now;
      step(sim, dt / 2, flow);
      step(sim, dt / 2, flow);

      if (!width || !height) return;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(width * ratio);
      const h = Math.round(height * ratio);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      // Gleiche Abbildung wie der viewBox der SVG-Ebene: ganz sichtbar, zentriert
      const scale = Math.min(w / MAP_WIDTH, h / MAP_HEIGHT);
      const left = (w - MAP_WIDTH * scale) / 2;
      const top = (h - MAP_HEIGHT * scale) / 2;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.setTransform(scale, 0, 0, scale, left, top);
      drawTraffic(ctx, sim, { x: -left / scale, y: -top / scale, w: w / scale, h: h / scale });
    };
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return (
    <div className={LAYER} role="img" aria-label="Live-Stadtkarte von Datenburg">
      <svg viewBox={VIEW_BOX} className={LAYER} aria-hidden>
        <CityBase />
        <TrafficTint flow={flow} />
        <SpotLabels highlight={alertSpot} />
      </svg>
      <canvas ref={canvasRef} className={LAYER} aria-hidden />
      <svg viewBox={VIEW_BOX} className={LAYER} aria-hidden>
        <RoadSign />
        {alertSpot && <AlertMarker spot={alertSpot} />}
      </svg>
    </div>
  );
}
