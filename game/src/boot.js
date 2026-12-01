// Moonpetal Garden — boot: wire the canvas, the garden, the controls,
// and the screenshot presets together, then paint every frame.

import { newGarden } from './garden.js';
import { drawGarden, VIEW_W, VIEW_H } from './paint.js';
import { attachControls, defaultTool } from './controls.js';
import { presetForShot } from './presets.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') || '7', 10);

const gardenRef = { current: newGarden(Number.isFinite(seedParam) ? seedParam : 7) };
const ui = {
  tool: defaultTool(),
  mouse: { x: 640, y: 360, inside: false },
  pour: false,
};

if (shot) {
  const preset = presetForShot(shot);
  gardenRef.current = preset.garden;
  ui.tool = preset.tool;
  // Park the mouse over the first bed for the watering shots, so the can
  // in hand is visible pouring over a plant.
  if (shot === 'tend') {
    ui.mouse = { x: 130, y: 210, inside: true };
    ui.pour = true;
  }
  if (shot === 'start') {
    ui.mouse = { x: 330, y: 210, inside: true };
  }
}

// Tiny synthesized sounds: no audio files, nothing over the network.
let audioCtx = null;
function sfx(kind) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    const notes = { plant: [520, 0.08], water: [740, 0.12], pick: [660, 0.09], sell: [880, 0.14], day: [440, 0.16] };
    const [freq, dur] = notes[kind] || [440, 0.1];
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.start(t);
    osc.stop(t + dur);
  } catch (e) {
    // Headless screenshots and muted browsers play silent: fine.
  }
}

attachControls(canvas, gardenRef, ui, sfx);

function frame() {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawGarden(ctx, gardenRef.current, ui);
  window.requestAnimationFrame(frame);
}

drawGarden(ctx, gardenRef.current, ui);
window.requestAnimationFrame(frame);
