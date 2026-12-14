// Everything the player reads: score bar, mission, day log, bait
// shop, power and tension meters, catch card and the end-of-day tally.
// Panels stay at the edges so the lake keeps the middle of the frame.

import { BAITS, BAIT_PACK, SPECIES } from './species.js';
import { drawFish } from './fish-art.js';

export const SHOP_RECTS = [
  { x: 18, y: 586, w: 118, h: 52, action: 'bait0' },
  { x: 142, y: 586, w: 118, h: 52, action: 'bait1' },
  { x: 266, y: 586, w: 118, h: 52, action: 'bait2' },
  { x: 390, y: 586, w: 118, h: 52, action: 'pack' },
];

const INK = '#17324a';
const PAPER = 'rgba(255,250,238,0.94)';

function panel(ctx, x, y, w, h, r = 16) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = PAPER;
  ctx.fill();
  ctx.strokeStyle = 'rgba(23,50,74,0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function label(ctx, text, x, y, size, color = INK, align = 'left', weight = 800) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

export function drawTopBar(ctx, g) {
  panel(ctx, 14, 12, 1252, 64, 18);
  label(ctx, 'SUNRISE REEL', 34, 45, 30, '#c94a26');
  const cells = [
    ['SCORE', String(g.score)],
    ['CAUGHT', `${g.log.length} fish`],
    ['TIME', `${Math.ceil(g.timeLeft)}s`],
    ['BAIT', String(g.bait)],
    ['COINS', `${g.coins}c`],
  ];
  cells.forEach(([name, value], i) => {
    const x = 330 + i * 178;
    label(ctx, name, x, 30, 15, '#7a6a55', 'left', 700);
    const urgent = name === 'TIME' && g.timeLeft <= 15 && g.mode !== 'over';
    label(ctx, value, x, 56, 30, urgent ? '#d33a2c' : INK);
  });
  // collection dots: one per species, lit once met
  SPECIES.forEach((sp, i) => {
    const x = 1128 + (i % 4) * 32;
    const y = 30 + Math.floor(i / 4) * 30;
    ctx.beginPath();
    ctx.arc(x, y, 11, 0, Math.PI * 2);
    ctx.fillStyle = g.collection.has(sp.id) ? sp.body : 'rgba(23,50,74,0.14)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(23,50,74,0.35)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    if (g.collection.has(sp.id)) label(ctx, '✓', x, y + 1, 13, '#ffffff', 'center');
  });
}

export function drawMission(ctx, g) {
  const m = g.currentMission();
  panel(ctx, 14, 86, 392, 58, 14);
  label(ctx, 'MORNING MISSION', 32, 104, 14, '#7a6a55', 'left', 700);
  if (!m) {
    label(ctx, 'Every mission done — fish for glory!', 32, 128, 19, '#2e7d4f');
    return;
  }
  const done = g.missionProgress(m);
  const shown = m.measure === 'kg' || m.measure === 'best'
    ? `${done.toFixed(1)} / ${m.goal} kg`
    : `${Math.min(done, m.goal)} / ${m.goal}`;
  label(ctx, `${m.text}   ${shown}`, 32, 128, 20, INK);
  label(ctx, `+${m.reward}c`, 388, 115, 20, '#c9862b', 'right');
  // progress sliver
  ctx.fillStyle = 'rgba(23,50,74,0.14)';
  ctx.beginPath();
  ctx.roundRect(32, 136, 356, 5, 3);
  ctx.fill();
  ctx.fillStyle = '#5da05f';
  ctx.beginPath();
  ctx.roundRect(32, 136, 356 * Math.min(1, done / m.goal), 5, 3);
  ctx.fill();
}

export function drawDayLog(ctx, g) {
  const x = 1006;
  const y = 86;
  const w = 260;
  const rows = g.log.slice(-6).reverse();
  const h = 74 + Math.max(1, rows.length) * 30;
  panel(ctx, x, y, w, h, 14);
  label(ctx, 'DAY LOG', x + 18, y + 24, 17, '#c94a26');
  label(ctx, `${g.totalKg.toFixed(1)} kg`, x + w - 18, y + 24, 17, INK, 'right');
  if (rows.length === 0) {
    label(ctx, 'No fish yet — first cast!', x + 18, y + 58, 16, '#7a6a55', 'left', 600);
  }
  rows.forEach((entry, i) => {
    const ry = y + 56 + i * 30;
    drawFish(ctx, entry.species, x + 40, ry, 38, 1, Math.sin(g.t * 6 + i) * 0.4);
    const longName = entry.species.name.length > 12;
    label(ctx, entry.species.name, x + 68, ry, longName ? 13.5 : 15.5, INK, 'left', 700);
    label(ctx, `${entry.kg.toFixed(1)}kg · ${entry.coins}c`, x + w - 14, ry, longName ? 13 : 15, '#7a6a55', 'right', 700);
  });
  label(ctx, `Day's worth: ${g.dayWorth}c`, x + 18, y + h - 16, 16, '#2e7d4f');
}

export function drawShop(ctx, g) {
  panel(ctx, 14, 548, 508, 102, 14);
  label(ctx, 'BAIT SHOP', 30, 568, 15, '#c94a26');
  label(ctx, 'click or keys 1-4', 506, 568, 13, '#7a6a55', 'right', 600);
  BAITS.forEach((bait, i) => {
    const r = SHOP_RECTS[i];
    const owned = g.ownedBaits.has(bait.id);
    const selected = g.baitTier === i;
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 10);
    ctx.fillStyle = selected ? '#ffe3ae' : 'rgba(23,50,74,0.06)';
    ctx.fill();
    ctx.strokeStyle = selected ? '#c9862b' : 'rgba(23,50,74,0.25)';
    ctx.lineWidth = selected ? 3 : 1.8;
    ctx.stroke();
    label(ctx, bait.name, r.x + r.w / 2, r.y + 16, 15, INK, 'center');
    const foot = selected ? 'IN USE' : owned ? 'use it' : `${bait.price}c`;
    label(ctx, foot, r.x + r.w / 2, r.y + 37, 14, selected ? '#c9862b' : '#7a6a55', 'center', 700);
  });
  const r = SHOP_RECTS[3];
  ctx.beginPath();
  ctx.roundRect(r.x, r.y, r.w, r.h, 10);
  ctx.fillStyle = 'rgba(23,50,74,0.06)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(23,50,74,0.25)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  label(ctx, `+${BAIT_PACK.count} Bait`, r.x + r.w / 2, r.y + 16, 15, INK, 'center');
  label(ctx, `${BAIT_PACK.price}c`, r.x + r.w / 2, r.y + 37, 14, '#7a6a55', 'center', 700);
}

export function drawPrompt(ctx, g) {
  if (!g.prompt) return;
  ctx.save();
  ctx.font = '800 27px "Trebuchet MS", "Segoe UI", Verdana, sans-serif';
  const w = ctx.measureText(g.prompt).width + 52;
  panel(ctx, 640 - w / 2, 656, w, 48, 24);
  label(ctx, g.prompt, 640, 681, 27, INK, 'center');
  ctx.restore();
}

export function drawPowerMeter(ctx, g) {
  const x = 452;
  const y = 596;
  const w = 376;
  panel(ctx, x - 16, y - 40, w + 32, 86, 14);
  label(ctx, 'CAST POWER', x, y - 20, 15, '#c94a26');
  label(ctx, g.zoneLabel(), x + w, y - 20, 16, INK, 'right');
  // zone bands: shallows, open water, deep hole
  const bands = [['#8fd0c5', 0, 0.34], ['#4f9fc4', 0.34, 0.68], ['#2c5d8f', 0.68, 1]];
  for (const [color, from, to] of bands) {
    ctx.fillStyle = color;
    ctx.fillRect(x + from * w, y, (to - from) * w, 26);
  }
  ctx.strokeStyle = 'rgba(23,50,74,0.4)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, 26);
  label(ctx, 'SHALLOWS', x + w * 0.17, y + 13, 12, '#17324a', 'center', 700);
  label(ctx, 'OPEN', x + w * 0.51, y + 13, 12, '#ffffff', 'center', 700);
  label(ctx, 'DEEP', x + w * 0.84, y + 13, 12, '#ffffff', 'center', 700);
  const px = x + (g.power / 100) * w;
  ctx.fillStyle = '#e4572e';
  ctx.beginPath();
  ctx.moveTo(px, y - 8);
  ctx.lineTo(px - 9, y - 20);
  ctx.lineTo(px + 9, y - 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(px - 2.5, y - 6, 5, 38);
}

export function drawTensionMeter(ctx, g) {
  const hooked = g.hooked;
  if (!hooked) return;
  const x = 402;
  const y = 592;
  const w = 476;
  panel(ctx, x - 16, y - 44, w + 32, 96, 14);
  label(ctx, `REELING: ${hooked.species.name.toUpperCase()}`, x, y - 24, 15, '#c94a26');
  label(ctx, hooked.surging ? 'IT RUNS! EASE OFF!' : 'keep tension in the green', x + w, y - 24, 15, hooked.surging ? '#d33a2c' : INK, 'right', 700);
  // tension track with slack / green / snap zones
  ctx.fillStyle = '#b8c9d6';
  ctx.fillRect(x, y, w * 0.35, 24);
  ctx.fillStyle = '#5da05f';
  ctx.fillRect(x + w * 0.35, y, w * 0.45, 24);
  ctx.fillStyle = '#d33a2c';
  ctx.fillRect(x + w * 0.8, y, w * 0.2, 24);
  ctx.strokeStyle = 'rgba(23,50,74,0.4)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, 24);
  label(ctx, 'SLACK', x + w * 0.17, y + 12, 12, '#17324a', 'center', 700);
  label(ctx, 'SWEET SPOT', x + w * 0.575, y + 12, 13, '#ffffff', 'center', 700);
  label(ctx, 'SNAP!', x + w * 0.9, y + 12, 12, '#ffffff', 'center', 700);
  const tx = x + (hooked.tension / 100) * w;
  ctx.fillStyle = '#17324a';
  ctx.beginPath();
  ctx.moveTo(tx, y - 6);
  ctx.lineTo(tx - 10, y - 19);
  ctx.lineTo(tx + 10, y - 19);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(tx - 3, y - 4, 6, 32);
  // how close the fish is to the dock
  label(ctx, 'FISH', x, y + 40, 12, '#7a6a55', 'left', 700);
  ctx.fillStyle = 'rgba(23,50,74,0.14)';
  ctx.beginPath();
  ctx.roundRect(x + 44, y + 34, w - 44, 11, 6);
  ctx.fill();
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.roundRect(x + 44, y + 34, (w - 44) * Math.min(1, hooked.progress), 11, 6);
  ctx.fill();
}

export function drawBiteMark(ctx, x, y, t) {
  const bounce = Math.abs(Math.sin(t * 10)) * 14;
  ctx.save();
  ctx.translate(x, y - 64 - bounce);
  ctx.fillStyle = '#d33a2c';
  ctx.beginPath();
  ctx.arc(0, 0, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.stroke();
  label(ctx, '!', 0, 2, 38, '#ffffff', 'center');
  ctx.fillStyle = '#d33a2c';
  ctx.beginPath();
  ctx.moveTo(-9, 22);
  ctx.lineTo(9, 22);
  ctx.lineTo(0, 40);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawCatchCard(ctx, g) {
  const c = g.lastCatch;
  if (!c) return;
  ctx.fillStyle = 'rgba(18,38,58,0.42)';
  ctx.fillRect(0, 0, 1280, 720);
  const w = 560;
  const h = 348;
  const x = 640 - w / 2;
  const y = 168;
  panel(ctx, x, y, w, h, 22);
  label(ctx, c.isNew ? 'NEW SPECIES!' : 'CAUGHT!', 640, y + 42, 34, c.isNew ? '#c9862b' : '#c94a26', 'center');
  drawFish(ctx, c.species, 640, y + 138, 330, 1, Math.sin(g.t * 7) * 0.5);
  label(ctx, c.species.name, 640, y + 224, 36, INK, 'center');
  label(ctx, `${c.kg.toFixed(2)} kg   ·   +${c.points} pts   ·   +${c.coins} coins`, 640, y + 266, 24, '#2e7d4f', 'center');
  label(ctx, `Collection ${g.collection.size} / ${SPECIES.length} species`, 640, y + 304, 18, '#7a6a55', 'center', 600);
}

export function drawToast(ctx, g) {
  if (!g.toast || g.toastAge > 2.6) return;
  const alpha = g.toastAge < 0.25 ? g.toastAge / 0.25 : g.toastAge > 2.1 ? (2.6 - g.toastAge) / 0.5 : 1;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.font = '800 24px "Trebuchet MS", "Segoe UI", Verdana, sans-serif';
  const w = ctx.measureText(g.toast).width + 48;
  panel(ctx, 640 - w / 2, 156, w, 46, 23);
  label(ctx, g.toast, 640, 180, 24, '#2e7d4f', 'center');
  ctx.restore();
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(18,38,58,0.5)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 440, 268, 400, 184, 22);
  label(ctx, 'PAUSED', 640, 322, 42, INK, 'center');
  label(ctx, 'P to keep fishing · R to restart', 640, 374, 20, '#7a6a55', 'center', 600);
  label(ctx, 'M for sound on/off', 640, 406, 18, '#7a6a55', 'center', 600);
}

export function drawEndScreen(ctx, g) {
  ctx.fillStyle = 'rgba(18,38,58,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  const w = 640;
  const x = 640 - w / 2;
  const y = 104;
  const rows = g.log.slice(-7);
  const h = 330 + Math.max(1, rows.length) * 32;
  panel(ctx, x, y, w, h, 24);
  label(ctx, "THE BELL RINGS — DAY'S CATCH", 640, y + 44, 32, '#c94a26', 'center');
  label(ctx, `Score ${g.score}   ·   ${g.log.length} fish   ·   ${g.totalKg.toFixed(1)} kg`, 640, y + 88, 25, INK, 'center');
  if (g.best) {
    label(ctx, `Best fish: ${g.best.species.name}, ${g.best.kg.toFixed(2)} kg`, 640, y + 124, 20, '#7a6a55', 'center', 600);
  }
  label(ctx, `Species met ${g.collection.size} / ${SPECIES.length}   ·   Day's worth ${g.dayWorth} coins`, 640, y + 156, 20, '#2e7d4f', 'center');
  if (rows.length === 0) {
    label(ctx, 'The lake kept its secrets today.', 640, y + 208, 20, '#7a6a55', 'center', 600);
  }
  rows.forEach((entry, i) => {
    const ry = y + 196 + i * 32;
    drawFish(ctx, entry.species, x + 110, ry, 58, 1, 0.2);
    label(ctx, entry.species.name, x + 160, ry, 19, INK, 'left', 700);
    label(ctx, `${entry.kg.toFixed(2)} kg`, x + 400, ry, 18, '#7a6a55', 'right', 600);
    label(ctx, `+${entry.points} pts · ${entry.coins}c`, x + w - 48, ry, 18, '#2e7d4f', 'right', 700);
  });
  label(ctx, 'Press R or click to fish another morning', 640, y + h - 30, 22, INK, 'center');
}

export function drawControlsHint(ctx) {
  label(ctx, 'SPACE cast & reel · UP/DN depth · P pause · R restart · M mute', 1266, 706, 14, 'rgba(255,250,238,0.85)', 'right', 600);
}
