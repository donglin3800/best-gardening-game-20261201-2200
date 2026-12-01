// Moonpetal Garden — mouse and keyboard controls.
// Clicking is the main verb: pick a tool, then click a bed. The keyboard
// mirrors every mouse action, so the game plays either way.

import { CROPS, cropById } from './crops.js';
import { PLOTS } from './paint.js';
import { buySeed, endDay, harvestPlot, newGarden, plantSeed, sellBasket, waterPlot } from './garden.js';

export function defaultTool() {
  return { type: 'seed', crop: 'sunberry' };
}

// Which plot, if any, sits under a canvas point (canvas coordinates).
export function plotAt(x, y) {
  for (const p of PLOTS) {
    if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) return p.index;
  }
  return -1;
}

function buttonAt(x, y) {
  if (x >= 36 && x <= 236 && y >= 592 && y <= 632) return 'end';
  if (x >= 252 && x <= 452 && y >= 592 && y <= 632) return 'sell';
  return null;
}

// Apply the tool in hand to a plot. Returns 'pour' when the can tipped,
// so the painter can show droplets, or null.
export function useToolOnPlot(garden, tool, plotIndex) {
  if (tool.type === 'seed') {
    plantSeed(garden, plotIndex, tool.crop);
    return null;
  }
  if (tool.type === 'can') {
    const ok = waterPlot(garden, plotIndex);
    return ok ? 'pour' : null;
  }
  harvestPlot(garden, plotIndex);
  return null;
}

export function attachControls(canvas, gardenRef, ui, sfx) {
  const toCanvas = (e) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 1280,
      y: ((e.clientY - rect.top) / rect.height) * 720,
    };
  };

  canvas.addEventListener('mousemove', (e) => {
    const p = toCanvas(e);
    ui.mouse.x = p.x;
    ui.mouse.y = p.y;
    ui.mouse.inside = true;
  });
  canvas.addEventListener('mouseleave', () => { ui.mouse.inside = false; });

  canvas.addEventListener('click', (e) => {
    const p = toCanvas(e);
    const garden = gardenRef.current;
    const btn = buttonAt(p.x, p.y);
    if (btn === 'end') { endDay(garden); sfx('day'); return; }
    if (btn === 'sell') { sellBasket(garden); sfx('sell'); return; }
    const plot = plotAt(p.x, p.y);
    if (plot >= 0) {
      const result = useToolOnPlot(garden, ui.tool, plot);
      if (result === 'pour') {
        ui.pour = true;
        sfx('water');
        setTimeout(() => { ui.pour = false; }, 450);
      } else if (ui.tool.type === 'seed') sfx('plant');
      else if (ui.tool.type === 'harvest') sfx('pick');
    }
  });

  window.addEventListener('keydown', (e) => {
    const garden = gardenRef.current;
    const k = e.key.toLowerCase();
    const crop = CROPS.find((c) => c.key === k);
    if (crop) { ui.tool = { type: 'seed', crop: crop.id }; return; }
    if (k === 'w') { ui.tool = { type: 'can' }; return; }
    if (k === 'h') { ui.tool = { type: 'harvest' }; return; }
    if (k === 'n') { endDay(garden); sfx('day'); return; }
    if (k === 's') { sellBasket(garden); sfx('sell'); return; }
    if (k === 'b') {
      const picked = ui.tool.type === 'seed' ? cropById(ui.tool.crop) : CROPS[0];
      buySeed(garden, picked.id);
      return;
    }
    if (k === 'r' && garden.over) {
      gardenRef.current = newGarden(garden.seed + 1);
    }
  });
}
