// Moonpetal Garden — the garden itself: plots, water, growth, days, money.
// One garden holds 8 plots in two rows. A plot is soil plus, at most, one
// crop. Water carries between days only as moisture: a watered plot stays
// moist into the next morning, a dry one does not.

import { CROPS, SEASON_DAYS, START_COINS, cropById, mulberry32, sellValue, weekOf } from './crops.js';

export const PLOT_COUNT = 8;

export function emptyPlot() {
  return { crop: null, stage: 0, watered: 0, moist: false, plantedDay: 0 };
}

export function newGarden(seed = 7) {
  const rng = mulberry32(seed);
  const garden = {
    day: 1,
    coins: START_COINS,
    earned: 0,
    weather: 'sunny',
    rng,
    seed,
    // Seeds on hand at the start of the season.
    seeds: { sunberry: 4, carrot: 3, starflower: 2, moonpetal: 1, pumpkin: 1 },
    // Harvest basket: what has been picked and not yet sold.
    basket: { sunberry: 0, carrot: 0, starflower: 0, moonpetal: 0, pumpkin: 0 },
    plots: Array.from({ length: PLOT_COUNT }, () => emptyPlot()),
    log: ['Welcome to Moonpetal Garden. Plant something!'],
    over: false,
    won: false,
  };
  return garden;
}

export function say(garden, text) {
  garden.log.unshift(text);
  if (garden.log.length > 4) garden.log.length = 4;
}

// Plant the selected seed in a plot. Returns true when it worked.
export function plantSeed(garden, plotIndex, cropId) {
  const plot = garden.plots[plotIndex];
  const crop = cropById(cropId);
  if (!plot || !crop) return false;
  if (plot.crop) { say(garden, 'That bed is already planted.'); return false; }
  if ((garden.seeds[cropId] || 0) <= 0) { say(garden, `No ${crop.name} seeds left — buy more first.`); return false; }
  garden.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.stage = 0;
  plot.watered = 0;
  plot.moist = false;
  plot.plantedDay = garden.day;
  say(garden, `Planted ${crop.name}. Water it!`);
  return true;
}

// Tip the watering can over a plot. A plot needs its crop's daily water
// before it will grow when the day ends.
export function waterPlot(garden, plotIndex) {
  const plot = garden.plots[plotIndex];
  if (!plot || !plot.crop) { say(garden, 'Water bare soil? Plant a seed first.'); return false; }
  const crop = cropById(plot.crop);
  if (plot.watered >= crop.waterPerDay) { say(garden, `${crop.name} has had enough water today.`); return false; }
  plot.watered += 1;
  plot.moist = true;
  say(garden, `Watered the ${crop.name}. (${plot.watered}/${crop.waterPerDay})`);
  return true;
}

// Pick a ripe crop into the basket. Nothing is sold until the player sells it.
export function harvestPlot(garden, plotIndex) {
  const plot = garden.plots[plotIndex];
  if (!plot || !plot.crop) return false;
  const crop = cropById(plot.crop);
  if (plot.stage < 4) { say(garden, `${crop.name} is not ripe yet — stage ${plot.stage + 1} of 5.`); return false; }
  garden.basket[plot.crop] = (garden.basket[plot.crop] || 0) + 1;
  say(garden, `Harvested a ${crop.name}! Sell it from the basket.`);
  garden.plots[plotIndex] = emptyPlot();
  return true;
}

// Sell everything in the basket at today's prices.
export function sellBasket(garden) {
  let total = 0;
  let count = 0;
  for (const crop of CROPS) {
    const n = garden.basket[crop.id] || 0;
    if (n > 0) {
      total += n * sellValue(crop, garden.day);
      count += n;
      garden.basket[crop.id] = 0;
    }
  }
  if (count === 0) { say(garden, 'The basket is empty — harvest something first.'); return 0; }
  garden.coins += total;
  garden.earned += total;
  say(garden, `Sold ${count} crops for ${total} coins!`);
  return total;
}

// Buy one seed of a crop, if the player can afford it.
export function buySeed(garden, cropId) {
  const crop = cropById(cropId);
  if (!crop) return false;
  if (garden.coins < crop.seedPrice) { say(garden, `Not enough coins for ${crop.name} seeds (${crop.seedPrice}).`); return false; }
  garden.coins -= crop.seedPrice;
  garden.seeds[cropId] = (garden.seeds[cropId] || 0) + 1;
  say(garden, `Bought a ${crop.name} seed for ${crop.seedPrice} coins.`);
  return true;
}

// Roll tomorrow's weather. Rain waters every planted plot for free;
// sun dries the soil, and Sun Week dries it twice as fast.
export function rollWeather(garden) {
  const r = garden.rng();
  garden.weather = r < 0.22 ? 'rainy' : r < 0.4 ? 'cloudy' : 'sunny';
  return garden.weather;
}

// End the day: watered crops grow one stage, rain waters everything,
// dry soil stays dry, and the season may end.
export function endDay(garden) {
  if (garden.over) return;
  for (const plot of garden.plots) {
    if (!plot.crop) { plot.moist = false; continue; }
    const crop = cropById(plot.crop);
    if (garden.weather === 'rainy') plot.watered = Math.max(plot.watered, crop.waterPerDay);
    if (plot.watered >= crop.waterPerDay && plot.stage < 4) plot.stage += 1;
    plot.watered = 0;
    // Sun Week bakes the beds: moisture never survives the night.
    plot.moist = garden.day >= 15 && garden.day <= 21 ? false : plot.moist;
  }
  garden.day += 1;
  if (garden.day > SEASON_DAYS) {
    garden.over = true;
    // The season is won on coins in hand at the end: the 150-coin goal.
    garden.won = garden.coins >= 150;
    say(garden, garden.won ? 'Season complete — the garden paid off!' : 'Season complete. Try a richer planting next time!');
    return;
  }
  rollWeather(garden);
  const week = weekOf(garden.day);
  say(garden, `Day ${garden.day} — ${week.name}. Weather: ${garden.weather}.`);
}

export function basketCount(garden) {
  return Object.values(garden.basket).reduce((a, b) => a + b, 0);
}

export function seedCount(garden) {
  return Object.values(garden.seeds).reduce((a, b) => a + b, 0);
}

export function ripeCount(garden) {
  return garden.plots.filter((p) => p.crop && p.stage >= 4).length;
}
