// Moonpetal Garden — crop and season definitions.
// Every crop pays off on a different schedule, so the player must choose
// between quick coins now and a bigger harvest later in the season.

export const SEASON_DAYS = 28;
export const GOAL_COINS = 150;
export const START_COINS = 40;

// Four weeks of one season. The last week is Harvest Moon: moonpetals
// (and only moonpetals) sell for double while the moon is up.
export const WEEKS = [
  { name: 'Sprout Week', days: [1, 7], tint: '#b8e6a0', note: 'Everything sprouts fast.' },
  { name: 'Bloom Week', days: [8, 14], tint: '#ffd9ec', note: 'Flowers open; starflowers shine.' },
  { name: 'Sun Week', days: [15, 21], tint: '#ffe9a8', note: 'Hot sun: soil dries twice as fast.' },
  { name: 'Harvest Moon', days: [22, 28], tint: '#c9b8ff', note: 'Moonpetals sell for double.' },
];

export function weekOf(day) {
  for (const w of WEEKS) {
    if (day >= w.days[0] && day <= w.days[1]) return w;
  }
  return WEEKS[WEEKS.length - 1];
}

// Growth stages every crop walks through. A stage is a whole number of
// watered days, so a thirsty crop stalls instead of growing.
export const STAGES = ['seed', 'sprout', 'leafy', 'budding', 'ripe'];

export const CROPS = [
  {
    id: 'sunberry', name: 'Sunberry', key: '1',
    days: 2, seedPrice: 2, sellPrice: 6, waterPerDay: 1,
    leaf: '#3f9e4d', fruit: '#ff5a3c', shape: 'berry',
    blurb: 'Quick coins. Ripe in 2 watered days.',
  },
  {
    id: 'carrot', name: 'Carrot', key: '2',
    days: 3, seedPrice: 3, sellPrice: 10, waterPerDay: 1,
    leaf: '#4da34d', fruit: '#ff8c2e', shape: 'root',
    blurb: 'Steady and patient. Ripe in 3 watered days.',
  },
  {
    id: 'starflower', name: 'Starflower', key: '3',
    days: 3, seedPrice: 5, sellPrice: 14, waterPerDay: 2,
    leaf: '#2e8b6a', fruit: '#ffd94d', shape: 'star',
    blurb: 'Thirsty, but shines in Bloom Week (+4).',
  },
  {
    id: 'moonpetal', name: 'Moonpetal', key: '4',
    days: 4, seedPrice: 6, sellPrice: 18, waterPerDay: 1,
    leaf: '#5b6ee1', fruit: '#c9b8ff', shape: 'moon',
    blurb: 'Slow and precious. Double price in Harvest Moon.',
  },
  {
    id: 'pumpkin', name: 'Pumpkin', key: '5',
    days: 5, seedPrice: 8, sellPrice: 24, waterPerDay: 1,
    leaf: '#2f7d32', fruit: '#ff7a1a', shape: 'round',
    blurb: 'The long bet. Ripe in 5 watered days.',
  },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

// What one harvested crop is worth on a given day, after week bonuses.
export function sellValue(crop, day) {
  let v = crop.sellPrice;
  if (crop.id === 'moonpetal' && day >= 22) v *= 2;
  if (crop.id === 'starflower' && day >= 8 && day <= 14) v += 4;
  return v;
}

// A tiny seeded random generator, so screenshot presets and rainy days
// are the same every time the same seed is used.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
