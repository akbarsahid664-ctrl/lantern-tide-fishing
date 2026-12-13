// Lantern Tide's rules: a day on the pier. Cast, wait, read the bite,
// then fight the fish by reeling in its rest windows and easing off its
// surges. The basket fills, the logbook remembers, the shop sells gear.

import { makeRng } from './rng.js';
import { SPOTS, HOURS, BAITS, RODS, LINES, biteWeights, speciesById } from './species.js';
import { fishSize } from './fish-art.js';
import { sfx } from './audio.js';

export const W = 1280;
export const H = 800;
export const SURFACE = 300;          // y of the waterline
export const DOCK_X = 210;           // where the angler stands
export const ROD_TIP = { x: 318, y: 168 };

export function newGame(seed) {
  const rng = makeRng(seed);
  const game = {
    rng, seed, t: 0,
    phase: 'aim',            // aim | charging | casting | waiting | bite | fight | landed
    panel: null,             // null | log | shop | help
    spot: 2,                 // start at Lantern Pier, dusk coming on
    hour: 2,                 // dusk
    castsThisHour: 0,
    wind: rng.range(-1, 1),
    coins: 46,
    baitId: 'worm',
    baitBag: { worm: 12, corn: 4, grub: 2, spinner: 0 },
    rodId: 'bamboo',
    lineId: 'twine',
    ownedRods: ['bamboo'],
    ownedLines: ['twine'],
    basket: [],              // {fishId, kg, value}
    log: {},                 // fishId -> {count, bestKg}
    caught: 0,
    bestValue: 0,
    dayValue: 0,             // everything the day has earned so far
    message: 'Hold to charge a cast, release to throw. Far water, big secrets.',
    messageT: 6,
    power: 0,
    aimX: 860,
    bobber: null,            // {x, y, vx, vy, zone}
    shadows: [],
    nibbleAt: 0,
    biteAt: 0,
    biteWindow: 0,
    hooked: null,            // the fish on the line, see hookFish
    landed: null,            // catch card data
    particles: [],
    ripples: [],
    toast: null,
    perfectHooks: 0,
    escaped: 0,
    snapped: 0,
    touch: false,            // set by main.js on coarse-pointer devices
    shake: 0,                // screen-shake seconds left (surge, snap, land)
  };
  stockShadows(game);
  return game;
}

export const spotOf = (g) => SPOTS[g.spot];
export const hourOf = (g) => HOURS[g.hour];
export const rodOf = (g) => RODS.find((r) => r.id === g.rodId);
export const lineOf = (g) => LINES.find((l) => l.id === g.lineId);
export const baitOf = (g) => BAITS.find((b) => b.id === g.baitId);
export const basketValue = (g) => g.basket.reduce((sum, c) => sum + c.value, 0);

// Ambient fish shadows drifting under the surface, re-stocked per spot.
export function stockShadows(g) {
  g.shadows = [];
  const rows = biteWeights(spotOf(g).id, hourOf(g).id, g.baitId, 0.55);
  for (let i = 0; i < 4; i++) {
    const { fish } = g.rng.weighted(rows);
    const kg = g.rng.range(fish.kg[0], fish.kg[1]);
    // Spread the shadows out: no two stacked in the same patch.
    let sx = g.rng.range(400, 1200);
    let sdepth = Math.min(0.95, Math.max(0.12, fish.depth + g.rng.range(-0.15, 0.15)));
    for (let tries = 0; tries < 8; tries++) {
      const clash = g.shadows.some((o) => Math.abs(o.x - sx) < 270 && Math.abs(o.depth - sdepth) < 0.22);
      if (!clash) break;
      sx = g.rng.range(400, 1200);
      sdepth = Math.min(0.95, Math.max(0.12, fish.depth + g.rng.range(-0.2, 0.2)));
    }
    g.shadows.push({
      fish, kg,
      x: sx,
      depth: sdepth,
      dir: g.rng.chance(0.5) ? 1 : -1,
      speed: g.rng.range(14, 34),
      phase: g.rng.range(0, Math.PI * 2),
    });
  }
}

export function showMessage(g, text, seconds = 4) {
  g.message = text;
  g.messageT = seconds;
}

export function changeSpot(g, index) {
  if (g.phase !== 'aim' && g.phase !== 'landed') return;
  g.spot = ((index % SPOTS.length) + SPOTS.length) % SPOTS.length;
  g.wind = g.rng.range(-1, 1);
  stockShadows(g);
  showMessage(g, `${spotOf(g).name} — ${spotOf(g).blurb}`);
}

export function advanceHour(g) {
  g.hour = (g.hour + 1) % HOURS.length;
  g.castsThisHour = 0;
  stockShadows(g);
  showMessage(g, `The light turns: ${hourOf(g).name}. Different mouths wake.`, 5);
}

// ---- casting -----------------------------------------------------------

export function beginCharge(g) {
  if (g.phase !== 'aim' || g.panel) return false;
  if (g.baitId !== 'spinner' && (g.baitBag[g.baitId] ?? 0) <= 0) {
    showMessage(g, `Out of ${baitOf(g).name}! Buy more in the shop (B), or switch bait (Q).`);
    sfx.denied();
    return false;
  }
  if (g.baitId === 'spinner' && (g.baitBag.spinner ?? 0) <= 0) {
    showMessage(g, 'No spinner lure yet — the shop (B) sells one, and it is reusable.');
    sfx.denied();
    return false;
  }
  g.phase = 'charging';
  g.power = 0;
  return true;
}

export function releaseCast(g) {
  if (g.phase !== 'charging') return;
  const rod = rodOf(g);
  const reach = (0.25 + g.power * 0.75) * rod.cast;
  const targetX = Math.min(1230, DOCK_X + 240 + reach * 760 + g.wind * 46 * g.power);
  const flight = 0.85 + g.power * 0.5;
  g.bobber = {
    x: ROD_TIP.x, y: ROD_TIP.y,
    vx: (targetX - ROD_TIP.x) / flight,
    vy: -330 - g.power * 190,
    zone: Math.min(1, Math.max(0, (targetX - 430) / 800)),
    landed: false,
  };
  g.phase = 'casting';
  if (g.baitId !== 'spinner') g.baitBag[g.baitId] -= 1;
  sfx.cast();
}

// ---- waiting and the bite ----------------------------------------------

function scheduleBite(g) {
  const zone = g.bobber.zone;
  const rows = biteWeights(spotOf(g).id, hourOf(g).id, g.baitId, zone);
  const { fish } = g.rng.weighted(rows);
  const kg = g.rng.range(fish.kg[0], fish.kg[1]) * (0.8 + zone * 0.45);
  g.pending = { fish, kg: Math.min(fish.kg[1] * 1.15, kg) };
  // Far, deep, rare water takes patience; shallows answer quickly.
  // A first-ever cast answers fast, so a new angler hooks a fish
  // inside their first minute and learns the loop by doing it.
  const firstCast = g.caught === 0;
  g.biteAt = g.t + (firstCast
    ? g.rng.range(1.6, 2.6)
    : g.rng.range(2.2, 4.6) + zone * 2.4 + (fish.price > 40 ? 1.6 : 0));
  g.nibbleAt = g.t + g.rng.range(0.9, 1.8);
  g.nibblesLeft = firstCast ? 1 : g.rng.int(1, 3);
}

export function pressAction(g) {
  // One button does the moment's job: hook on the bite, or reel in a fight.
  if (g.phase === 'bite') return hookFish(g);
  if (g.phase === 'waiting') {
    // Struck at a nibble: the fish spooks, the cast is wasted.
    showMessage(g, 'Too eager — that was only a nibble. The shadow melts away.');
    spawnSplash(g, g.bobber.x, SURFACE, 10);
    endCast(g);
    return;
  }
  if (g.phase === 'landed') { g.phase = 'aim'; g.landed = null; }
}

function hookFish(g) {
  const { fish, kg } = g.pending;
  const reaction = g.biteWindow; // seconds left when you struck
  const perfect = reaction > 0.55;
  if (perfect) g.perfectHooks += 1;
  const size = fishSize(fish, kg);
  g.hooked = {
    fish, kg, size,
    x: g.bobber.x, depth: Math.min(0.92, fish.depth + 0.1),
    dist: g.bobber.zone,           // 1 far .. 0 at the dock
    // The first fish of the day tires sooner: onboarding, not charity.
    stamina: (55 + fish.temper.strength * 65 + kg * 6) * (g.caught === 0 ? 0.65 : 1),
    maxStamina: (55 + fish.temper.strength * 65 + kg * 6) * (g.caught === 0 ? 0.65 : 1),
    tension: 34,
    mood: 'rest', moodT: perfect ? 1.6 : 0.9,   // a perfect hook buys a window
    slackT: 0, dir: -1, phase: g.rng.range(0, 6),
    perfect,
  };
  g.phase = 'fight';
  g.bobber = null;
  showMessage(g, perfect
    ? `Perfect hook! ${fish.name} — reel while it rests, ease off its surge!`
    : `Hooked! ${fish.name} on the line — watch its mood, not just the meter.`, 5);
  spawnSplash(g, g.hooked.x, SURFACE, 16);
  sfx.hook();
}

// ---- the fight -----------------------------------------------------------
// Reading, not mashing: reeling during REST gains ground cheaply, reeling
// into a SURGE spikes tension toward the snap point, and letting the line
// go slack while it PULLS lets the hook work loose.

export function updateFight(g, dt, reeling) {
  const h = g.hooked;
  const rod = rodOf(g);
  const line = lineOf(g);
  h.moodT -= dt;
  if (h.moodT <= 0) {
    const tired = 1 - h.stamina / h.maxStamina;
    const restChance = Math.min(0.75, h.fish.temper.rest + tired * 0.35);
    const roll = g.rng.next();
    h.mood = roll < restChance ? 'rest' : roll < restChance + 0.38 ? 'pull' : 'surge';
    h.moodT = h.mood === 'surge' ? g.rng.range(0.9, 1.7) : g.rng.range(1.1, 2.2);
    if (h.mood === 'surge') { sfx.surge(); spawnSplash(g, h.x, SURFACE, 12); g.shake = Math.max(g.shake, 0.35); }
    if (h.mood === 'rest') sfx.rest();
  }

  const surgePower = h.fish.temper.surge * (0.55 + h.stamina / h.maxStamina * 0.65);
  if (reeling) {
    const gain = h.mood === 'rest' ? 0.085 : h.mood === 'pull' ? 0.045 : 0.012;
    h.dist -= gain * dt * (0.8 + rod.give * 0.25);
    h.stamina -= dt * (h.mood === 'rest' ? 13 : 7);
    const load = h.mood === 'surge' ? 46 * surgePower : h.mood === 'pull' ? 20 : 8;
    h.tension += (load / rod.give) * dt;
    if (g.rng.chance(dt * 14)) sfx.reel();
  } else {
    h.tension -= 42 * dt;
    if (h.mood === 'surge') h.dist += 0.055 * surgePower * dt;   // it takes line
    if (h.mood === 'pull') h.dist += 0.02 * dt;
    h.stamina -= dt * 1.6;                                       // it still tires
  }
  h.dist = Math.min(1.05, Math.max(0, h.dist));
  h.tension = Math.max(0, h.tension);
  h.x = 430 + h.dist * 800;
  h.depth += ((h.mood === 'surge' ? 0.9 : h.fish.depth) - h.depth) * dt * 1.6;

  // Slack line while it pulls: the hook shakes loose.
  if (h.tension < 9 && h.mood !== 'rest') {
    h.slackT += dt;
    if (h.slackT > 1.5) return loseFish(g, 'slack');
  } else {
    h.slackT = Math.max(0, h.slackT - dt * 2);
  }
  if (h.tension >= line.snap) return loseFish(g, 'snap');
  if (h.dist <= 0.02 || h.stamina <= 0) return landFish(g);
  return null;
}

function landFish(g) {
  const h = g.hooked;
  const value = Math.max(1, Math.round(h.fish.price * (0.55 + h.kg / Math.max(0.1, h.fish.kg[1]))));
  const entry = { fishId: h.fish.id, kg: Math.round(h.kg * 100) / 100, value };
  g.basket.push(entry);
  g.caught += 1;
  g.bestValue = Math.max(g.bestValue, value);
  const rec = g.log[h.fish.id] ?? { count: 0, bestKg: 0 };
  rec.count += 1;
  rec.bestKg = Math.max(rec.bestKg, entry.kg);
  g.log[h.fish.id] = rec;
  g.landed = { ...entry, fish: h.fish, perfect: h.perfect, isRecord: entry.kg >= rec.bestKg && rec.count > 1 };
  g.hooked = null;
  g.phase = 'landed';
  g.shake = Math.max(g.shake, 0.25);
  spawnSplash(g, DOCK_X + 150, SURFACE, 30);
  sfx.landed(value >= 40);
  showMessage(g, `${h.fish.name}, ${entry.kg.toFixed(2)} kg — worth ${value} coins. Catch #${g.caught} in the basket.`, 6);
}

function loseFish(g, why) {
  const name = g.hooked.fish.name;
  if (why === 'snap') {
    g.snapped += 1;
    sfx.snap();
    showMessage(g, `The line snaps! The ${name} keeps the ${baitOf(g).name}. Ease off a surge.`, 5);
    if (g.baitId === 'spinner') g.baitBag.spinner = Math.max(0, g.baitBag.spinner - 1);
  } else {
    g.escaped += 1;
    sfx.spawnSplash();
    showMessage(g, `Slack line — the ${name} shakes the hook loose and is gone.`, 5);
  }
  spawnSplash(g, g.hooked.x, SURFACE, 18);
  g.shake = Math.max(g.shake, 0.4);
  g.hooked = null;
  endCast(g);
}

function endCast(g) {
  g.bobber = null;
  g.pending = null;
  g.phase = 'aim';
  g.castsThisHour += 1;
  if (g.castsThisHour >= 5) advanceHour(g);
  stockShadows(g);
}

// ---- shop ----------------------------------------------------------------

export function sellBasket(g) {
  const value = basketValue(g);
  if (value <= 0) { showMessage(g, 'The basket is empty — the lake owes you nothing yet.'); return 0; }
  g.coins += value;
  g.dayValue += value;
  g.basket = [];
  sfx.coin();
  showMessage(g, `Sold the catch for ${value} coins. The day is worth ${g.dayValue} so far.`, 5);
  return value;
}

export function buyBait(g, baitId) {
  const bait = BAITS.find((b) => b.id === baitId);
  if (g.coins < bait.price) { sfx.denied(); showMessage(g, `Not enough coins for ${bait.name}. Sell fish first.`); return false; }
  g.coins -= bait.price;
  g.baitBag[baitId] = (g.baitBag[baitId] ?? 0) + (baitId === 'spinner' ? 1 : 5);
  sfx.coin();
  showMessage(g, baitId === 'spinner' ? 'Spinner lure bought — reusable until a snap takes it.' : `Bought 5 × ${bait.name}.`);
  return true;
}

export function buyRod(g, rodId) {
  const rod = RODS.find((r) => r.id === rodId);
  if (g.ownedRods.includes(rodId)) { g.rodId = rodId; showMessage(g, `${rod.name} in hand.`); return true; }
  if (g.coins < rod.price) { sfx.denied(); showMessage(g, `${rod.name} costs ${rod.price} coins.`); return false; }
  g.coins -= rod.price;
  g.ownedRods.push(rodId);
  g.rodId = rodId;
  sfx.coin();
  showMessage(g, `${rod.name} bought and in hand. ${rod.blurb}`);
  return true;
}

export function buyLine(g, lineId) {
  const line = LINES.find((l) => l.id === lineId);
  if (g.ownedLines.includes(lineId)) { g.lineId = lineId; showMessage(g, `${line.name} spooled on.`); return true; }
  if (g.coins < line.price) { sfx.denied(); showMessage(g, `${line.name} costs ${line.price} coins.`); return false; }
  g.coins -= line.price;
  g.ownedLines.push(lineId);
  g.lineId = lineId;
  sfx.coin();
  showMessage(g, `${line.name} bought. ${line.blurb}`);
  return true;
}

export function cycleBait(g) {
  const order = BAITS.map((b) => b.id);
  let i = order.indexOf(g.baitId);
  for (let step = 0; step < order.length; step++) {
    i = (i + 1) % order.length;
    if ((g.baitBag[order[i]] ?? 0) > 0) break;
  }
  g.baitId = order[i];
  showMessage(g, `Bait: ${baitOf(g).name} (${g.baitBag[g.baitId] ?? 0} left). ${baitOf(g).blurb}`);
  stockShadows(g);
}

// ---- particles -------------------------------------------------------------

export function spawnSplash(g, x, y, count) {
  for (let i = 0; i < count; i++) {
    g.particles.push({
      x, y, vx: g.rng.range(-70, 70), vy: g.rng.range(-190, -40),
      life: g.rng.range(0.35, 0.8), size: g.rng.range(1.5, 3.6),
    });
  }
  g.ripples.push({ x, y: SURFACE + 4, r: 6, life: 1 });
}

// ---- per-frame update -------------------------------------------------------

export function update(g, dt, input) {
  g.t += dt;
  if (g.shake > 0) g.shake = Math.max(0, g.shake - dt);
  if (g.messageT > 0) g.messageT -= dt;

  for (const s of g.shadows) {
    s.x += s.dir * s.speed * dt;
    if (s.x > 1250) s.dir = -1;
    if (s.x < 360) s.dir = 1;
    // A waiting bobber draws the nearest shadow in — the tell before the bite.
    if (g.phase === 'waiting' && g.bobber && Math.abs(s.x - g.bobber.x) < 260) {
      s.x += Math.sign(g.bobber.x - s.x) * 26 * dt;
    }
  }
  g.particles = g.particles.filter((p) => (p.life -= dt) > 0);
  for (const p of g.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; }
  g.ripples = g.ripples.filter((r) => (r.life -= dt * 0.7) > 0);
  for (const r of g.ripples) r.r += 46 * dt;

  if (g.phase === 'charging') {
    g.power = Math.min(1, g.power + dt * 0.85);
  } else if (g.phase === 'casting' && g.bobber) {
    const b = g.bobber;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.vy += 640 * dt;
    if (b.y >= SURFACE && b.vy > 0) {
      b.y = SURFACE;
      g.phase = 'waiting';
      spawnSplash(g, b.x, SURFACE, 26);
      g.ripples.push({ x: b.x, y: SURFACE + 4, r: 12, life: 1.2 });
      sfx.plop();
      scheduleBite(g);
      const zoneName = b.zone < 0.33 ? 'the near shelf' : b.zone < 0.7 ? 'open water' : 'the far deep';
      showMessage(g, `Bobber down in ${zoneName}. Watch it — nibbles lie, the dive tells.`, 4);
    }
  } else if (g.phase === 'waiting') {
    if (g.t >= g.nibbleAt && g.nibblesLeft > 0) {
      g.nibblesLeft -= 1;
      g.nibbleAt = g.t + g.rng.range(0.8, 1.6);
      g.bobber.dip = 0.28;
      g.ripples.push({ x: g.bobber.x, y: SURFACE + 4, r: 4, life: 0.8 });
      sfx.nibble();
    }
    if (g.bobber.dip > 0) g.bobber.dip -= dt;
    if (g.t >= g.biteAt) {
      g.phase = 'bite';
      g.biteWindow = 0.95;
      spawnSplash(g, g.bobber.x, SURFACE, 10);
      sfx.bite();
      showMessage(g, 'IT DIVES — strike now!', 1.2);
    }
  } else if (g.phase === 'bite') {
    g.biteWindow -= dt;
    if (g.biteWindow <= 0) {
      showMessage(g, 'Gone. The bobber pops back up, innocent as ever.');
      endCast(g);
    }
  } else if (g.phase === 'fight') {
    updateFight(g, dt, input.reeling);
  }
}

export { speciesById };
