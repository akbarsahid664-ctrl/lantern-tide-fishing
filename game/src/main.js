// Lantern Tide entry point: build the day, wire input, run the frame
// loop at a fixed logical size, and honour ?shot= scenes for screenshots.

import { newGame, update } from './state.js';
import { render } from './render.js';
import { makeInput } from './input.js';
import { applyShot } from './shots.js';
import { seedFromQuery } from './rng.js';

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const game = newGame(seedFromQuery(location.search));
game.touch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
const shot = params.get('shot');
if (shot) applyShot(game, shot);

const input = makeInput(canvas, game);

// Letterbox the 1280x800 lake into whatever window it is given.
function fitCanvas() {
  const scale = Math.min(innerWidth / canvas.width, innerHeight / canvas.height);
  canvas.style.width = `${Math.floor(canvas.width * scale)}px`;
  canvas.style.height = `${Math.floor(canvas.height * scale)}px`;
  canvas.style.left = `${Math.floor((innerWidth - canvas.width * scale) / 2)}px`;
  canvas.style.top = `${Math.floor((innerHeight - canvas.height * scale) / 2)}px`;
  canvas.style.position = 'fixed';
}
addEventListener('resize', fitCanvas);
fitCanvas();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  // Screenshot scenes hold still so the frame is the arranged moment.
  if (!shot) update(game, dt, input);
  else game.t += dt * 0.25;
  render(ctx, game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
