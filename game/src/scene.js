// Painting the lake itself: sky and hour, drawHills, water with light in it,
// the pier, the angler and a rod that bends under load. Everything is
// drawn from shapes each frame — no image files, no network.

import { W, H, SURFACE, DOCK_X, ROD_TIP, spotOf, hourOf } from './state.js';

function lerpColor(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const mix = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${mix[0]},${mix[1]},${mix[2]})`;
}

export function drawSky(ctx, g) {
  const hour = hourOf(g);
  const spot = spotOf(g);
  const grad = ctx.createLinearGradient(0, 0, 0, SURFACE);
  grad.addColorStop(0, lerpColor(hour.sky[0], spot.sky[0], 0.35));
  grad.addColorStop(1, lerpColor(hour.sky[1], spot.sky[1], 0.35));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, SURFACE + 2);

  // Sun or moon riding its arc; night gets stars and a pale disc.
  const sunX = 180 + hour.sun * 920;
  const sunY = SURFACE - 40 - Math.sin(hour.sun * Math.PI) * 190;
  if (hour.id === 'night') {
    ctx.fillStyle = 'rgba(255,255,240,0.85)';
    for (let i = 0; i < 90; i++) {
      const sx = (i * 137.5) % W;
      const sy = (i * 89.3) % (SURFACE - 70);
      ctx.globalAlpha = 0.35 + ((i * 7) % 10) / 16;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  const halo = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 130);
  halo.addColorStop(0, hour.id === 'night' ? 'rgba(244,236,210,0.5)' : 'rgba(255,214,140,0.75)');
  halo.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 140, sunY - 140, 280, 280);
  ctx.fillStyle = hour.glow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, hour.id === 'night' ? 26 : 34, 0, Math.PI * 2);
  ctx.fill();
  if (hour.id === 'night') {
    ctx.fillStyle = 'rgba(190,190,170,0.5)';
    ctx.beginPath(); ctx.arc(sunX - 8, sunY - 5, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(sunX + 9, sunY + 8, 4, 0, Math.PI * 2); ctx.fill();
  }

  // Slow clouds, tinted by the hour: pale puffs below the header
  // and spot buttons so nothing is hidden behind the UI,
  // round enough that nobody mistakes one for a fish.
  ctx.fillStyle = hour.id === 'night' ? 'rgba(52,66,104,0.55)' : 'rgba(255,248,232,0.62)';
  for (let i = 0; i < 3; i++) {
    const cx = ((i * 470 + g.t * (2.4 + i)) % (W + 320)) - 160;
    const cy = 148 + i * 20;
    drawCloud(ctx, cx, cy, 22 + i * 4);
  }
  drawHourTouch(ctx, g, hour);

  // Two hill layers and a pine fringe on the far shore.
  drawHills(ctx, spot.far, SURFACE - 84, 40, 0.9);
  drawHills(ctx, spot.hill, SURFACE - 40, 26, 2.3);
  ctx.fillStyle = spot.hill;
  for (let i = 0; i < 26; i++) {
    const px = 330 + i * 38 + ((i * 53) % 17);
    const ph = 26 + ((i * 29) % 22);
    drawPine(ctx, px, SURFACE - 8, ph);
  }
  drawSpotBackdrop(ctx, g, spot, hour);
  // Far-shore lanterns at the pier spot, tiny warm dots.
  if (spot.id === 'lantern' || hour.id === 'night') {
    for (let i = 0; i < 6; i++) {
      const lx = 560 + i * 128;
      const flicker = 0.7 + Math.sin(g.t * 3 + i * 1.7) * 0.3;
      ctx.fillStyle = `rgba(255,190,90,${0.85 * flicker})`;
      ctx.beginPath(); ctx.arc(lx, SURFACE - 16, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(255,180,80,${0.16 * flicker})`;
      ctx.beginPath(); ctx.arc(lx, SURFACE - 16, 13, 0, Math.PI * 2); ctx.fill();
    }
  }
}


// Each spot owns a skyline, so the four screenshots never look alike:
// a weeping willow at the shallows, a rock shelf at Stone Deep, and a
// row of lit pier posts at Lantern Pier.
function drawSpotBackdrop(ctx, g, spot, hour) {
  if (spot.id === 'willow') {
    // Weeping willow on the far shore: a gnarled trunk splitting into
    // branches, a rounded canopy, and strands hanging from its edge
    // almost to the water.
    const tx = 1146;
    const baseY = SURFACE + 4;
    const crownX = tx - 66;
    const crownY = SURFACE - 126;
    // Trunk, tapered and leaning over the water, roots at the shore.
    ctx.fillStyle = '#4a3a28';
    ctx.beginPath();
    ctx.moveTo(tx - 17, baseY);
    ctx.quadraticCurveTo(tx - 12, SURFACE - 92, crownX + 16, crownY + 42);
    ctx.lineTo(crownX + 40, crownY + 46);
    ctx.quadraticCurveTo(tx + 8, SURFACE - 84, tx + 19, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,20,12,0.5)';
    ctx.lineWidth = 2.4;
    for (const off of [-7, 3, 11]) {
      ctx.beginPath();
      ctx.moveTo(tx + off, baseY - 4);
      ctx.quadraticCurveTo(tx + off - 4, SURFACE - 80, crownX + 26 + off * 0.5, crownY + 48);
      ctx.stroke();
    }
    // Branches reaching out under the canopy.
    ctx.strokeStyle = '#4a3a28';
    ctx.lineCap = 'round';
    for (const [bx, by, w] of [[-96, -6, 7], [-52, -30, 6], [6, -38, 6], [58, -18, 5], [88, 8, 4.5]]) {
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(crownX + 26, crownY + 44);
      ctx.quadraticCurveTo(crownX + bx * 0.55, crownY + by + 16, crownX + bx, crownY + by);
      ctx.stroke();
    }
    // Canopy: layered round masses of leaves.
    const leafTones = ['rgba(74,118,70,0.92)', 'rgba(96,140,84,0.92)', 'rgba(116,158,92,0.9)'];
    const blobs = [[0, -26, 62], [-62, -8, 48], [60, -10, 50], [-30, 8, 46], [32, 6, 48], [0, -4, 54]];
    blobs.forEach(([bx, by, r], i) => {
      ctx.fillStyle = leafTones[i % 3];
      ctx.beginPath();
      ctx.ellipse(crownX + bx, crownY + by, r, r * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    // Hanging strands from the canopy rim, swaying, tips near water.
    for (let i = 0; i < 34; i++) {
      const t = i / 33;
      const sx = crownX - 104 + t * 208;
      const rim = Math.sin(t * Math.PI);
      const sy = crownY + 6 + (1 - rim) * 26;
      const sway = Math.sin(g.t * 0.9 + i * 1.3) * 6;
      const drop = 74 + rim * 34 + (i % 4) * 8;
      ctx.strokeStyle = i % 2 ? 'rgba(110,152,90,0.85)' : 'rgba(84,128,76,0.85)';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + sway * 0.35, sy + drop * 0.55, sx + sway, sy + drop);
      ctx.stroke();
      // Leaf beads along each strand.
      ctx.fillStyle = 'rgba(126,168,100,0.8)';
      for (let k = 1; k <= 3; k++) {
        const ly = sy + drop * k / 3.4;
        ctx.beginPath();
        ctx.ellipse(sx + sway * k / 3.4, ly, 3.4, 6, 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Reed clumps with cattails along the shore.
    for (let i = 0; i < 7; i++) {
      const rx = 430 + i * 96 + ((i * 41) % 30);
      ctx.strokeStyle = 'rgba(70,116,72,0.9)';
      ctx.lineWidth = 3;
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath();
        ctx.moveTo(rx + k * 6, SURFACE + 2);
        ctx.quadraticCurveTo(rx + k * 9, SURFACE - 44, rx + k * 13 + Math.sin(g.t + i) * 3, SURFACE - 76 - (i % 3) * 10);
        ctx.stroke();
      }
      ctx.fillStyle = '#6d4a2a';
      ctx.beginPath();
      ctx.ellipse(rx, SURFACE - 72 - (i % 3) * 10, 4, 13, 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (spot.id === 'stone') {
    // A stepped rock shelf shouldering out of the far shore, with a
    // thin waterfall threading down into the lake.
    ctx.fillStyle = '#46565e';
    ctx.beginPath();
    ctx.moveTo(920, SURFACE + 2);
    ctx.lineTo(960, SURFACE - 58); ctx.lineTo(1030, SURFACE - 58);
    ctx.lineTo(1064, SURFACE - 112); ctx.lineTo(1150, SURFACE - 112);
    ctx.lineTo(1190, SURFACE - 164); ctx.lineTo(1280, SURFACE - 164);
    ctx.lineTo(1280, SURFACE + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(1064, SURFACE - 112, 86, 7);
    ctx.fillRect(960, SURFACE - 58, 70, 6);
    // A broad waterfall sheet pouring off the middle step, streaked
    // with falling water and foaming where it lands.
    const fallX = 1082;
    const fallW = 52;
    const fallGrad = ctx.createLinearGradient(fallX, 0, fallX + fallW, 0);
    fallGrad.addColorStop(0, 'rgba(170,220,238,0.55)');
    fallGrad.addColorStop(0.5, 'rgba(228,248,252,0.9)');
    fallGrad.addColorStop(1, 'rgba(170,220,238,0.55)');
    ctx.fillStyle = fallGrad;
    ctx.beginPath();
    ctx.moveTo(fallX, SURFACE - 112);
    ctx.lineTo(fallX + fallW, SURFACE - 112);
    ctx.quadraticCurveTo(fallX + fallW - 4, SURFACE - 52, fallX + fallW + 3, SURFACE + 3);
    ctx.lineTo(fallX - 3, SURFACE + 3);
    ctx.quadraticCurveTo(fallX + 4, SURFACE - 52, fallX, SURFACE - 112);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 7; i++) {
      const fx = fallX + 6 + i * 7;
      const fy = SURFACE - 108 + ((g.t * 130 + i * 31) % 112);
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + 1, fy + 17); ctx.stroke();
    }
    // Foam collar and spray where the fall meets the lake.
    for (let i = 0; i < 9; i++) {
      const fx = fallX - 8 + i * 9 + Math.sin(g.t * 5 + i * 2.4) * 2.5;
      const fr = 6 + ((i * 7) % 6) + Math.sin(g.t * 6 + i) * 1.6;
      ctx.fillStyle = `rgba(244,252,252,${0.55 + (i % 3) * 0.14})`;
      ctx.beginPath();
      ctx.ellipse(fx, SURFACE + 3, fr, fr * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(230,246,250,0.35)';
    ctx.beginPath();
    ctx.ellipse(fallX + fallW / 2, SURFACE - 4, 40, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Pines rooted on the cliff steps, trunks planted in the rock.
    ctx.fillStyle = '#33503e';
    drawPine(ctx, 1236, SURFACE - 162, 40);
    drawPine(ctx, 1202, SURFACE - 162, 30);
    drawPine(ctx, 1006, SURFACE - 56, 38);
  } else {
    // Lantern Pier: a receding row of posts with hanging lanterns,
    // their light pooled on the water below.
    for (let i = 0; i < 5; i++) {
      const px = 700 + i * 128;
      const ph = 118 - i * 12;
      // Stone footing the post stands on, half sunk in the lake.
      ctx.fillStyle = '#3d4a4c';
      ctx.beginPath();
      ctx.ellipse(px + 4, SURFACE + 16, 27, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4c5a5c';
      ctx.beginPath();
      ctx.ellipse(px + 4, SURFACE + 11, 21, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.beginPath();
      ctx.ellipse(px - 2, SURFACE + 8, 9, 3.4, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3a2a1e';
      ctx.fillRect(px, SURFACE - ph, 8, ph + 12);
      ctx.fillRect(px - 4, SURFACE - ph - 6, 44, 6);
      const flicker = 0.8 + Math.sin(g.t * 6 + i * 2.2) * 0.14;
      const glow = ctx.createRadialGradient(px + 34, SURFACE - ph + 14, 2, px + 34, SURFACE - ph + 14, 62);
      glow.addColorStop(0, `rgba(255,196,96,${0.5 * flicker})`);
      glow.addColorStop(1, 'rgba(255,196,96,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(px - 30, SURFACE - ph - 48, 128, 128);
      ctx.fillStyle = '#2e2015';
      ctx.fillRect(px + 26, SURFACE - ph + 2, 16, 24);
      ctx.fillStyle = `rgba(255,216,138,${flicker})`;
      ctx.fillRect(px + 29, SURFACE - ph + 6, 10, 16);
      // Reflection shimmering under each lantern.
      ctx.fillStyle = `rgba(255,190,95,${0.22 * flicker})`;
      for (let k = 0; k < 5; k++) {
        const ry = SURFACE + 12 + k * 17;
        const rw = 20 + k * 7 + Math.sin(g.t * 3 + i + k) * 5;
        ctx.fillRect(px + 34 - rw / 2, ry, rw, 3);
      }
    }
  }
  void hour;
}

// The hour leaves a fingerprint: dawn mist, midday birds, dusk swallows
// coming home, fireflies after dark.
function drawHourTouch(ctx, g, hour) {
  if (hour.id === 'dawn') {
    ctx.fillStyle = 'rgba(255,240,220,0.20)';
    for (let i = 0; i < 3; i++) {
      const my = SURFACE - 26 - i * 17;
      ctx.beginPath();
      ctx.ellipse(760 + Math.sin(g.t * 0.24 + i * 2) * 60, my, 520, 13, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (hour.id === 'day' || hour.id === 'dusk') {
    ctx.strokeStyle = 'rgba(40,52,60,0.75)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const bx = ((i * 263 + g.t * (26 + i * 4)) % (W + 160)) - 80;
      const by = 66 + i * 24 + Math.sin(g.t * 1.7 + i * 2.4) * 7;
      const flap = Math.sin(g.t * 9 + i * 1.8) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 11, by + flap);
      ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 4, bx + 11, by + flap);
      ctx.stroke();
    }
  } else if (hour.id === 'night') {
    for (let i = 0; i < 22; i++) {
      const fx = 360 + ((i * 167 + Math.sin(g.t * 0.7 + i * 2.9) * 44) % 880);
      const fy = SURFACE - 20 - ((i * 53) % 130) + Math.cos(g.t * 0.9 + i * 1.7) * 12;
      const pulse = 0.35 + 0.65 * Math.abs(Math.sin(g.t * 1.4 + i * 2.1));
      ctx.fillStyle = `rgba(255,224,140,${0.75 * pulse})`;
      ctx.beginPath(); ctx.arc(fx, fy, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(255,214,110,${0.16 * pulse})`;
      ctx.beginPath(); ctx.arc(fx, fy, 8, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawCloud(ctx, x, y, r) {
  // A cluster of round puffs on a flat base — drawCloud, not fish.
  ctx.beginPath();
  ctx.arc(x - r * 0.7, y + r * 0.18, r * 0.42, 0, Math.PI * 2);
  ctx.arc(x - r * 0.25, y - r * 0.12, r * 0.58, 0, Math.PI * 2);
  ctx.arc(x + r * 0.3, y - r * 0.05, r * 0.5, 0, Math.PI * 2);
  ctx.arc(x + r * 0.75, y + r * 0.2, r * 0.36, 0, Math.PI * 2);
  ctx.ellipse(x, y + r * 0.3, r * 1.05, r * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawHills(ctx, color, baseY, amp, seed) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, SURFACE + 2);
  for (let x = 0; x <= W; x += 32) {
    const y = baseY - Math.abs(Math.sin(x * 0.004 + seed)) * amp - Math.sin(x * 0.011 + seed * 2) * 9;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, SURFACE + 2);
  ctx.closePath();
  ctx.fill();
}

function drawPine(ctx, x, baseY, h) {
  // Trunk first, planted at baseY, then three tiers of foliage.
  const trunk = ctx.fillStyle;
  ctx.fillStyle = '#4a3a28';
  ctx.fillRect(x - Math.max(1.6, h * 0.035), baseY - h * 0.16, Math.max(3.2, h * 0.07), h * 0.16);
  ctx.fillStyle = trunk;
  for (let tier = 0; tier < 3; tier++) {
    const ty = baseY - h * (0.1 + tier * 0.27);
    const tw = h * (0.34 - tier * 0.085);
    ctx.beginPath();
    ctx.moveTo(x, ty - h * 0.42);
    ctx.lineTo(x - tw, ty);
    ctx.lineTo(x + tw, ty);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawWater(ctx, g) {
  const spot = spotOf(g);
  const hour = hourOf(g);
  const grad = ctx.createLinearGradient(0, SURFACE, 0, H);
  grad.addColorStop(0, spot.water[0]);
  grad.addColorStop(0.55, lerpColor(spot.water[0], spot.water[1], 0.6));
  grad.addColorStop(1, spot.water[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, SURFACE, W, H - SURFACE);

  // Light shafts leaning in from the surface.
  ctx.save();
  ctx.globalAlpha = hour.id === 'night' ? 0.05 : 0.13;
  ctx.fillStyle = hour.glow;
  for (let i = 0; i < 6; i++) {
    const sx = 420 + i * 150 + Math.sin(g.t * 0.4 + i) * 14;
    ctx.beginPath();
    ctx.moveTo(sx, SURFACE);
    ctx.lineTo(sx + 54, SURFACE);
    ctx.lineTo(sx + 150, H);
    ctx.lineTo(sx + 40, H);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // The lake floor: a shelf that drops with the spot's depth.
  const floorY = (x) => H - 26 - (1 - spot.depth) * 130 * Math.max(0, 1 - (x - 300) / 700)
    + Math.sin(x * 0.02) * 5;
  ctx.fillStyle = hour.id === 'night' ? '#0a2027' : '#17414a';
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 26) ctx.lineTo(x, floorY(x));
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
  g.floorY = floorY;

  drawBed(ctx, g, floorY);

  // Surface skin: bright line, sparkles and drifting wavelets.
  ctx.strokeStyle = 'rgba(255,240,210,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = SURFACE + Math.sin(x * 0.05 + g.t * 2.2) * 1.6;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 26; i++) {
    const wx = ((i * 173 + g.t * (12 + (i % 5) * 4)) % (W + 60)) - 30;
    const wy = SURFACE + 12 + (i % 6) * 13;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx + 22 + (i % 4) * 8, wy);
    ctx.stroke();
  }
  // Sun/moon glitter path.
  const glitterX = 180 + hour.sun * 920;
  ctx.fillStyle = hour.id === 'night' ? 'rgba(240,238,214,0.35)' : 'rgba(255,205,120,0.4)';
  for (let i = 0; i < 30; i++) {
    const gy = SURFACE + 6 + i * 9;
    const spread = 14 + i * 4.4;
    const gx = glitterX + Math.sin(i * 12.9 + g.t * 2.6) * spread;
    ctx.fillRect(gx, gy, 12 + (i % 3) * 7, 2.2);
  }
}

function drawBed(ctx, g, floorY) {
  const spot = spotOf(g);
  // Grass rooted in the lake floor: every blade starts at floorY,
  // shorter behind the bottom-centre message strip.
  for (let i = 0; i < 30; i++) {
    const gx = 330 + ((i * 113) % 920);
    const gy = floorY(gx) + 3;
    const inStrip = gx > 350 && gx < 930;
    const sway = Math.sin(g.t * 1.3 + i * 1.9) * 7;
    const tall = (spot.id === 'willow' ? 78 : 50) * (inStrip ? 0.4 : 1) * (0.55 + ((i * 29) % 10) / 14);
    ctx.strokeStyle = i % 3 ? 'rgba(74,140,96,0.75)' : 'rgba(52,110,84,0.8)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (let blade = -1; blade <= 1; blade++) {
      ctx.beginPath();
      ctx.moveTo(gx + blade * 4, gy);
      ctx.quadraticCurveTo(gx + blade * 6 + sway * 0.4, gy - tall * 0.6,
        gx + blade * 9 + sway, gy - tall - (i % 5) * 8 - Math.abs(blade) * 12);
      ctx.stroke();
    }
  }
  // Rocks: a spaced row of distinct shapes sitting on the floor,
  // each with its own shadow — never a stacked lump.
  const rockSpots = spot.id === 'stone'
    ? [[392, 58], [512, 34], [648, 72], [792, 40], [918, 62], [1046, 36], [1168, 80], [1236, 44]]
    : [[404, 52], [586, 32], [764, 64], [972, 38], [1136, 72], [1240, 40]];
  rockSpots.forEach(([rx, rw], i) => {
    const ry = floorY(rx) + 4;
    const rh = rw * (0.5 + (i % 3) * 0.14);
    // Shadow pooled on the floor under the rock.
    ctx.fillStyle = 'rgba(4,20,26,0.45)';
    ctx.beginPath();
    ctx.ellipse(rx + rw * 0.16, ry + 2, rw * 1.02, rw * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
    // Faceted body: flat-ish top, sloped sides, varied per rock.
    const lean = ((i * 37) % 21) - 10;
    ctx.fillStyle = i % 2 ? '#33525c' : '#2a4650';
    ctx.beginPath();
    ctx.moveTo(rx - rw, ry);
    ctx.lineTo(rx - rw * 0.72, ry - rh * 0.72);
    ctx.lineTo(rx - rw * 0.28 + lean, ry - rh);
    ctx.lineTo(rx + rw * 0.34 + lean, ry - rh * 0.92);
    ctx.lineTo(rx + rw * 0.8, ry - rh * 0.5);
    ctx.lineTo(rx + rw, ry);
    ctx.closePath();
    ctx.fill();
    // Lit facet on top, darker facet on the shaded side.
    ctx.fillStyle = 'rgba(255,255,255,0.13)';
    ctx.beginPath();
    ctx.moveTo(rx - rw * 0.72, ry - rh * 0.72);
    ctx.lineTo(rx - rw * 0.28 + lean, ry - rh);
    ctx.lineTo(rx + rw * 0.34 + lean, ry - rh * 0.92);
    ctx.lineTo(rx + rw * 0.1, ry - rh * 0.58);
    ctx.lineTo(rx - rw * 0.4, ry - rh * 0.52);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.moveTo(rx + rw * 0.34 + lean, ry - rh * 0.92);
    ctx.lineTo(rx + rw * 0.8, ry - rh * 0.5);
    ctx.lineTo(rx + rw, ry);
    ctx.lineTo(rx + rw * 0.3, ry);
    ctx.lineTo(rx + rw * 0.1, ry - rh * 0.58);
    ctx.closePath();
    ctx.fill();
  });
  // Lily pads near the shallows edge.
  if (spot.id !== 'stone') {
    for (let i = 0; i < 6; i++) {
      const lx = 470 + i * 128 + Math.sin(g.t * 0.8 + i * 2.1) * 5;
      ctx.fillStyle = '#3f7d4e';
      ctx.beginPath();
      ctx.ellipse(lx, SURFACE + 5, 26, 6.5, 0, 0.25, Math.PI * 2 - 0.25);
      ctx.fill();
      if (i % 3 === 0) {
        ctx.fillStyle = '#f6b8c8';
        ctx.beginPath(); ctx.arc(lx + 8, SURFACE + 1, 5, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  // Bubbles rising from the bed.
  ctx.strokeStyle = 'rgba(220,245,250,0.5)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 16; i++) {
    const bx = 380 + ((i * 149) % 860);
    const rise = ((g.t * (14 + (i % 4) * 6) + i * 67) % 330);
    const by = floorY(bx) - rise;
    if (by < SURFACE + 14) continue;
    ctx.beginPath();
    ctx.arc(bx + Math.sin(g.t * 2 + i) * 3, by, 2 + (i % 3), 0, Math.PI * 2);
    ctx.stroke();
  }
}

// The pier, the angler, and the rod. `bend` 0..1 pulls the tip down
// toward the fish; the returned tip is where the line truly starts.
export function drawPierAndAngler(ctx, g, bend) {
  const hour = hourOf(g);
  // Pier planks and posts.
  ctx.fillStyle = '#5a4030';
  ctx.fillRect(0, SURFACE - 14, 300, 14);
  ctx.fillStyle = '#6d4e38';
  for (let x = 6; x < 296; x += 34) ctx.fillRect(x, SURFACE - 14, 29, 5);
  ctx.fillStyle = '#46301f';
  for (const px of [36, 150, 268]) ctx.fillRect(px, SURFACE, 15, 150);
  ctx.fillStyle = 'rgba(255,255,255,0.13)';
  for (const px of [36, 150, 268]) ctx.fillRect(px, SURFACE + 8, 15, 3);

  // A lantern on a post: the game's namesake light.
  const lx = 74;
  const ly = SURFACE - 96;
  ctx.strokeStyle = '#3c2a1c';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(lx, SURFACE - 12); ctx.lineTo(lx, ly - 14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(lx, ly - 14); ctx.lineTo(lx + 30, ly - 14); ctx.stroke();
  const flicker = 0.82 + Math.sin(g.t * 7) * 0.1 + Math.sin(g.t * 13.7) * 0.08;
  const glow = ctx.createRadialGradient(lx + 30, ly, 2, lx + 30, ly, 120);
  glow.addColorStop(0, `rgba(255,196,96,${0.55 * flicker})`);
  glow.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(lx - 90, ly - 120, 240, 240);
  ctx.fillStyle = '#2e2015';
  ctx.fillRect(lx + 19, ly - 15, 22, 30);
  ctx.fillStyle = `rgba(255,214,130,${flicker})`;
  ctx.fillRect(lx + 23, ly - 10, 14, 20);

  // Basket and bucket waiting for the catch.
  ctx.fillStyle = '#8a6a42';
  ctx.beginPath();
  ctx.moveTo(238, SURFACE - 14);
  ctx.lineTo(286, SURFACE - 14);
  ctx.lineTo(279, SURFACE - 44);
  ctx.lineTo(245, SURFACE - 44);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6d5230';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(242 + i * 2, SURFACE - 24 - i * 8);
    ctx.lineTo(282 - i * 2, SURFACE - 24 - i * 8);
    ctx.stroke();
  }
  if (g.basket.length > 0) {
    ctx.fillStyle = '#cfe3e8';
    ctx.beginPath();
    ctx.ellipse(262, SURFACE - 46, 17, 6, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // The angler: hat, coat, boots — a silhouette with warm rim light.
  const ax = DOCK_X;
  const ay = SURFACE - 14;
  const lean = bend * 9;
  ctx.fillStyle = '#22303a';
  ctx.fillRect(ax - 13, ay - 52, 11, 52);          // legs
  ctx.fillRect(ax + 4, ay - 52, 11, 52);
  ctx.fillStyle = '#31424e';
  ctx.beginPath();                                  // coat
  ctx.moveTo(ax - 17, ay - 48);
  ctx.quadraticCurveTo(ax - 19 + lean, ay - 104, ax - 6 + lean, ay - 112);
  ctx.lineTo(ax + 14 + lean, ay - 110);
  ctx.quadraticCurveTo(ax + 20, ay - 76, ax + 17, ay - 48);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b48c';                        // head
  ctx.beginPath(); ctx.arc(ax + 4 + lean, ay - 124, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c98f3d';                        // straw hat
  ctx.beginPath(); ctx.ellipse(ax + 4 + lean, ay - 134, 25, 6, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(ax + 4 + lean, ay - 140, 13, 8, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#31424e';                      // arms to the rod grip
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ax + 10 + lean, ay - 100);
  ctx.lineTo(ax + 44, ay - 84);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(ax + 8 + lean, ay - 92);
  ctx.lineTo(ax + 58, ay - 92);
  ctx.stroke();
  // Rim light from the lantern side.
  ctx.strokeStyle = 'rgba(255,196,110,0.55)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(ax - 16, ay - 52);
  ctx.quadraticCurveTo(ax - 18 + lean, ay - 100, ax - 7 + lean, ay - 111);
  ctx.stroke();

  // Rod: a quadratic from grip to tip, bowed by the fish.
  const grip = { x: ax + 52, y: ay - 90 };
  const tip = { x: ROD_TIP.x + bend * 26, y: ROD_TIP.y + bend * 58 };
  const ctrl = { x: (grip.x + tip.x) / 2 + 12, y: (grip.y + tip.y) / 2 - 26 + bend * 66 };
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(grip.x - 22, grip.y + 12);
  ctx.lineTo(grip.x, grip.y);
  ctx.stroke();
  ctx.strokeStyle = '#9c6b3d';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(grip.x, grip.y);
  ctx.quadraticCurveTo(ctrl.x, ctrl.y, tip.x, tip.y);
  ctx.stroke();
  ctx.fillStyle = '#d8d8d8';
  for (const t of [0.35, 0.62, 0.86]) {
    const px = (1 - t) * (1 - t) * grip.x + 2 * (1 - t) * t * ctrl.x + t * t * tip.x;
    const py = (1 - t) * (1 - t) * grip.y + 2 * (1 - t) * t * ctrl.y + t * t * tip.y;
    ctx.beginPath(); ctx.arc(px, py + 4, 3, 0, Math.PI * 2); ctx.fill();
  }
  // Reel slung under the grip, handle clear of the front hand.
  ctx.strokeStyle = '#565b61';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(grip.x - 2, grip.y + 3); ctx.lineTo(grip.x - 2, grip.y + 12); ctx.stroke();
  ctx.fillStyle = '#8a8f96';
  ctx.beginPath(); ctx.arc(grip.x - 2, grip.y + 20, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#565b61';
  ctx.beginPath(); ctx.arc(grip.x - 2, grip.y + 20, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#565b61';
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(grip.x - 2, grip.y + 20); ctx.lineTo(grip.x + 8, grip.y + 29); ctx.stroke();
  ctx.fillStyle = '#3c4046';
  ctx.beginPath(); ctx.arc(grip.x + 9, grip.y + 30, 3.4, 0, Math.PI * 2); ctx.fill();
  // Hands wrapped on the grip, front hand ahead of the reel.
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(ax + 44, ay - 84, 7.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(ax + 58, ay - 92, 7.5, 0, Math.PI * 2); ctx.fill();
  void hour;
  return tip;
}
