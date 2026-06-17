// Retro Web Audio Synthesizer

let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    audioCtx = AudioContext ? new AudioContext() : null;
  }
  return audioCtx;
}

function playTone(freq, type, duration, vol = 0.1, slideFreq = null) {
  const ctx = getAudioContext();
  if (!ctx) return;

  if (ctx.state === 'suspended') {
    ctx.resume();
  }
  const osc = ctx.createOscillator();
  const gainNode = ctx.createGain();
  
  osc.type = type;
  osc.connect(gainNode);
  gainNode.connect(ctx.destination);
  
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideFreq) {
    osc.frequency.exponentialRampToValueAtTime(slideFreq, ctx.currentTime + duration);
  }
  
  gainNode.gain.setValueAtTime(vol, ctx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + duration);
}

export const SoundFX = {
  jump: () => {
    playTone(150, 'square', 0.2, 0.1, 400);
  },
  coin: () => {
    playTone(987.77, 'square', 0.1, 0.1); // B5
    setTimeout(() => playTone(1318.51, 'square', 0.2, 0.1), 100); // E6
  },
  stomp: () => {
    playTone(300, 'square', 0.15, 0.1, 100);
  },
  death: () => {
    playTone(300, 'sawtooth', 0.3, 0.2, 50);
    setTimeout(() => playTone(200, 'sawtooth', 0.4, 0.2, 50), 300);
  },
  levelClear: () => {
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, i) => {
      setTimeout(() => playTone(freq, 'square', 0.15, 0.1), i * 150);
    });
  }
};
