/* ─── Audio engine using Web Audio API ─── */

let audioCtx = null;
let masterGain = null;

function init() {
  if (audioCtx) return;
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.3;
    masterGain.connect(audioCtx.destination);
  } catch {
    console.warn('Audio not available');
  }
}

function playTone(freq, duration, type = 'square', volume = 0.3) {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(volume, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

function makeNoise(duration, volume, decay = 2) {
  if (!audioCtx) return;
  const bufLen = audioCtx.sampleRate * duration;
  const buf = audioCtx.createBuffer(1, bufLen, audioCtx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufLen; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufLen, decay);
  }
  const src = audioCtx.createBufferSource();
  const gain = audioCtx.createGain();
  src.buffer = buf;
  gain.gain.setValueAtTime(volume, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  src.connect(gain);
  gain.connect(masterGain);
  src.start();
}

export function shoot() {
  playTone(800, 0.08, 'square', 0.15);
  playTone(600, 0.05, 'sawtooth', 0.1);
}

export function explosion() {
  makeNoise(0.3, 0.4, 2);
}

export function bigExplosion() {
  makeNoise(0.6, 0.6, 1.5);
  playTone(80, 0.4, 'sine', 0.3);
}

export function powerUp() {
  playTone(523, 0.1, 'sine', 0.2);
  setTimeout(() => playTone(659, 0.1, 'sine', 0.2), 80);
  setTimeout(() => playTone(784, 0.15, 'sine', 0.2), 160);
}

export function hit() {
  playTone(200, 0.1, 'sawtooth', 0.2);
}

export function bomb() {
  playTone(100, 0.8, 'sawtooth', 0.4);
  playTone(50, 1.0, 'sine', 0.3);
  setTimeout(() => bigExplosion(), 200);
}

export function initAudio() {
  init();
}
