// Drawing a fish from its species row: body, tail, fins, pattern, eye.
// The same painter draws the shadows under water, the fish on the line,
// the catch card and the logbook, so a species always looks like itself.

export function fishSize(fish, kg) {
  const [lo, hi] = fish.kg;
  const t = Math.min(1, Math.max(0, (kg - lo) / Math.max(0.01, hi - lo)));
  return fish.len * (0.72 + t * 0.55);
}

// Draw centred on (x, y), facing +x when dir=1. `wiggle` bends the tail,
// `shadow` paints the dark shape you see before you know what it is.
export function drawFish(ctx, fish, x, y, len, dir = 1, wiggle = 0, shadow = false, alpha = 1) {
  const tall = fish.tall ? 0.62 : fish.long ? 0.26 : 0.42;
  const h = len * tall;
  const bend = Math.sin(wiggle) * len * 0.06;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.globalAlpha = alpha;
  if (fish.glow && !shadow) {
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, len * 0.75);
    glow.addColorStop(0, 'rgba(255,214,120,0.35)');
    glow.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, len * 0.75, 0, Math.PI * 2);
    ctx.fill();
  }

  if (fish.form === 'eel') {
    drawEel(ctx, fish, len, wiggle, shadow, alpha);
    ctx.restore();
    return;
  }

  const body = shadow ? '#0a2e3a' : fish.colors[0];
  const deep = shadow ? '#082632' : fish.colors[1];
  const belly = shadow ? '#0d3542' : fish.belly;

  // Tail first, behind the body.
  ctx.fillStyle = deep;
  ctx.beginPath();
  const tx = -len * 0.46;
  if (fish.tail === 'fork') {
    ctx.moveTo(tx, 0);
    ctx.lineTo(tx - len * 0.3, -h * 0.85 + bend);
    ctx.lineTo(tx - len * 0.18, bend * 0.5);
    ctx.lineTo(tx - len * 0.3, h * 0.85 + bend);
  } else if (fish.tail === 'veil') {
    ctx.moveTo(tx, -h * 0.2);
    ctx.quadraticCurveTo(tx - len * 0.42, -h * 0.7 + bend, tx - len * 0.36, bend);
    ctx.quadraticCurveTo(tx - len * 0.42, h * 0.7 + bend, tx, h * 0.2);
  } else if (fish.tail === 'ribbon') {
    ctx.moveTo(tx, -h * 0.25);
    ctx.quadraticCurveTo(tx - len * 0.4, bend - h * 0.4, tx - len * 0.48, bend + h * 0.3);
    ctx.quadraticCurveTo(tx - len * 0.2, bend + h * 0.55, tx, h * 0.25);
  } else if (fish.tail === 'shark') {
    ctx.moveTo(tx, 0);
    ctx.lineTo(tx - len * 0.34, -h * 1.15 + bend);
    ctx.lineTo(tx - len * 0.12, bend * 0.4);
    ctx.lineTo(tx - len * 0.2, h * 0.55 + bend);
  } else { // fan / round
    ctx.moveTo(tx, 0);
    ctx.quadraticCurveTo(tx - len * 0.34, -h * 0.8 + bend, tx - len * 0.3, bend);
    ctx.quadraticCurveTo(tx - len * 0.34, h * 0.8 + bend, tx, 0);
  }
  ctx.closePath();
  ctx.fill();

  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -h * 0.42);
  ctx.quadraticCurveTo(len * 0.02, -h * (fish.tall ? 0.95 : 0.78), len * 0.2, -h * 0.4);
  ctx.quadraticCurveTo(0, -h * 0.3, -len * 0.18, -h * 0.42);
  ctx.fill();

  // Body outline per form, so silhouettes read at a glance: the pike is
  // a spear, the carp a round belly, the mudcat broad and flat-headed,
  // the perch deep-bodied, the sturgeon armoured with a blunt snout.
  const form = fish.form || 'plain';
  const snout = form === 'spear' ? 0.62 : form === 'sturgeon' ? 0.56 : form === 'broad' ? 0.46 : 0.52;
  const back = form === 'deep' ? 0.72 : form === 'round' ? 0.62 : form === 'spear' ? 0.4 : 0.58;
  const gut = form === 'round' ? 0.74 : form === 'deep' ? 0.66 : form === 'broad' ? 0.44 : 0.58;
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, deep);
  grad.addColorStop(0.45, body);
  grad.addColorStop(1, belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(len * snout, form === 'broad' ? h * 0.08 : 0);
  ctx.quadraticCurveTo(len * 0.3, -h * back, -len * 0.12, -h * (back - 0.08));
  ctx.quadraticCurveTo(-len * 0.44, -h * 0.34, -len * 0.48, 0);
  ctx.quadraticCurveTo(-len * 0.44, h * 0.34, -len * 0.12, h * (gut - 0.08));
  ctx.quadraticCurveTo(len * 0.28, h * gut, len * snout, form === 'broad' ? h * 0.08 : 0);
  ctx.fill();
  if (form === 'spear') {
    // Pike jaw: a long lower bill under the pointed snout.
    ctx.fillStyle = belly;
    ctx.beginPath();
    ctx.moveTo(len * 0.62, h * 0.02);
    ctx.lineTo(len * 0.34, h * 0.2);
    ctx.lineTo(len * 0.4, h * 0.3);
    ctx.quadraticCurveTo(len * 0.54, h * 0.16, len * 0.62, h * 0.02);
    ctx.fill();
  }
  if (form === 'sturgeon') {
    // Barbels under the blunt snout, scutes already in the pattern.
    ctx.strokeStyle = belly;
    ctx.lineWidth = Math.max(1, len * 0.013);
    for (const dx of [0.44, 0.5]) {
      ctx.beginPath();
      ctx.moveTo(len * dx, h * 0.14);
      ctx.quadraticCurveTo(len * (dx + 0.03), h * 0.34, len * (dx - 0.02), h * 0.46);
      ctx.stroke();
    }
  }

  if (!shadow) drawPattern(ctx, fish, len, h);

  // Pectoral fin, fluttering.
  ctx.fillStyle = deep;
  ctx.globalAlpha = alpha * 0.85;
  ctx.beginPath();
  ctx.moveTo(len * 0.16, h * 0.12);
  ctx.quadraticCurveTo(len * 0.02, h * (0.55 + Math.sin(wiggle * 1.7) * 0.12), -len * 0.08, h * 0.34);
  ctx.quadraticCurveTo(len * 0.06, h * 0.2, len * 0.16, h * 0.12);
  ctx.fill();
  ctx.globalAlpha = alpha;

  // Gill curve and jaw.
  ctx.strokeStyle = 'rgba(20,40,40,0.35)';
  ctx.lineWidth = Math.max(1, len * 0.016);
  ctx.beginPath();
  ctx.arc(len * 0.24, 0, h * 0.34, -1.15, 1.15);
  ctx.stroke();
  if (fish.jaw) {
    ctx.beginPath();
    ctx.moveTo(len * 0.52, h * 0.04);
    ctx.lineTo(len * 0.3, h * 0.16);
    ctx.stroke();
  }
  if (fish.whiskers) {
    ctx.strokeStyle = belly;
    ctx.lineWidth = Math.max(1, len * 0.014);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.48, s * h * 0.08);
      ctx.quadraticCurveTo(len * 0.66, s * h * 0.3, len * 0.6, s * h * 0.52);
      ctx.stroke();
    }
  }

  // Eye.
  if (!shadow) {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(len * 0.34, -h * 0.14, Math.min(7, Math.max(2, len * 0.045)), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#14242a';
    ctx.beginPath();
    ctx.arc(len * 0.355, -h * 0.14, Math.min(4, Math.max(1.2, len * 0.026)), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}


// The Moon Eel: a thick body in a clear S-curve, a rounded head with
// a short snout and mouth, the eye set inside the head, and a tail
// that simply tapers away — no separate tail fin.
function drawEel(ctx, fish, len, wiggle, shadow, alpha) {
  const body = shadow ? '#0a2e3a' : fish.colors[0];
  const deep = shadow ? '#082632' : fish.colors[1];
  const belly = shadow ? '#0d3542' : fish.belly;
  const seg = 30;
  const spine = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg;                       // 0 tail tip .. 1 snout
    const x = -len * 0.6 + t * len * 1.2;
    // A proper S: the spine swings one way at the tail, back through
    // the middle, and settles level at the head.
    const wave = Math.sin(wiggle * 1.6 - t * 4.6 + 0.9) * len * 0.095 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.72);
    // Half-thickness: needle tail, thick mid-body, a head bulge, then
    // a rounded snout closing the outline.
    let thick;
    if (t < 0.55) thick = len * (0.008 + 0.085 * Math.pow(t / 0.55, 1.35));
    else if (t < 0.86) thick = len * (0.093 + 0.012 * Math.sin((t - 0.55) / 0.31 * Math.PI));
    else thick = len * 0.105 * Math.sqrt(Math.max(0.02, 1 - Math.pow((t - 0.86) / 0.14, 2) * 0.92));
    spine.push({ x, y: wave, thick });
  }
  const outline = (grow) => {
    ctx.beginPath();
    spine.forEach((p, i) => {
      const y = p.y - p.thick - grow * (0.35 + p.thick);
      if (i === 0) ctx.moveTo(p.x, y); else ctx.lineTo(p.x, y);
    });
    [...spine].reverse().forEach((p) => ctx.lineTo(p.x, p.y + p.thick + grow * 0.3 * p.thick));
    ctx.closePath();
  };
  // Fin fold along the back, melting into the tapering tail.
  ctx.fillStyle = deep;
  ctx.globalAlpha = alpha * 0.5;
  outline(0.7);
  ctx.fill();
  ctx.globalAlpha = alpha;
  const grad = ctx.createLinearGradient(0, -len * 0.14, 0, len * 0.14);
  grad.addColorStop(0, deep);
  grad.addColorStop(0.5, body);
  grad.addColorStop(1, belly);
  ctx.fillStyle = grad;
  outline(0);
  ctx.fill();
  if (!shadow) {
    // Moon stripe following the S of the spine.
    ctx.strokeStyle = 'rgba(240,244,255,0.7)';
    ctx.lineWidth = Math.max(1.2, len * 0.015);
    ctx.beginPath();
    spine.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
    // Rounded head: a soft cheek, a short snout, a mouth line, and
    // the eye sitting well inside the head outline.
    const head = spine[seg - 4];
    const snout = spine[seg];
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(head.x, head.y, len * 0.085, head.thick * 0.98, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,40,40,0.55)';
    ctx.lineWidth = Math.max(1.2, len * 0.014);
    ctx.beginPath();  // mouth, curving back from the snout tip
    ctx.moveTo(snout.x - len * 0.008, snout.y + snout.thick * 0.25);
    ctx.quadraticCurveTo(head.x + len * 0.045, head.y + head.thick * 0.42, head.x + len * 0.005, head.y + head.thick * 0.34);
    ctx.stroke();
    ctx.beginPath();  // gill curve behind the cheek
    ctx.arc(head.x - len * 0.045, head.y, head.thick * 0.72, -1.1, 1.1);
    ctx.stroke();
    // Small pectoral fin behind the gill.
    ctx.fillStyle = deep;
    ctx.beginPath();
    ctx.moveTo(head.x - len * 0.05, head.y + head.thick * 0.25);
    ctx.quadraticCurveTo(head.x - len * 0.13, head.y + len * 0.11, head.x - len * 0.16, head.y + head.thick * 0.55);
    ctx.quadraticCurveTo(head.x - len * 0.09, head.y + head.thick * 0.75, head.x - len * 0.05, head.y + head.thick * 0.25);
    ctx.fill();
    // Eye inside the head, above the mouth line.
    const ex = head.x + len * 0.028;
    const ey = head.y - head.thick * 0.34;
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(ex, ey, Math.max(2.4, len * 0.03), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14242a';
    ctx.beginPath(); ctx.arc(ex + len * 0.008, ey, Math.max(1.4, len * 0.017), 0, Math.PI * 2); ctx.fill();
  }
}

function drawPattern(ctx, fish, len, h) {
  ctx.save();
  // Clip to the body so markings never spill into the water.
  ctx.beginPath();
  ctx.moveTo(len * 0.52, 0);
  ctx.quadraticCurveTo(len * 0.28, -h * 0.58, -len * 0.12, -h * 0.5);
  ctx.quadraticCurveTo(-len * 0.44, -h * 0.34, -len * 0.48, 0);
  ctx.quadraticCurveTo(-len * 0.44, h * 0.34, -len * 0.12, h * 0.5);
  ctx.quadraticCurveTo(len * 0.28, h * 0.58, len * 0.52, 0);
  ctx.clip();
  const deep = fish.colors[1];
  if (fish.pattern === 'bars') {
    ctx.fillStyle = deep;
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 5; i++) {
      const bx = len * (0.28 - i * 0.17);
      ctx.beginPath();
      ctx.ellipse(bx, 0, len * 0.035, h * 0.55, 0.18, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (fish.pattern === 'stripe') {
    ctx.fillStyle = deep;
    ctx.globalAlpha = 0.7;
    ctx.fillRect(-len * 0.5, -h * 0.09, len, h * 0.18);
    ctx.globalAlpha = 0.35;
    ctx.fillRect(-len * 0.5, h * 0.16, len, h * 0.07);
  } else if (fish.pattern === 'spots') {
    ctx.fillStyle = fish.belly;
    ctx.globalAlpha = 0.65;
    const spots = [[0.3, -0.2], [0.12, 0.12], [-0.02, -0.28], [-0.16, 0.05], [-0.3, -0.16], [0.22, 0.28], [-0.24, 0.3]];
    for (const [sx, sy] of spots) {
      ctx.beginPath();
      ctx.arc(len * sx, h * sy, len * 0.032, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (fish.pattern === 'scales') {
    ctx.strokeStyle = deep;
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = Math.max(1, len * 0.012);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 7; col++) {
        ctx.beginPath();
        ctx.arc(len * (0.34 - col * 0.13), h * (-0.3 + row * 0.2), len * 0.07, 0.15, Math.PI - 0.15);
        ctx.stroke();
      }
    }
  } else if (fish.pattern === 'patches') {
    ctx.fillStyle = fish.patch || '#e85d3d';
    const blobs = [[0.26, -0.18, 0.13], [-0.05, 0.14, 0.16], [-0.32, -0.1, 0.11], [0.05, -0.32, 0.09]];
    for (const [bx, by, br] of blobs) {
      ctx.beginPath();
      ctx.ellipse(len * bx, h * by, len * br, h * br * 1.5, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (fish.pattern === 'plates') {
    ctx.fillStyle = fish.belly;
    ctx.globalAlpha = 0.8;
    for (let i = 0; i < 6; i++) {
      const px = len * (0.3 - i * 0.14);
      ctx.beginPath();
      ctx.moveTo(px, -h * 0.34);
      ctx.lineTo(px + len * 0.045, -h * 0.12);
      ctx.lineTo(px - len * 0.045, -h * 0.12);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}
