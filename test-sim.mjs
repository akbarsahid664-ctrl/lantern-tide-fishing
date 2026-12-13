// Headless balance check: a bot that casts, strikes on the dive and
// reels by reading the fish's mood. Run: node test-sim.mjs
import { newGame, update, beginCharge, releaseCast, pressAction, changeSpot } from './game/src/state.js';

let landed = 0;
let lost = 0;
let casts = 0;
const species = {};
for (let seed = 1; seed <= 40; seed++) {
  const g = newGame(seed * 131);
  g.baitBag = { worm: 999, corn: 999, grub: 999, spinner: 9 };
  changeSpot(g, seed % 3);
  g.baitId = ['worm', 'corn', 'grub', 'spinner'][seed % 4];
  for (let c = 0; c < 25; c++) {
    casts++;
    if (!beginCharge(g)) break;
    g.power = 0.35 + ((seed * 7 + c * 13) % 60) / 100;
    releaseCast(g);
    let guard = 0;
    while (g.phase !== 'aim' && g.phase !== 'landed' && guard++ < 4000) {
      const dt = 1 / 30;
      if (g.phase === 'bite') pressAction(g);
      const reeling = g.phase === 'fight' && g.hooked
        && (g.hooked.mood === 'rest' || (g.hooked.mood === 'pull' && g.hooked.tension < 55));
      update(g, dt, { reeling });
    }
    if (g.phase === 'landed') {
      landed++;
      species[g.landed.fish.id] = (species[g.landed.fish.id] ?? 0) + 1;
      pressAction(g);
    } else {
      lost++;
    }
  }
}
console.log(`casts=${casts} landed=${landed} lost=${lost} rate=${(landed / casts).toFixed(3)}`);
console.log('species', species);
