// Screenshot scenes (?shot=cover|bite|shop|landed&seed=7): real game
// states arranged so each frame shows a different promise of the game —
// the fight, the bite, the day's worth, and the catch itself.

import { SURFACE, stockShadows, showMessage } from './state.js';
import { speciesById } from './species.js';
import { fishSize } from './fish-art.js';

function seedBasket(g, rows) {
  g.basket = rows.map(([id, kg, value]) => ({ fishId: id, kg, value }));
  g.caught = rows.length + 4;
  g.dayValue = 118;
  for (const [id, kg] of rows) {
    const rec = g.log[id] ?? { count: 0, bestKg: 0 };
    rec.count += 2;
    rec.bestKg = Math.max(rec.bestKg, kg);
    g.log[id] = rec;
  }
}

export function applyShot(g, name) {
  if (name === 'cover') {
    // Mid-fight at dusk: a thorn pike surging, line red, basket counted.
    g.spot = 1; g.hour = 2; g.baitId = 'spinner';
    g.baitBag.spinner = 1;
    g.coins = 86;
    seedBasket(g, [['perch', 0.72, 9], ['carp', 2.4, 17], ['bass', 1.9, 24]]);
    stockShadows(g);
    const fish = speciesById('pike');
    g.phase = 'fight';
    g.hooked = {
      fish, kg: 4.62, size: fishSize(fish, 4.62), x: 880, depth: 0.52,
      dist: 0.56, stamina: 62, maxStamina: 118, tension: 74,
      mood: 'surge', moodT: 1.2, slackT: 0, dir: 1, phase: 1.4, perfect: true,
    };
    showMessage(g, 'SURGE — ease off the reel, let it run, then take the line back.', 99);
  } else if (name === 'bite') {
    // The dive at dawn in the shallows, koi rising to the bobber.
    g.spot = 0; g.hour = 0; g.baitId = 'corn';
    g.coins = 63;
    seedBasket(g, [['minnow', 0.14, 3], ['perch', 0.55, 8]]);
    stockShadows(g);
    g.phase = 'bite';
    g.biteWindow = 0.8;
    g.bobber = { x: 872, y: SURFACE, zone: 0.55, dip: 0 };
    const fish = speciesById('koi');
    g.pending = { fish, kg: 2.7 };
    showMessage(g, 'IT DIVES — strike now!', 99);
  } else if (name === 'shop') {
    // The day's worth: basket sold into gear, logbook filling behind it.
    g.spot = 2; g.hour = 2; g.baitId = 'grub';
    g.coins = 142;
    g.rodId = 'willow'; g.ownedRods.push('willow');
    g.lineId = 'silk'; g.ownedLines.push('silk');
    seedBasket(g, [['tetra', 0.2, 17], ['gourami', 1.1, 24], ['mudcat', 2.1, 18], ['koi', 2.2, 38]]);
    g.log.eel = { count: 1, bestKg: 1.84 };
    g.log.pike = { count: 1, bestKg: 3.9 };
    g.log.dace = { count: 3, bestKg: 0.48 };
    stockShadows(g);
    g.panel = 'shop';
    showMessage(g, 'Sell the basket, buy the edge.', 99);
  } else if (name === 'landed') {
    // Night at the lantern pier: the moon eel, landed and glowing.
    g.spot = 2; g.hour = 3; g.baitId = 'grub';
    g.coins = 97;
    seedBasket(g, [['tetra', 0.18, 16], ['mudcat', 1.7, 15]]);
    stockShadows(g);
    const fish = speciesById('eel');
    g.phase = 'landed';
    g.landed = { fishId: 'eel', fish, kg: 2.46, value: 51, perfect: true, isRecord: true };
    g.basket.push({ fishId: 'eel', kg: 2.46, value: 51 });
    g.caught += 1;
    g.log.eel = { count: 1, bestKg: 2.46 };
    showMessage(g, 'Moon Eel, 2.46 kg — worth 51 coins. The lanterns approve.', 99);
  } else if (name === 'log') {
    g.spot = 2; g.hour = 2;
    g.coins = 88;
    seedBasket(g, [['perch', 0.72, 9], ['koi', 2.2, 38], ['tetra', 0.2, 17]]);
    g.log.eel = { count: 1, bestKg: 1.84 };
    g.log.bass = { count: 2, bestKg: 2.6 };
    g.log.dace = { count: 3, bestKg: 0.48 };
    g.log.mudcat = { count: 2, bestKg: 2.1 };
    stockShadows(g);
    g.panel = 'log';
    showMessage(g, 'Seven species found. Five shadows still unnamed.', 99);
  }
  return g;
}
