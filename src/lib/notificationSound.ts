let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  return sharedAudioCtx;
}

/**
 * Unlocks Web Audio on the first user gesture so background polling chimes
 * can play immediately when a new notification arrives.
 */
export function unlockNotificationAudio(): void {
  const ctx = getAudioContext();
  if (ctx && ctx.state === "suspended") {
    void ctx.resume().catch(() => undefined);
  }
}

/**
 * Plays a pleasant, unmistakable crystalline two-step notification chime
 * synthesized cleanly with Web Audio API (zero external audio files).
 */
export function playNotificationChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  if (ctx.state === "suspended") {
    void ctx.resume().catch(() => undefined);
  }

  const now = ctx.currentTime;
  // Crisp, warm major triad arpeggio (C6 -> E6 -> G6)
  const notes = [
    { freq: 1046.5, start: 0, duration: 0.24, gain: 0.16 },
    { freq: 1318.5, start: 0.11, duration: 0.28, gain: 0.18 },
    { freq: 1568.0, start: 0.23, duration: 0.42, gain: 0.15 },
  ];

  for (const n of notes) {
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(n.freq, now + n.start);

    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(n.freq * 2, now + n.start);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.18, now + n.start);

    env.gain.setValueAtTime(0.0001, now + n.start);
    env.gain.exponentialRampToValueAtTime(n.gain, now + n.start + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.duration);

    osc.connect(env);
    overtone.connect(overtoneGain);
    overtoneGain.connect(env);
    env.connect(ctx.destination);

    osc.start(now + n.start);
    overtone.start(now + n.start);
    osc.stop(now + n.start + n.duration + 0.02);
    overtone.stop(now + n.start + n.duration + 0.02);
  }
}
