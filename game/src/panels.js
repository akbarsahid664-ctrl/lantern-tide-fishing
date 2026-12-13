// The interface that stays out of the water: a top bar with the day's
// numbers, the logbook and the shop as parchment panels, and the catch
// card. Clickable rows register themselves in `hits` for input.js.

import { W, H, spotOf, hourOf, baitOf, rodOf, lineOf, basketValue } from './state.js';
import { SPOTS, HOURS, SPECIES, BAITS, RODS, LINES } from './species.js';
import { drawFish } from './fish-art.js';
import { isMuted } from './audio.js';

export const hits = [];

export function drawPanel(ctx, x, y, w, h, title) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,24,32,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#f6ead2';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#b98d54';
  ctx.lineWidth = 3;
  roundRect(ctx, x + 6, y + 6, w - 12, h - 12, 12);
  ctx.stroke();
  ctx.fillStyle = '#4a3421';
  ctx.font = '700 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, x + w / 2, y + 46);
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawButton(ctx, x, y, w, h, label, action, opts = {}) {
  const { fill = '#2e6f73', text = '#fff8ea', font = '700 16px Georgia, serif', disabled = false } = opts;
  ctx.fillStyle = disabled ? '#9aa5a0' : fill;
  roundRect(ctx, x, y, w, h, 9);
  ctx.fill();
  ctx.fillStyle = text;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  if (!disabled && action) hits.push({ x, y, w, h, action });
}

export function drawTopBar(ctx, g) {
  hits.length = 0;
  ctx.save();
  ctx.fillStyle = 'rgba(8,30,40,0.78)';
  ctx.fillRect(0, 0, W, 58);
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 25px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Lantern Tide', 18, 38);

  ctx.font = '700 16px Georgia, serif';
  ctx.fillStyle = '#fff3da';
  const stats = [
    `Coins ${g.coins}`,
    `Basket ${g.basket.length} fish · ${basketValue(g)}c`,
    `Caught ${g.caught}`,
    `Day worth ${g.dayValue + basketValue(g)}c`,
  ];
  let x = 212;
  for (const s of stats) {
    ctx.fillText(s, x, 37);
    x += ctx.measureText(s).width + 18;
  }

  // Hour dial: four named hours, the current one lit.
  const hx = W - 590;
  HOURS.forEach((hour, i) => {
    const lit = i === g.hour;
    ctx.fillStyle = lit ? '#ffd98a' : 'rgba(255,243,218,0.4)';
    ctx.beginPath();
    ctx.arc(hx + i * 30, 29, lit ? 9 : 6, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = '#fff3da';
  ctx.font = '700 16px Georgia, serif';
  ctx.fillText(hourOf(g).name, hx + 128, 37);

  drawButton(ctx, W - 302, 11, 84, 36, 'Logbook', 'panel:log', { fill: '#7a5230' });
  drawButton(ctx, W - 210, 11, 84, 36, 'Shop', 'panel:shop', { fill: '#7a5230' });
  drawButton(ctx, W - 118, 11, 44, 36, '?', 'panel:help', { fill: '#7a5230', font: '700 20px Georgia, serif' });
  drawButton(ctx, W - 66, 11, 52, 36, isMuted() ? '♪✕' : '♪', 'mute',
    { fill: isMuted() ? '#9aa5a0' : '#7a5230', font: '700 19px Georgia, serif' });
  ctx.restore();
}

export function drawSpotTabs(ctx, g) {
  ctx.save();
  SPOTS.forEach((spot, i) => {
    const x = 18 + i * 196;
    const active = i === g.spot;
    ctx.fillStyle = active ? 'rgba(255,217,138,0.95)' : 'rgba(8,30,40,0.66)';
    roundRect(ctx, x, 68, 186, 40, 10);
    ctx.fill();
    ctx.fillStyle = active ? '#4a3421' : '#fff3da';
    ctx.font = '700 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${spot.key} · ${spot.name}`, x + 93, 94);
    hits.push({ x, y: 68, w: 186, h: 40, action: `spot:${i}` });
  });
  // Bait + gear readout, right side.
  ctx.fillStyle = 'rgba(8,30,40,0.66)';
  roundRect(ctx, W - 472, 68, 454, 40, 10);
  ctx.fill();
  ctx.fillStyle = '#fff3da';
  ctx.font = '600 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    `${g.touch ? 'Tap: bait' : 'Q bait'} · ${baitOf(g).name} ×${g.baitBag[g.baitId] ?? 0}  ·  ${rodOf(g).name}  ·  ${lineOf(g).name}  ·  wind ${g.wind < -0.25 ? '←' : g.wind > 0.25 ? '→' : 'calm'}`,
    W - 245, 94,
  );
  hits.push({ x: W - 472, y: 68, w: 454, h: 40, action: 'cycle-bait' });
  ctx.restore();
}

export function drawMessage(ctx, g) {
  if (g.messageT <= 0) return;
  ctx.save();
  ctx.font = '700 20px Georgia, serif';
  const w = Math.min(1060, ctx.measureText(g.message).width + 44);
  ctx.fillStyle = 'rgba(8,30,40,0.82)';
  roundRect(ctx, (W - w) / 2, H - 64, w, 44, 12);
  ctx.fill();
  ctx.fillStyle = '#fff3da';
  ctx.textAlign = 'center';
  ctx.fillText(g.message, W / 2, H - 35);
  ctx.restore();
}

// First-catch coaching: one short instruction per phase until the
// first fish is in the basket, worded for the device in hand. A new
// player should cast, strike and land a fish inside a minute.
export function drawCoach(ctx, g) {
  if (g.caught > 0 || g.panel) return;
  const hold = g.touch ? 'Touch & hold anywhere' : 'Hold SPACE or the mouse';
  const tap = g.touch ? 'TAP anywhere' : 'Press SPACE / click';
  const steps = {
    aim: ['STEP 1 · CAST', `${hold} to charge, then let go to throw.`],
    charging: ['STEP 1 · CAST', 'Let go now to throw — mid power is plenty.'],
    casting: ['STEP 2 · WAIT', 'Watch the red bobber. Small dips are nibbles — ignore them.'],
    waiting: ['STEP 2 · WAIT', 'Wait… when the bobber dives under with a bell, strike!'],
    bite: ['STEP 3 · STRIKE!', `${tap} NOW to hook it!`],
    fight: ['STEP 4 · REEL BY READING', g.hooked && g.hooked.mood === 'surge'
      ? 'SURGE (red) — let go! Reeling now snaps the line.'
      : 'REST (green) — hold to reel it in.'],
    landed: ['FIRST FISH!', 'That is the whole loop. Sell it in the Shop, chase all 12 species.'],
  };
  const step = steps[g.phase];
  if (!step) return;
  ctx.save();
  const pulse = g.phase === 'bite' ? 1 + Math.abs(Math.sin(g.t * 9)) * 0.05 : 1;
  ctx.translate(W / 2, H - 122);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = g.phase === 'bite' ? 'rgba(146,64,14,0.92)' : 'rgba(8,30,40,0.88)';
  roundRect(ctx, -360, -34, 720, 68, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = 2;
  roundRect(ctx, -360, -34, 720, 68, 14);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText(step[0], 0, -10);
  ctx.fillStyle = '#fff8ea';
  ctx.font = '700 20px Georgia, serif';
  ctx.fillText(step[1], 0, 18);
  ctx.restore();
}

export function drawHint(ctx, g) {
  const hints = g.touch ? {
    aim: 'Touch & hold to charge · release to cast · tap a spot tab to move',
    charging: 'Release to throw — far water holds bigger, rarer fish',
    casting: '…',
    waiting: 'Wait for the dive. Nibbles are liars.',
    bite: 'STRIKE! Tap anywhere!',
    fight: 'Hold to reel in its REST · release through the SURGE',
    landed: 'Tap to cast again · Shop to sell',
  } : {
    aim: 'Hold SPACE / mouse to charge · release to cast · 1/2/3 spot · Q bait · L log · B shop · H help',
    charging: 'Release to throw — far water holds bigger, rarer fish',
    casting: '…',
    waiting: 'Wait for the dive. Nibbles are liars.',
    bite: 'STRIKE! Space / click!',
    fight: 'Hold to reel in its REST · release through the SURGE · never let it go slack',
    landed: 'Space / click to cast again · L logbook · B sell & shop',
  };
  ctx.save();
  ctx.font = '600 15px Georgia, serif';
  ctx.fillStyle = 'rgba(255,243,218,0.85)';
  ctx.textAlign = 'center';
  if (g.messageT <= 0) ctx.fillText(hints[g.phase] ?? '', W / 2, H - 24);
  ctx.restore();
}

// Tension + stamina + mood: the fight, readable at a glance.
export function drawFightHud(ctx, g) {
  const h = g.hooked;
  if (!h) return;
  const x = 340;
  const y = 122;
  const w = 600;
  ctx.save();
  // The whole HUD takes the mood's colour, pulsing on a surge, so the
  // state reads from the corner of the eye before any label does.
  const surgePulse = h.mood === 'surge' ? 0.82 + Math.sin(g.t * 10) * 0.14 : 0.8;
  ctx.fillStyle = h.mood === 'surge' ? `rgba(96,26,16,${surgePulse})`
    : h.mood === 'rest' ? 'rgba(14,52,34,0.82)' : 'rgba(8,30,40,0.8)';
  roundRect(ctx, x - 16, y - 14, w + 32, 142, 14);
  ctx.fill();
  ctx.strokeStyle = h.mood === 'surge' ? '#ff7a5c' : h.mood === 'rest' ? '#8fe3a8' : 'rgba(255,243,218,0.35)';
  ctx.lineWidth = 2;
  roundRect(ctx, x - 16, y - 14, w + 32, 142, 14);
  ctx.stroke();

  const moodText = h.mood === 'surge' ? 'SURGE — ease off!'
    : h.mood === 'pull' ? 'It pulls — short reels'
    : 'REST — reel now!';
  const moodColor = h.mood === 'surge' ? '#ffb59f' : h.mood === 'pull' ? '#ffd166' : '#8fe3a8';
  ctx.font = '700 23px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff3da';
  ctx.fillText(`${h.fish.name} · ${h.kg.toFixed(2)} kg`, x, y + 16);
  ctx.textAlign = 'right';
  ctx.fillStyle = moodColor;
  ctx.fillText(moodText, x + w, y + 16);

  // Tension bar: labelled, with a hatched danger zone before SNAP.
  const snap = lineOf(g).snap;
  const frac = Math.min(1, h.tension / snap);
  ctx.font = '700 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff3da';
  ctx.fillText('LINE TENSION — keep it out of the red', x, y + 42);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, x, y + 48, w, 20, 8);
  ctx.fill();
  ctx.save();
  roundRect(ctx, x, y + 48, w, 20, 8);
  ctx.clip();
  ctx.fillStyle = 'rgba(232,61,46,0.4)';
  ctx.fillRect(x + w * 0.75, y + 48, w * 0.25, 20);
  ctx.strokeStyle = 'rgba(255,220,200,0.55)';
  ctx.lineWidth = 2;
  for (let hx = x + w * 0.75 - 14; hx < x + w; hx += 12) {
    ctx.beginPath(); ctx.moveTo(hx, y + 70); ctx.lineTo(hx + 12, y + 46); ctx.stroke();
  }
  ctx.restore();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7fd08a');
  grad.addColorStop(0.55, '#ffd166');
  grad.addColorStop(0.85, '#ff7a5c');
  grad.addColorStop(1, '#e83d2e');
  ctx.fillStyle = grad;
  if (frac > 0.01) { roundRect(ctx, x, y + 48, w * frac, 20, 8); ctx.fill(); }
  ctx.fillStyle = '#fff';
  ctx.fillRect(x + w - 3, y + 44, 3, 28);
  ctx.font = '700 13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffb59f';
  ctx.fillText('⚠ SNAP', x + w, y + 42);

  // Reel-in progress: how much line is back, dock on the left.
  const progress = Math.min(1, Math.max(0, 1 - h.dist));
  const tired = Math.round((1 - Math.max(0, h.stamina / h.maxStamina)) * 100);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff3da';
  ctx.fillText('REEL-IN PROGRESS — fish to the dock', x, y + 86);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9fd8ef';
  ctx.fillText(`fish ${tired}% tired`, x + w, y + 86);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, x, y + 92, w, 16, 7);
  ctx.fill();
  ctx.fillStyle = '#6fc3df';
  if (progress > 0.01) { roundRect(ctx, x, y + 92, w * progress, 16, 7); ctx.fill(); }
  ctx.font = '700 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff8ea';
  ctx.fillText('⚓ dock', x + 4, y + 122);
  ctx.textAlign = 'right';
  ctx.fillText('far deep 🐟', x + w - 2, y + 122);
  if (h.slackT > 0.25) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff7a5c';
    ctx.font = '700 16px Georgia, serif';
    ctx.fillText('SLACK — hook working loose!', x + w / 2, y + 122);
  }
  ctx.restore();
}

export function drawPowerMeter(ctx, g) {
  if (g.phase !== 'charging') return;
  const x = 440;
  const y = 128;
  const w = 400;
  ctx.save();
  ctx.fillStyle = 'rgba(8,30,40,0.8)';
  roundRect(ctx, x - 14, y - 34, w + 28, 84, 14);
  ctx.fill();
  ctx.fillStyle = '#fff3da';
  ctx.font = '700 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('CAST POWER', x + w / 2, y - 10);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, x, y, w, 22, 9);
  ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7fd08a');
  grad.addColorStop(0.7, '#ffd166');
  grad.addColorStop(1, '#ff7a5c');
  ctx.fillStyle = grad;
  if (g.power > 0.01) { roundRect(ctx, x, y, w * g.power, 22, 9); ctx.fill(); }
  ctx.font = '600 13px Georgia, serif';
  ctx.fillStyle = 'rgba(255,243,218,0.8)';
  ctx.fillText('near shelf', x + 44, y + 42);
  ctx.fillText('open water', x + w / 2, y + 42);
  ctx.fillText('far deep', x + w - 40, y + 42);
  ctx.restore();
}

export function drawCatchCard(ctx, g) {
  const c = g.landed;
  if (!c) return;
  const x = 390;
  const y = 150;
  const w = 500;
  const h = 300;
  ctx.save();
  ctx.fillStyle = '#f6ead2';
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = '#b98d54';
  ctx.lineWidth = 3;
  roundRect(ctx, x + 7, y + 7, w - 14, h - 14, 14);
  ctx.stroke();
  ctx.fillStyle = '#4a3421';
  ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(c.perfect ? 'PERFECT HOOK · CAUGHT!' : 'CAUGHT!', x + w / 2, y + 40);
  ctx.font = '700 38px Georgia, serif';
  ctx.fillText(c.fish.name, x + w / 2, y + 84);
  // The eel's S-curve rides high, so it sits lower on the card,
  // clear of its name.
  const fishY = c.fish.form === 'eel' ? y + 180 : y + 152;
  drawFish(ctx, c.fish, x + w / 2, fishY, Math.min(238, c.fish.len * 2.1), 1, g.t * 6);
  ctx.font = '700 24px Georgia, serif';
  ctx.fillStyle = '#2e6f73';
  ctx.fillText(`${c.kg.toFixed(2)} kg · worth ${c.value} coins`, x + w / 2, y + 228);
  ctx.font = 'italic 600 17px Georgia, serif';
  ctx.fillStyle = '#6d5230';
  ctx.fillText(c.fish.note, x + w / 2, y + 256);
  ctx.font = '600 15px Georgia, serif';
  ctx.fillText(`Catch #${g.caught} · basket now ${g.basket.length} fish (${basketValue(g)}c) · space to cast again`,
    x + w / 2, y + 282);
  ctx.restore();
}

export function drawLogbook(ctx, g) {
  drawPanel(ctx, 190, 60, 900, 684, 'Logbook — what the lake has given');
  ctx.save();
  ctx.textAlign = 'left';
  const found = Object.keys(g.log).length;
  ctx.font = '700 18px Georgia, serif';
  ctx.fillStyle = '#2e6f73';
  ctx.fillText(`Species found ${found} / ${SPECIES.length} · caught ${g.caught} · perfect hooks ${g.perfectHooks} · escaped ${g.escaped} · snapped ${g.snapped}`,
    232, 138);
  SPECIES.forEach((fish, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 232 + col * 448;
    const y = 154 + row * 76;
    const rec = g.log[fish.id];
    ctx.fillStyle = rec ? 'rgba(255,255,255,0.55)' : 'rgba(120,100,70,0.14)';
    roundRect(ctx, x, y, 428, 66, 10);
    ctx.fill();
    if (rec) {
      drawFish(ctx, fish, x + 66, y + 33, Math.min(fish.long ? 82 : 104, fish.len * 0.85), 1, g.t * 4 + i);
      ctx.fillStyle = '#4a3421';
      ctx.font = '700 18px Georgia, serif';
      ctx.fillText(fish.name, x + 132, y + 28);
      ctx.font = '600 15px Georgia, serif';
      ctx.fillStyle = '#6d5230';
      ctx.fillText(`×${rec.count} · best ${rec.bestKg.toFixed(2)} kg · ~${fish.price}c`, x + 132, y + 52);
    } else {
      ctx.fillStyle = 'rgba(74,52,33,0.55)';
      ctx.font = '700 30px Georgia, serif';
      ctx.fillText('?', x + 52, y + 44);
      ctx.font = '700 17px Georgia, serif';
      ctx.fillText('Not yet caught', x + 132, y + 28);
      ctx.font = 'italic 600 14px Georgia, serif';
      const hint = bestHint(fish);
      ctx.fillText(hint, x + 132, y + 52);
    }
  });
  ctx.font = '600 15px Georgia, serif';
  ctx.fillStyle = '#6d5230';
  ctx.textAlign = 'center';
  ctx.fillText('L or Esc to close · hints name the spot, hour and bait each shadow prefers', W / 2, 720);
  ctx.restore();
}

function bestHint(fish) {
  const spot = Object.entries(fish.spot).sort((a, b) => b[1] - a[1])[0][0];
  const hour = Object.entries(fish.hour).sort((a, b) => b[1] - a[1])[0][0];
  const bait = Object.entries(fish.bait).sort((a, b) => b[1] - a[1])[0][0];
  const spotName = SPOTS.find((s) => s.id === spot).name;
  const baitName = BAITS.find((b) => b.id === bait).name;
  return `Try ${spotName}, ${hour}, on ${baitName}.`;
}

export function drawShop(ctx, g) {
  drawPanel(ctx, 240, 60, 800, 684, 'The Pier Shop — sell the day, buy the edge');
  ctx.save();
  ctx.textAlign = 'left';
  ctx.font = '700 19px Georgia, serif';
  ctx.fillStyle = '#2e6f73';
  ctx.fillText(`Coins ${g.coins} · basket ${g.basket.length} fish worth ${basketValue(g)}c · day worth ${g.dayValue + basketValue(g)}c`,
    282, 132);
  ctx.font = 'italic 600 14px Georgia, serif';
  ctx.fillStyle = '#6d5230';
  ctx.fillText('Coins = money in hand to spend · Basket = fish caught, not sold yet · Day worth = all you have earned today',
    282, 154);
  drawButton(ctx, 282, 164, 716, 40, g.basket.length
    ? `SELL THE BASKET — ${basketValue(g)} coins`
    : 'Basket empty — catch something first', 'sell',
  { fill: g.basket.length ? '#c9852e' : '#9aa5a0', font: '700 19px Georgia, serif' });

  let y = 230;
  ctx.fillStyle = '#4a3421';
  ctx.font = '700 18px Georgia, serif';
  ctx.fillText('BAIT — button shows how many you get and the price', 282, y);
  y += 4;
  for (const bait of BAITS) {
    y += 38;
    ctx.font = '700 16px Georgia, serif';
    ctx.fillStyle = '#4a3421';
    ctx.fillText(`${bait.name} ×${g.baitBag[bait.id] ?? 0}`, 282, y);
    ctx.font = 'italic 600 14px Georgia, serif';
    ctx.fillStyle = '#6d5230';
    ctx.fillText(bait.blurb, 470, y);
    drawButton(ctx, 888, y - 24, 110, 34,
      bait.id === 'spinner' ? `+1 lure · ${bait.price}c` : `+5 · ${bait.price}c`,
      `bait:${bait.id}`, { disabled: g.coins < bait.price });
  }

  y += 34;
  ctx.fillStyle = '#4a3421';
  ctx.font = '700 18px Georgia, serif';
  ctx.fillText('RODS — cast farther, forgive tension', 282, y);
  for (const rod of RODS) {
    y += 38;
    const owned = g.ownedRods.includes(rod.id);
    const equipped = g.rodId === rod.id;
    ctx.font = '700 16px Georgia, serif';
    ctx.fillStyle = '#4a3421';
    ctx.fillText(rod.name, 282, y);
    ctx.font = 'italic 600 14px Georgia, serif';
    ctx.fillStyle = '#6d5230';
    ctx.fillText(rod.blurb, 470, y);
    drawButton(ctx, 900, y - 24, 98, 34,
      equipped ? 'IN HAND' : owned ? 'USE' : `${rod.price}c`, `rod:${rod.id}`,
      { fill: equipped ? '#7a9a5e' : '#2e6f73', disabled: !owned && g.coins < rod.price });
  }

  y += 34;
  ctx.fillStyle = '#4a3421';
  ctx.font = '700 18px Georgia, serif';
  ctx.fillText('LINE — how much surge you can bully', 282, y);
  for (const line of LINES) {
    y += 38;
    const owned = g.ownedLines.includes(line.id);
    const equipped = g.lineId === line.id;
    ctx.font = '700 16px Georgia, serif';
    ctx.fillStyle = '#4a3421';
    ctx.fillText(line.name, 282, y);
    ctx.font = 'italic 600 14px Georgia, serif';
    ctx.fillStyle = '#6d5230';
    ctx.fillText(line.blurb, 470, y);
    drawButton(ctx, 900, y - 24, 98, 34,
      equipped ? 'SPOOLED' : owned ? 'USE' : `${line.price}c`, `line:${line.id}`,
      { fill: equipped ? '#7a9a5e' : '#2e6f73', disabled: !owned && g.coins < line.price });
  }
  ctx.font = '600 15px Georgia, serif';
  ctx.fillStyle = '#6d5230';
  ctx.textAlign = 'center';
  ctx.fillText('B or Esc to close', W / 2, 724);
  ctx.restore();
}

export function drawHelp(ctx, g) {
  drawPanel(ctx, 300, 110, 680, 560, 'How to fish Lantern Tide');
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#4a3421';
  ctx.font = '600 18px Georgia, serif';
  const lines = [
    'CAST — hold SPACE or mouse, release to throw.',
    '  Far casts reach deep, rare fish; wind drifts the bobber.',
    '',
    'WAIT — shadows gather. Nibbles dip the bobber a little;',
    '  the real bite drags it under with a bell. Strike then,',
    '  fast, for a perfect hook and a longer first window.',
    '',
    'FIGHT — hold to reel while the fish RESTS (green).',
    '  Release through its SURGE (red) or the line snaps.',
    '  Let it go slack while it pulls and the hook shakes loose.',
    '',
    'CHOOSE — 1/2/3 spots, Q bait. Species keep hours:',
    '  dawn and dusk feed, night belongs to eels and tetras.',
    '  Every five casts the light turns to the next hour.',
    '',
    'EARN — L logbook, B shop: sell the basket, buy bait,',
    '  rods that cast farther and line that holds a surge.',
    '  Find all 12 species. Old Grandfather is out there.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 356, 176 + i * 27));
  ctx.textAlign = 'center';
  ctx.font = '600 15px Georgia, serif';
  ctx.fillStyle = '#6d5230';
  ctx.fillText('H or Esc to close · M mute', W / 2, 640);
  ctx.restore();
  void g;
}
