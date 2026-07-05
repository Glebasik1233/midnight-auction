let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;

  if (!audioContext) {
    audioContext = new AudioContext();
  }

  return audioContext;
}

function playTone(frequency: number, duration: number, volume = 0.08) {
  const context = getAudioContext();
  if (!context) return;

  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = frequency;
  gain.gain.value = volume;

  oscillator.connect(gain);
  gain.connect(context.destination);

  const now = context.currentTime;
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  oscillator.start(now);
  oscillator.stop(now + duration);
}

export async function resumeAudioContext() {
  const context = getAudioContext();
  if (context?.state === "suspended") {
    await context.resume();
  }
}

export function playBidSuccessSound() {
  playTone(880, 0.12, 0.07);
  window.setTimeout(() => playTone(1174, 0.14, 0.06), 90);
}

export function playBotBidSound() {
  playTone(520, 0.1, 0.05);
}

export function playOutbidSound() {
  playTone(220, 0.18, 0.08);
  window.setTimeout(() => playTone(165, 0.22, 0.07), 120);
}
