// Moonpetal Garden — everything the player sees, drawn on one canvas.
// The beds are the hero: a big garden in the middle, the season calendar
// across the top, and seed + harvest inventory down the right side.

import { CROPS, STAGES, cropById, sellValue, weekOf } from './crops.js';
import { basketCount, PLOT_COUNT, ripeCount, seedCount } from './garden.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;

// Plot rectangles: 4 across, 2 down, in the garden area.
export const PLOTS = [];
for (let r = 0; r < 2; r++) {
  for (let c = 0; c < 4; c++) {
    PLOTS.push({ x: 36 + c * 208, y: 132 + r * 228, w: 188, h: 204, index: r * 4 + c });
  }
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? '700' : '400'} ${size}px Trebuchet MS, Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// One plant, drawn for its crop and growth stage. Every stage looks
// different at a glance, so the screenshots tell the garden's story.
export function drawPlant(ctx, crop, stage, cx, baseY, scale = 1) {
  const s = scale;
  ctx.save();
  ctx.translate(cx, baseY);
  if (stage === 0) {
    ctx.fillStyle = '#5a3d24';
    for (const [dx, dy] of [[-8, -4], [6, -8], [0, -2]]) {
      ctx.beginPath(); ctx.arc(dx * s, dy * s, 3.5 * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    return;
  }
  // Stem.
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -34 * s - stage * 8 * s);
  ctx.stroke();
  const topY = -34 * s - stage * 8 * s;
  if (stage === 1) {
    leaf(ctx, 0, -12 * s, 16 * s, -0.7, crop.leaf);
    leaf(ctx, 0, -12 * s, 16 * s, 0.7, crop.leaf);
  } else if (stage === 2) {
    leaf(ctx, 0, -16 * s, 22 * s, -0.9, crop.leaf);
    leaf(ctx, 0, -16 * s, 22 * s, 0.9, crop.leaf);
    leaf(ctx, 0, -30 * s, 20 * s, -0.3, crop.leaf);
    leaf(ctx, 0, -30 * s, 20 * s, 0.3, crop.leaf);
  } else {
    // Bushy leaves for budding and ripe plants.
    for (const [dx, dy, a] of [[-16, -18, -1.0], [16, -18, 1.0], [-10, -34, -0.4], [10, -34, 0.4], [0, -44, 0]]) {
      leaf(ctx, dx * s, dy * s, 24 * s, a, crop.leaf);
    }
    if (stage === 3) {
      // Buds: small pale circles waiting to open.
      ctx.fillStyle = '#fff8e0';
      for (const [dx, dy] of [[-8, topY + 6], [8, topY + 2], [0, topY - 4]]) {
        ctx.beginPath(); ctx.arc(dx * s, dy * s, 5 * s, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      // Ripe fruit, shaped per crop.
      ctx.fillStyle = crop.fruit;
      if (crop.shape === 'berry') {
        for (const [dx, dy] of [[-12, topY + 8], [10, topY + 4], [0, topY - 8], [-2, topY + 16]]) {
          ctx.beginPath(); ctx.arc(dx * s, dy * s, 7 * s, 0, Math.PI * 2); ctx.fill();
        }
      } else if (crop.shape === 'root') {
        ctx.beginPath();
        ctx.moveTo(-8 * s, topY + 2 * s); ctx.lineTo(8 * s, topY + 2 * s);
        ctx.lineTo(0, topY + 26 * s); ctx.closePath(); ctx.fill();
      } else if (crop.shape === 'star') {
        star(ctx, 0, topY + 4 * s, 11 * s, crop.fruit);
        star(ctx, -14 * s, topY + 14 * s, 8 * s, crop.fruit);
        star(ctx, 14 * s, topY + 14 * s, 8 * s, crop.fruit);
      } else if (crop.shape === 'moon') {
        ctx.beginPath(); ctx.arc(0, topY + 4 * s, 11 * s, 0.4, Math.PI * 2 - 0.4); ctx.fill();
        ctx.fillStyle = '#2c2350';
        ctx.beginPath(); ctx.arc(5 * s, topY + 1 * s, 9 * s, 0.4, Math.PI * 2 - 0.4); ctx.fill();
      } else {
        // Pumpkin: one big round fruit at the base.
        ctx.beginPath(); ctx.ellipse(0, -10 * s, 20 * s, 16 * s, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#c85a00'; ctx.lineWidth = 2 * s;
        ctx.beginPath(); ctx.moveTo(0, -26 * s); ctx.lineTo(0, 4 * s); ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function star(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const ang = (i * Math.PI) / 5 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(ang) * rad;
    const py = y + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
}

// The watering can, drawn in the player's hand: at the mouse when the can
// is the active tool, and small in the tool belt otherwise.
export function drawCan(ctx, x, y, scale = 1, pouring = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#3f7fbf';
  rr(ctx, -16, -14, 34, 24, 6); ctx.fill();
  ctx.fillStyle = '#2f66a3';
  ctx.fillRect(-16, -14, 34, 6);
  // Spout.
  ctx.strokeStyle = '#2f66a3'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(16, -6); ctx.lineTo(30, 2); ctx.stroke();
  ctx.fillStyle = '#9ecfff';
  ctx.beginPath(); ctx.arc(31, 3, 4, 0, Math.PI * 2); ctx.fill();
  // Handle.
  ctx.strokeStyle = '#2f66a3'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(-18, -2, 9, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  if (pouring) {
    ctx.fillStyle = '#7ec8ff';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.arc(32 + (i % 2) * 8, 12 + i * 9, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function drawPlot(ctx, garden, plot, i) {
  const { x, y, w, h } = plot;
  const bed = garden.plots[i];
  // Soil: moist beds are dark and rich, dry beds pale and cracked.
  ctx.fillStyle = bed.moist ? '#5d3a1e' : '#8a5a30';
  rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.fillStyle = bed.moist ? '#6d4525' : '#9c6a38';
  rr(ctx, x + 8, y + 8, w - 16, h - 16, 10); ctx.fill();
  if (!bed.moist && !bed.crop) {
    // Specks of dry soil.
    ctx.fillStyle = 'rgba(60,35,10,0.45)';
    for (const [dx, dy] of [[40, 50], [120, 40], [80, 90], [150, 80]]) {
      ctx.beginPath(); ctx.arc(x + dx, y + dy, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (bed.crop) {
    const crop = cropById(bed.crop);
    drawPlant(ctx, crop, bed.stage, x + w / 2, y + h - 34, 1.15);
    text(ctx, crop.name, x + w / 2, y + h - 8, 15, '#ffe9c4', 'center', true);
    // Water drops: how much of today's water this plant has had.
    // Top-right, clear of the stage label on the left.
    for (let d = 0; d < crop.waterPerDay; d++) {
      ctx.fillStyle = d < bed.watered ? '#5db8ff' : 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.arc(x + w - 18 - d * 16, y + 18, 5, 0, Math.PI * 2); ctx.fill();
    }
    if (bed.stage >= 4) {
      ctx.fillStyle = '#ffe14d';
      rr(ctx, x + w - 62, y + 10, 52, 22, 8); ctx.fill();
      text(ctx, 'RIPE!', x + w - 36, y + 26, 13, '#5a3d00', 'center', true);
    } else {
      text(ctx, `Stage ${bed.stage + 1}/5 · ${STAGES[bed.stage]}`, x + 14, y + 26, 12, '#ffe9c4');
    }
  } else {
    text(ctx, 'Empty bed', x + w / 2, y + h / 2 - 6, 16, 'rgba(255,233,196,0.75)', 'center');
    text(ctx, 'Pick a seed, then click', x + w / 2, y + h / 2 + 16, 12, 'rgba(255,233,196,0.6)', 'center');
  }
  // Plot number, small in the corner.
  text(ctx, `${i + 1}`, x + 10, y + h - 10, 11, 'rgba(255,233,196,0.55)');
}

function drawCalendar(ctx, garden) {
  const week = weekOf(garden.day);
  ctx.fillStyle = 'rgba(20,40,25,0.55)';
  rr(ctx, 24, 72, 836, 48, 10); ctx.fill();
  text(ctx, 'Season calendar', 40, 90, 13, '#cfe8c0', 'left', true);
  text(ctx, `${week.name} — ${week.note}`, 40, 108, 11, '#e8f5d8');
  const cellW = 20;
  const startX = 296;
  for (let d = 1; d <= 28; d++) {
    const cx = startX + (d - 1) * cellW;
    const isToday = d === garden.day;
    const isPast = d < garden.day;
    ctx.fillStyle = isToday ? '#ffe14d' : isPast ? '#3d6b34' : '#2c5230';
    rr(ctx, cx, 80, 18, 32, 5); ctx.fill();
    text(ctx, `${d}`, cx + 9, 102, 10, isToday ? '#3a2c00' : '#e8f5d8', 'center', isToday);
  }
}

function drawInventory(ctx, garden, tool) {
  const x = 884;
  // Seed inventory.
  ctx.fillStyle = 'rgba(20,40,25,0.6)';
  rr(ctx, x, 132, 372, 196, 12); ctx.fill();
  text(ctx, `🌱 Seed inventory — ${seedCount(garden)} seeds`, x + 16, 156, 15, '#dff5c8', 'left', true);
  let sy = 178;
  for (const crop of CROPS) {
    const n = garden.seeds[crop.id] || 0;
    const selected = tool.type === 'seed' && tool.crop === crop.id;
    if (selected) { ctx.fillStyle = '#ffe14d'; rr(ctx, x + 8, sy - 16, 356, 26, 7); ctx.fill(); }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(x + 26, sy - 4, 7, 0, Math.PI * 2); ctx.fill();
    text(ctx, `${crop.key} · ${crop.name}`, x + 42, sy, 14, selected ? '#3a2c00' : '#f2fbe8', 'left', selected);
    text(ctx, `${crop.days}d · ${crop.seedPrice}c`, x + 210, sy, 13, selected ? '#3a2c00' : '#cfe8c0');
    text(ctx, `x${n}`, x + 330, sy, 14, selected ? '#3a2c00' : '#ffe9a8', 'right', true);
    sy += 28;
  }
  text(ctx, 'Click a seed, then click a bed. Buy more with B.', x + 16, sy + 2, 11, '#b9d9a8');
  // Harvest basket.
  const by = 344;
  ctx.fillStyle = 'rgba(20,40,25,0.6)';
  rr(ctx, x, by, 372, 168, 12); ctx.fill();
  text(ctx, `🧺 Harvest basket — ${basketCount(garden)} crops`, x + 16, by + 24, 15, '#dff5c8', 'left', true);
  let hy = by + 48;
  for (const crop of CROPS) {
    const n = garden.basket[crop.id] || 0;
    if (n === 0) continue;
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(x + 26, hy - 4, 7, 0, Math.PI * 2); ctx.fill();
    text(ctx, crop.name, x + 42, hy, 14, '#f2f8e8');
    text(ctx, `x${n} · sells ${sellValue(crop, garden.day)}c each`, x + 200, hy, 13, '#ffe9a8');
    hy += 22;
  }
  if (basketCount(garden) === 0) text(ctx, 'Nothing picked yet — harvest a ripe crop!', x + 16, by + 52, 13, '#cfe8c0');
  text(ctx, 'Press S to sell the whole basket.', x + 16, by + 152, 11, '#b9d9a8');
  // Tool belt: what is in hand right now.
  const ty = 528;
  ctx.fillStyle = 'rgba(20,40,25,0.6)';
  rr(ctx, x, ty, 372, 132, 12); ctx.fill();
  text(ctx, 'In hand', x + 16, ty + 24, 15, '#dff5c8', 'left', true);
  if (tool.type === 'can') {
    drawCan(ctx, x + 52, ty + 66, 1.1, false);
    text(ctx, 'Watering can 💧', x + 92, ty + 62, 16, '#ffe9a8', 'left', true);
    text(ctx, 'Click a planted bed to water it.', x + 92, ty + 84, 12, '#cfe8c0');
  } else if (tool.type === 'harvest') {
    text(ctx, '🧺 Harvest hands', x + 92, ty + 62, 16, '#ffe9a8', 'left', true);
    text(ctx, 'Click a RIPE crop to pick it.', x + 92, ty + 84, 12, '#cfe8c0');
    ctx.fillStyle = '#c98f4e';
    rr(ctx, x + 28, ty + 44, 48, 32, 8); ctx.fill();
  } else {
    const crop = cropById(tool.crop);
    text(ctx, `🌱 ${crop ? crop.name : ''} seeds`, x + 92, ty + 62, 16, '#ffe9a8', 'left', true);
    text(ctx, 'Click an empty bed to plant.', x + 92, ty + 84, 12, '#cfe8c0');
    ctx.fillStyle = crop ? crop.fruit : '#888';
    ctx.beginPath(); ctx.arc(x + 52, ty + 62, 12, 0, Math.PI * 2); ctx.fill();
  }
  text(ctx, 'Keys: 1–5 seeds · W can · H harvest · N next day', x + 16, ty + 116, 11, '#b9d9a8');
}

export function drawGarden(ctx, garden, ui) {
  const { tool, mouse, pour } = ui;
  // Sky and ground.
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  if (garden.weather === 'rainy') { sky.addColorStop(0, '#5a6b7d'); sky.addColorStop(1, '#8fa3b5'); }
  else if (garden.day >= 22) { sky.addColorStop(0, '#2c2350'); sky.addColorStop(1, '#6b5aa8'); }
  else { sky.addColorStop(0, '#8fd0ff'); sky.addColorStop(1, '#dff5c8'); }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // (Sun / moon is drawn after the top bar, below, so it stays bright.)
  // Hills.
  ctx.fillStyle = '#5da24a';
  ctx.beginPath(); ctx.moveTo(0, 640); ctx.quadraticCurveTo(320, 580, 640, 630);
  ctx.quadraticCurveTo(960, 680, 1280, 620); ctx.lineTo(1280, 720); ctx.lineTo(0, 720); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4c8a3c';
  ctx.beginPath(); ctx.moveTo(0, 680); ctx.quadraticCurveTo(400, 640, 800, 675);
  ctx.quadraticCurveTo(1100, 700, 1280, 665); ctx.lineTo(1280, 720); ctx.lineTo(0, 720); ctx.closePath(); ctx.fill();

  // Top bar.
  ctx.fillStyle = 'rgba(20,40,25,0.65)';
  rr(ctx, 24, 12, 1232, 48, 12); ctx.fill();
  text(ctx, '🌙 Moonpetal Garden', 40, 43, 24, '#fff6d8', 'left', true);
  const week = weekOf(garden.day);
  text(ctx, `Day ${garden.day} / 28 · ${week.name}`, 480, 43, 17, '#ffe9a8', 'left', true);
  text(ctx, garden.weather === 'rainy' ? '🌧 Rainy' : garden.weather === 'cloudy' ? '☁ Cloudy' : '☀ Sunny', 800, 43, 16, '#e8f5d8');
  text(ctx, `🪙 ${garden.coins} coins`, 980, 43, 18, '#ffe14d', 'left', true);
  text(ctx, `Goal 150`, 1110, 43, 14, '#cfe8c0');
  // Sun or moon, drawn after the bar so it stays bright.
  ctx.fillStyle = garden.day >= 22 ? '#f5ecd7' : '#ffdf4d';
  ctx.beginPath(); ctx.arc(1238, 36, 13, 0, Math.PI * 2); ctx.fill();

  drawCalendar(ctx, garden);
  for (let i = 0; i < PLOT_COUNT; i++) drawPlot(ctx, garden, PLOTS[i], i);
  drawInventory(ctx, garden, tool);

  // Buttons: End Day and Sell, drawn as part of the scene.
  ctx.fillStyle = '#2f7d32';
  rr(ctx, 36, 592, 200, 40, 10); ctx.fill();
  text(ctx, '⏭ End Day (N)', 136, 618, 16, '#ffffff', 'center', true);
  ctx.fillStyle = basketCount(garden) > 0 ? '#b8860b' : '#6b6b6b';
  rr(ctx, 252, 592, 200, 40, 10); ctx.fill();
  text(ctx, `💰 Sell basket (S)`, 352, 618, 16, '#ffffff', 'center', true);
  if (ripeCount(garden) > 0) {
    ctx.fillStyle = '#ffe14d';
    rr(ctx, 468, 592, 240, 40, 10); ctx.fill();
    text(ctx, `✨ ${ripeCount(garden)} ripe — press H to harvest`, 588, 618, 14, '#3a2c00', 'center', true);
  }

  // Log lines.
  text(ctx, garden.log[0] || '', 36, 668, 14, '#ffffff');
  if (garden.log[1]) text(ctx, garden.log[1], 36, 688, 13, 'rgba(255,255,255,0.75)');

  // Watering can in hand, following the mouse.
  if (tool.type === 'can' && mouse.inside) {
    drawCan(ctx, mouse.x, mouse.y - 10, 1, pour);
  }

  // Season over banner.
  if (garden.over) {
    ctx.fillStyle = 'rgba(20,30,20,0.72)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#fff6d8';
    rr(ctx, 340, 220, 600, 260, 18); ctx.fill();
    text(ctx, garden.won ? '🎉 Season Complete!' : '🍂 Season Complete', 640, 290, 32, '#2c5230', 'center', true);
    text(ctx, `You finished with ${garden.coins} coins (goal: 150).`, 640, 340, 18, '#2c5230', 'center');
    text(ctx, `You earned ${garden.earned} coins from harvests.`, 640, 372, 16, '#5a6b3a', 'center');
    text(ctx, 'Press R to play a new season.', 640, 420, 16, '#5a6b3a', 'center');
  }
}
