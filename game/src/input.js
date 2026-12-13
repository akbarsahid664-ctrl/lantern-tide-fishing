// Keyboard and mouse, one button doing the moment's job: hold to charge
// and to reel, tap to strike. Panels and tabs are clickable; every key
// the hint bar names works from anywhere it makes sense.

import {
  beginCharge, releaseCast, pressAction, changeSpot, cycleBait,
  sellBasket, buyBait, buyRod, buyLine, showMessage,
} from './state.js';
import { hits } from './panels.js';
import { setMuted, isMuted } from './audio.js';

export function makeInput(canvas, game) {
  const input = { reeling: false, held: false };
  const status = document.getElementById('status');

  function announce() {
    if (status) status.textContent = game.message;
  }

  function pressDown() {
    if (game.panel) return;
    input.held = true;
    if (game.phase === 'aim') beginCharge(game);
    else if (game.phase === 'bite' || game.phase === 'waiting' || game.phase === 'landed') pressAction(game);
    input.reeling = game.phase === 'fight';
    announce();
  }

  function pressUp() {
    input.held = false;
    input.reeling = false;
    if (game.phase === 'charging') releaseCast(game);
    announce();
  }

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  function runAction(action) {
    const [kind, arg] = action.split(':');
    if (kind === 'panel') game.panel = game.panel === arg ? null : arg;
    else if (kind === 'mute') {
      setMuted(!isMuted());
      showMessage(game, isMuted() ? 'Sound off. The lake keeps its own counsel.' : 'Sound on.');
    } else if (kind === 'cycle-bait') { if (game.phase === 'aim') cycleBait(game); }
    else if (kind === 'spot') changeSpot(game, Number(arg));
    else if (kind === 'sell') sellBasket(game);
    else if (kind === 'bait') buyBait(game, arg);
    else if (kind === 'rod') buyRod(game, arg);
    else if (kind === 'line') buyLine(game, arg);
    announce();
  }

  canvas.addEventListener('pointerdown', (event) => {
    const p = canvasPoint(event);
    const hit = [...hits].reverse().find((h) =>
      p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h);
    if (hit) { runAction(hit.action); return; }
    if (game.panel) { game.panel = null; return; }
    pressDown();
  });
  window.addEventListener('pointerup', pressUp);
  canvas.addEventListener('pointermove', (event) => {
    game.aimX = canvasPoint(event).x;
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === ' ' || key === 'enter') {
      event.preventDefault();
      pressDown();
    } else if (key === '1' || key === '2' || key === '3') {
      changeSpot(game, Number(key) - 1);
    } else if (key === 'q') {
      if (game.phase === 'aim') cycleBait(game);
    } else if (key === 'l') {
      game.panel = game.panel === 'log' ? null : 'log';
    } else if (key === 'b') {
      game.panel = game.panel === 'shop' ? null : 'shop';
    } else if (key === 'h') {
      game.panel = game.panel === 'help' ? null : 'help';
    } else if (key === 'm') {
      setMuted(!isMuted());
      showMessage(game, isMuted() ? 'Sound off. The lake keeps its own counsel.' : 'Sound on.');
    } else if (key === 'escape') {
      game.panel = null;
    }
    announce();
  });
  window.addEventListener('keyup', (event) => {
    if (event.key === ' ' || event.key === 'Enter') pressUp();
  });

  return input;
}
