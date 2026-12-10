// Kurzer Alarmton mit der Web Audio API – keine Sounddateien nötig.
let ctx: AudioContext | null = null;
let muted = false;

export function setMuted(value: boolean) {
  muted = value;
}

function beep(audio: AudioContext, frequency: number, start: number, length: number) {
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = "square";
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(0.06, audio.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + start + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(audio.currentTime + start);
  osc.stop(audio.currentTime + start + length);
}

export function playAlarm() {
  if (muted || typeof window === "undefined") return;
  try {
    ctx ??= new AudioContext();
    beep(ctx, 880, 0, 0.15);
    beep(ctx, 660, 0.2, 0.15);
    beep(ctx, 880, 0.4, 0.15);
  } catch {
    // Kein Ton möglich (z. B. alter Browser) – das Spiel läuft trotzdem.
  }
}
