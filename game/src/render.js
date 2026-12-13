// Composing one frame: sky, water, shadows, pier, line, bobber or fish,
// then the interface. The line is the star — slack curves, tension
// straightens and reddens, so the fight reads before the meter does.

import { W, H, SURFACE, ROD_TIP, lineOf } from './state.js';
import { drawSky, drawWater, drawPierAndAngler } from './scene.js';
import { drawFish, fishSize } from './fish-art.js';
import {
  drawTopBar, drawSpotTabs, drawMessage, drawHint, drawFightHud,
  drawPowerMeter, drawCatchCard, drawLogbook, drawShop, drawHelp, drawCoach,
} from './panels.js';

export function render(ctx, g) {
  ctx.clearRect(0, 0, W, H);
  // A light screen shake while a surge runs (and on snap / landing).
  ctx.save();
  if (g.shake > 0) {
    const amp = g.shake * 14;
    ctx.translate(Math.sin(g.t * 61) * amp, Math.cos(g.t * 53) * amp * 0.6);
  }
  drawSky(ctx, g);
  drawWater(ctx, g);
  drawShadows(ctx, g);

  const bend = g.hooked ? Math.min(1, g.hooked.tension / lineOf(g).snap) : g.phase === 'charging' ? 0.18 : 0.04;
  const tip = drawPierAndAngler(ctx, g, bend);
  drawLineAndTackle(ctx, g, tip);
  drawParticles(ctx, g);

  drawTopBar(ctx, g);
  drawSpotTabs(ctx, g);
  drawPowerMeter(ctx, g);
  drawFightHud(ctx, g);
  if (g.phase === 'landed') drawCatchCard(ctx, g);
  drawMessage(ctx, g);
  drawHint(ctx, g);
  drawCoach(ctx, g);
  if (g.panel === 'log') drawLogbook(ctx, g);
  if (g.panel === 'shop') drawShop(ctx, g);
  if (g.panel === 'help') drawHelp(ctx, g);
  ctx.restore();
}

function depthY(depth) {
  return SURFACE + 34 + depth * (H - SURFACE - 120);
}

function drawShadows(ctx, g) {
  for (const s of g.shadows) {
    if (g.hooked && Math.abs(s.x - g.hooked.x) < 210) continue; // keep the hooked fish uncluttered
    const len = fishSize(s.fish, s.kg) * 0.92;
    const y = depthY(s.depth) + Math.sin(g.t * 1.6 + s.phase) * 6;
    drawFish(ctx, s.fish, s.x, y, len, s.dir, g.t * 7 + s.phase, true, 0.34);
    // A hint of colour near the lantern light, so species tease identity.
    if (s.x < 620) drawFish(ctx, s.fish, s.x, y, len, s.dir, g.t * 7 + s.phase, false, 0.22);
  }
}

function drawLineAndTackle(ctx, g, tip) {
  if (g.phase === 'aim' || g.phase === 'charging') {
    // Idle line: rod tip to a lure dangling over the pier edge.
    const sway = Math.sin(g.t * 1.8) * 8;
    const lure = { x: tip.x + 26 + sway, y: tip.y + 128 };
    lineCurve(ctx, tip, lure, 0.25, 'rgba(240,248,250,0.75)');
    drawBobber(ctx, lure.x, lure.y, 0.8);
    if (g.phase === 'charging') drawAimArc(ctx, g, tip);
    return;
  }
  if (g.bobber && (g.phase === 'casting' || g.phase === 'waiting' || g.phase === 'bite')) {
    const b = g.bobber;
    const dip = g.phase === 'bite' ? 26 : (b.dip > 0 ? 9 : Math.sin(g.t * 2.6) * 2.4);
    const by = g.phase === 'casting' ? b.y : SURFACE + dip;
    lineCurve(ctx, tip, { x: b.x, y: by }, g.phase === 'casting' ? 0.3 : 0.42,
      g.phase === 'bite' ? '#ffd166' : 'rgba(240,248,250,0.85)');
    if (g.phase !== 'casting' || by < SURFACE) drawBobber(ctx, b.x, by, 1);
    if (g.phase === 'waiting' || g.phase === 'bite') {
      // The bait below, and the shadow that has chosen it.
      ctx.strokeStyle = 'rgba(240,248,250,0.5)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(b.x, by + 8);
      ctx.lineTo(b.x + Math.sin(g.t * 2) * 4, by + 74);
      ctx.stroke();
      if (g.pending) {
        const p = g.pending;
        const approach = g.phase === 'bite' ? 0 : Math.max(0, (g.biteAt - g.t)) * 26;
        const fx = b.x + 90 + approach;
        const fy = by + 86 + Math.sin(g.t * 3) * 5;
        drawFish(ctx, p.fish, fx, fy, fishSize(p.fish, p.kg), -1, g.t * 8, g.phase !== 'bite', 0.9);
      }
    }
    if (g.phase === 'bite') {
      ctx.save();
      ctx.font = '700 54px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd166';
      ctx.strokeStyle = '#7a3b12';
      ctx.lineWidth = 6;
      const bounce = Math.abs(Math.sin(g.t * 10)) * 10;
      ctx.strokeText('!', b.x, SURFACE - 44 - bounce);
      ctx.fillText('!', b.x, SURFACE - 44 - bounce);
      ctx.restore();
    }
    return;
  }
  if (g.hooked) {
    const h = g.hooked;
    const fy = depthY(h.depth) + Math.sin(g.t * (h.mood === 'surge' ? 11 : 5) + h.phase) * (h.mood === 'surge' ? 13 : 7);
    const mouth = { x: h.x + h.size * 0.5, y: fy + (h.mood === 'surge' ? 22 : 2) };
    const tensionFrac = Math.min(1, h.tension / lineOf(g).snap);
    const sag = 0.46 * (1 - tensionFrac) + 0.03;
    const color = tensionFrac > 0.78 ? '#ff6b4a' : tensionFrac > 0.5 ? '#ffd166' : 'rgba(240,248,250,0.92)';
    // Line runs tip -> surface entry -> mouth, so the water break shows.
    const entryX = tip.x + (mouth.x - tip.x) * 0.72;
    lineCurve(ctx, tip, { x: entryX, y: SURFACE + 2 }, sag, color, 1 + tensionFrac * 1.6);
    lineCurve(ctx, { x: entryX, y: SURFACE + 2 }, mouth, sag * 0.4, color, 1 + tensionFrac);
    // Splash ring where the line cuts the surface.
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(entryX, SURFACE + 5, 16 + Math.sin(g.t * 9) * 4, 4.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    // The fish itself, angled by its mood: head down and away on a surge.
    ctx.save();
    ctx.translate(h.x, fy);
    const angle = h.mood === 'surge' ? 0.34 + Math.sin(g.t * 12) * 0.09 : h.mood === 'pull' ? 0.16 : -0.06;
    ctx.rotate(angle);
    drawFish(ctx, h.fish, 0, 0, h.size, 1, g.t * (h.mood === 'rest' ? 7 : 13) + h.phase);
    ctx.restore();
    // Mood tell above the water: chevrons when it runs.
    if (h.mood === 'surge') {
      ctx.save();
      ctx.fillStyle = '#ff7a5c';
      ctx.font = '700 26px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('» »', h.x + 30, SURFACE - 26 + Math.sin(g.t * 8) * 3);
      ctx.restore();
    }
  }
}

function lineCurve(ctx, from, to, sag, color, width = 1.6) {
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2 + Math.abs(to.x - from.x) * sag * 0.32 + 12;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.quadraticCurveTo(mx, my, to.x, to.y);
  ctx.stroke();
  ctx.restore();
}

function drawBobber(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#e8452e';
  ctx.beginPath(); ctx.arc(0, 0, 9, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff6e6';
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = 'rgba(40,30,20,0.5)';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#e8452e';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(0, -19); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(0, -21, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawAimArc(ctx, g, tip) {
  // Dotted preview of the cast arc and landing ring.
  const reach = (0.25 + g.power * 0.75);
  const targetX = Math.min(1230, 450 + reach * 760 + g.wind * 46 * g.power);
  ctx.save();
  ctx.fillStyle = 'rgba(255,243,218,0.85)';
  for (let i = 1; i <= 14; i++) {
    const t = i / 14;
    const x = tip.x + (targetX - tip.x) * t;
    const y = tip.y + (SURFACE - tip.y) * t - Math.sin(t * Math.PI) * (120 + g.power * 130);
    ctx.beginPath();
    ctx.arc(x, y, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(targetX, SURFACE + 6, 30 + Math.sin(g.t * 6) * 4, 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  const zone = targetX < 700 ? 'near shelf' : targetX < 1000 ? 'open water' : 'far deep';
  ctx.fillText(zone, targetX, SURFACE - 18);
  ctx.restore();
  void ROD_TIP;
}

function drawParticles(ctx, g) {
  ctx.save();
  ctx.strokeStyle = 'rgba(230,248,250,0.55)';
  ctx.lineWidth = 2;
  for (const r of g.ripples) {
    ctx.globalAlpha = Math.max(0, r.life) * 0.8;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(235,250,252,0.9)';
  for (const p of g.particles) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
