/** Beep lembut memakai Web Audio. AudioContext dibuka setelah interaksi pengguna. */
let context = null;

const AudioContextClass = window.AudioContext || window.webkitAudioContext;

export function unlockAudio() {
  if (!AudioContextClass) return;
  try {
    if (!context) context = new AudioContextClass();
    if (context.state === 'suspended') void context.resume();
  } catch {
    context = null;
  }
}

export function beep() {
  unlockAudio();
  if (!context || context.state !== 'running') return;

  const now = context.currentTime;
  [0, 0.17].forEach((offset, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = index === 0 ? 660 : 880;
    gain.gain.setValueAtTime(0.0001, now + offset);
    gain.gain.exponentialRampToValueAtTime(0.08, now + offset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.2);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(now + offset);
    oscillator.stop(now + offset + 0.22);
  });
}
