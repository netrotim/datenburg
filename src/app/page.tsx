"use client";

import { useEffect, useReducer, useState } from "react";
import { ControlRoom } from "@/components/ControlRoom";
import { Finale } from "@/components/Finale";
import { BriefingScreen, FeedbackScreen, GameOverScreen, ReportScreen, StartScreen } from "@/components/Screens";
import { gameReducer, initialState } from "@/lib/game";
import { playAlarm, setMuted } from "@/lib/sound";

export default function GamePage() {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const [muted, setMutedState] = useState(false);

  // Die Uhr läuft nur während der Schicht: 1 Tick pro Sekunde.
  const playing = state.phase === "playing";
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => dispatch({ type: "tick" }), 1000);
    return () => clearInterval(id);
  }, [playing]);

  // Alarmton, sobald ein neuer Alarm kommt.
  const alarmId = state.activeEvent?.id;
  useEffect(() => {
    if (alarmId) playAlarm();
  }, [alarmId]);

  // Tasten 1–4 wählen eine Option (praktisch bei der Präsentation).
  const hasAlarm = playing && alarmId !== undefined;
  useEffect(() => {
    if (!hasAlarm) return;
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= 4) dispatch({ type: "choose", index: n - 1 });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hasAlarm]);

  if (state.phase === "finale") {
    return (
      <Finale
        name={state.playerName}
        flow={state.flow}
        trust={state.trust}
        onRestart={() => dispatch({ type: "reset" })}
      />
    );
  }

  return (
    <>
      <ControlRoom
        state={state}
        muted={muted}
        onToggleMute={() => {
          setMuted(!muted);
          setMutedState(!muted);
        }}
        onChoose={(index) => dispatch({ type: "choose", index })}
      />
      {state.phase === "start" && <StartScreen onStart={(name) => dispatch({ type: "start", name })} />}
      {state.phase === "briefing" && (
        <BriefingScreen shift={state.shift} onBegin={() => dispatch({ type: "beginShift" })} />
      )}
      {state.phase === "feedback" && state.outcome && (
        <FeedbackScreen outcome={state.outcome} onContinue={() => dispatch({ type: "continue" })} />
      )}
      {state.phase === "report" && (
        <ReportScreen shift={state.shift} onNext={() => dispatch({ type: "nextShift" })} />
      )}
      {state.phase === "gameover" && state.gameOverReason && (
        <GameOverScreen reason={state.gameOverReason} onRestart={() => dispatch({ type: "restartShift" })} />
      )}
    </>
  );
}
