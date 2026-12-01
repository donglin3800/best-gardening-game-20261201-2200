// Moonpetal Garden — fixed garden states for the screenshots.
// Each preset stages one real garden at a different day of the season,
// with crops at several stages of growth, so the four screenshots
// together show the whole arc: sowing, tending, blooming, harvest.

import { newGarden } from './garden.js';

// Put one plot into a chosen state: crop, growth stage (0–4), how much
// of today's water it has had, and whether its soil is still moist.
function stagePlot(garden, index, crop, stage, watered, moist) {
  const plot = garden.plots[index];
  plot.crop = crop;
  plot.stage = stage;
  plot.watered = watered;
  plot.moist = moist;
  plot.plantedDay = Math.max(1, garden.day - stage);
}

export function presetStart() {
  const g = newGarden(7);
  stagePlot(g, 0, 'sunberry', 1, 1, true);
  stagePlot(g, 1, 'carrot', 1, 0, false);
  stagePlot(g, 4, 'starflower', 0, 0, false);
  g.day = 1;
  g.log = ['Day 1 — Sprout Week. Plant seeds, water them, watch them grow.'];
  return { garden: g, tool: { type: 'can' }, note: 'start' };
}

export function presetTend() {
  const g = newGarden(11);
  stagePlot(g, 0, 'sunberry', 4, 1, true);
  stagePlot(g, 1, 'carrot', 2, 1, true);
  stagePlot(g, 2, 'starflower', 3, 2, true);
  stagePlot(g, 3, 'moonpetal', 1, 0, false);
  stagePlot(g, 4, 'pumpkin', 2, 1, true);
  stagePlot(g, 5, 'sunberry', 3, 0, false);
  stagePlot(g, 6, 'carrot', 1, 1, true);
  stagePlot(g, 7, 'starflower', 2, 0, false);
  g.day = 9;
  g.seeds = { sunberry: 2, carrot: 2, starflower: 1, moonpetal: 1, pumpkin: 0 };
  g.coins = 58;
  g.earned = 24;
  g.log = ['Day 9 — Bloom Week. The can is out: every bed wants a drink.'];
  return { garden: g, tool: { type: 'can' }, note: 'tend' };
}

export function presetBloom() {
  const g = newGarden(23);
  stagePlot(g, 0, 'moonpetal', 3, 1, true);
  stagePlot(g, 1, 'starflower', 4, 2, true);
  stagePlot(g, 2, 'sunberry', 4, 1, true);
  stagePlot(g, 3, 'pumpkin', 3, 1, true);
  stagePlot(g, 4, 'carrot', 4, 1, true);
  stagePlot(g, 5, 'moonpetal', 2, 0, false);
  stagePlot(g, 6, 'starflower', 3, 2, true);
  stagePlot(g, 7, 'sunberry', 2, 1, true);
  g.day = 16;
  g.basket = { sunberry: 2, carrot: 1, starflower: 0, moonpetal: 0, pumpkin: 0 };
  g.seeds = { sunberry: 1, carrot: 1, starflower: 2, moonpetal: 2, pumpkin: 1 };
  g.coins = 74;
  g.earned = 52;
  g.log = ['Day 16 — Sun Week. Bloom everywhere, and the basket is filling.'];
  return { garden: g, tool: { type: 'seed', crop: 'moonpetal' }, note: 'bloom' };
}

export function presetHarvest() {
  const g = newGarden(31);
  stagePlot(g, 0, 'pumpkin', 4, 1, true);
  stagePlot(g, 1, 'moonpetal', 4, 1, true);
  stagePlot(g, 2, 'pumpkin', 4, 1, true);
  stagePlot(g, 3, 'starflower', 4, 2, true);
  stagePlot(g, 4, 'moonpetal', 3, 1, true);
  stagePlot(g, 5, 'carrot', 4, 1, true);
  stagePlot(g, 6, 'pumpkin', 3, 0, false);
  stagePlot(g, 7, 'moonpetal', 4, 1, true);
  g.day = 26;
  g.basket = { sunberry: 1, carrot: 2, starflower: 1, moonpetal: 2, pumpkin: 1 };
  g.seeds = { sunberry: 0, carrot: 1, starflower: 0, moonpetal: 1, pumpkin: 0 };
  g.coins = 132;
  g.earned = 118;
  g.log = ['Day 26 — Harvest Moon. Moonpetals sell double tonight!'];
  return { garden: g, tool: { type: 'harvest' }, note: 'harvest' };
}

export function presetForShot(shot) {
  if (shot === 'tend') return presetTend();
  if (shot === 'bloom') return presetBloom();
  if (shot === 'harvest') return presetHarvest();
  return presetStart();
}
