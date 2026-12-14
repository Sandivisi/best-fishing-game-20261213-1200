// Procedural fish portraits. Each species is drawn from its palette
// and pattern so a perch never looks like a pike, even shrunk down.

function bodyPath(ctx, len, h) {
  ctx.beginPath();
  ctx.moveTo(-len * 0.5, 0);
  ctx.quadraticCurveTo(-len * 0.18, -h * 0.62, len * 0.22, -h * 0.42);
  ctx.quadraticCurveTo(len * 0.48, -h * 0.18, len * 0.5, 0);
  ctx.quadraticCurveTo(len * 0.48, h * 0.2, len * 0.2, h * 0.44);
  ctx.quadraticCurveTo(-len * 0.2, h * 0.62, -len * 0.5, 0);
  ctx.closePath();
}

function tailFin(ctx, len, h, wag, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  const tx = -len * 0.48;
  const sway = wag * h * 0.35;
  ctx.moveTo(tx, 0);
  ctx.quadraticCurveTo(tx - len * 0.22, -h * 0.55 + sway, tx - len * 0.3, -h * 0.62 + sway);
  ctx.quadraticCurveTo(tx - len * 0.16, sway * 0.4, tx - len * 0.3, h * 0.62 + sway);
  ctx.quadraticCurveTo(tx - len * 0.2, h * 0.5 + sway, tx, 0);
  ctx.fill();
}

function dorsalFin(ctx, len, h, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-len * 0.22, -h * 0.42);
  ctx.quadraticCurveTo(len * 0.02, -h * 0.95, len * 0.24, -h * 0.4);
  ctx.quadraticCurveTo(0, -h * 0.28, -len * 0.22, -h * 0.42);
  ctx.fill();
}

function pectoralFin(ctx, len, h, wag, color) {
  ctx.fillStyle = color;
  ctx.save();
  ctx.translate(len * 0.18, h * 0.18);
  ctx.rotate(0.7 + wag * 0.35);
  ctx.beginPath();
  ctx.ellipse(0, h * 0.22, len * 0.07, h * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintPattern(ctx, sp, len, h) {
  ctx.save();
  bodyPath(ctx, len, h);
  ctx.clip();
  if (sp.pattern === 'stripes' || sp.pattern === 'bands') {
    ctx.fillStyle = 'rgba(40,30,20,0.35)';
    const n = sp.pattern === 'stripes' ? 6 : 4;
    for (let i = 0; i < n; i++) {
      const x = -len * 0.34 + i * (len * 0.68 / n);
      ctx.beginPath();
      ctx.ellipse(x, 0, len * 0.035, h * 0.62, 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === 'rainbow') {
    const grad = ctx.createLinearGradient(0, -h * 0.3, 0, h * 0.35);
    grad.addColorStop(0, 'rgba(90,160,90,0)');
    grad.addColorStop(0.45, 'rgba(240,120,160,0.75)');
    grad.addColorStop(0.7, 'rgba(250,180,90,0.7)');
    grad.addColorStop(1, 'rgba(250,180,90,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(-len * 0.5, -h * 0.35, len, h * 0.75);
    ctx.fillStyle = 'rgba(50,60,50,0.5)';
    for (let i = 0; i < 26; i++) {
      const x = -len * 0.42 + ((i * 37) % 100) / 100 * len * 0.84;
      const y = -h * 0.4 + ((i * 53) % 100) / 100 * h * 0.8;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1.2, len * 0.012), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === 'lateral') {
    ctx.fillStyle = 'rgba(30,50,30,0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 0, len * 0.46, h * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (sp.pattern === 'patches' || sp.pattern === 'glow') {
    ctx.fillStyle = sp.pattern === 'glow' ? 'rgba(255,240,180,0.8)' : sp.fin;
    const blobs = [[-0.28, -0.18, 0.16], [0.02, 0.16, 0.2], [0.3, -0.12, 0.13], [-0.05, -0.3, 0.11]];
    for (const [bx, by, br] of blobs) {
      ctx.beginPath();
      ctx.ellipse(bx * len, by * h, br * len * 0.55, br * h * 0.9, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === 'spots') {
    ctx.fillStyle = 'rgba(240,245,190,0.85)';
    for (let i = 0; i < 30; i++) {
      const x = -len * 0.44 + ((i * 41) % 100) / 100 * len * 0.86;
      const y = -h * 0.38 + ((i * 67) % 100) / 100 * h * 0.72;
      ctx.beginPath();
      ctx.ellipse(x, y, len * 0.028, h * 0.07, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // pale belly wash along the bottom
  const belly = ctx.createLinearGradient(0, 0, 0, h * 0.6);
  belly.addColorStop(0, 'rgba(255,255,255,0)');
  belly.addColorStop(1, sp.belly);
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = belly;
  ctx.fillRect(-len * 0.55, 0, len * 1.1, h * 0.65);
  ctx.globalAlpha = 1;
  ctx.restore();
}

function paintFace(ctx, sp, len, h) {
  // gill curve
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = Math.max(1.5, len * 0.014);
  ctx.beginPath();
  ctx.arc(len * 0.24, 0, h * 0.42, -1.1, 1.1);
  ctx.stroke();
  // eye
  const ex = len * 0.36;
  const ey = -h * 0.14;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(ex, ey, Math.max(2.5, len * 0.045), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#18222e';
  ctx.beginPath();
  ctx.arc(ex + len * 0.012, ey, Math.max(1.4, len * 0.026), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(ex + len * 0.02, ey - len * 0.014, Math.max(0.8, len * 0.01), 0, Math.PI * 2);
  ctx.fill();
  // mouth: pike and bass get a proper jaw
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = Math.max(1.5, len * 0.016);
  ctx.beginPath();
  if (sp.id === 'pike' || sp.id === 'bass') {
    ctx.moveTo(len * 0.5, h * 0.02);
    ctx.quadraticCurveTo(len * 0.38, h * 0.16, len * 0.3, h * 0.1);
  } else {
    ctx.arc(len * 0.46, h * 0.06, len * 0.045, 0.4, 2.4);
  }
  ctx.stroke();
  if (sp.pattern === 'whiskers') {
    ctx.strokeStyle = 'rgba(230,238,250,0.9)';
    ctx.lineWidth = Math.max(1.2, len * 0.01);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.47, h * 0.08);
      ctx.quadraticCurveTo(len * 0.62, h * (0.08 + 0.22 * s), len * 0.72, h * (0.05 + 0.34 * s));
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(len * 0.45, h * 0.14);
      ctx.quadraticCurveTo(len * 0.58, h * (0.2 + 0.2 * s), len * 0.66, h * (0.3 + 0.26 * s));
      ctx.stroke();
    }
  }
}

// Draw one fish centred on (x, y). dir is 1 facing right, -1 left.
// wag is -1..1 tail swing; alpha lets underwater fish sit in the lake.
export function drawFish(ctx, sp, x, y, len, dir, wag, alpha = 1, tilt = 0) {
  const slim = sp.id === 'pike' ? 0.24 : sp.id === 'catfish' ? 0.3 : 0.38;
  const h = len * slim;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(tilt * dir);
  ctx.scale(dir, 1);
  if (sp.pattern === 'glow') {
    ctx.save();
    ctx.globalAlpha = alpha * 0.35;
    ctx.fillStyle = '#ffd970';
    ctx.beginPath();
    ctx.ellipse(0, 0, len * 0.72, h * 0.95, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  tailFin(ctx, len, h, wag, sp.fin);
  dorsalFin(ctx, len, h, sp.fin);
  const grad = ctx.createLinearGradient(0, -h * 0.6, 0, h * 0.6);
  grad.addColorStop(0, sp.body);
  grad.addColorStop(1, sp.belly);
  bodyPath(ctx, len, h);
  ctx.fillStyle = grad;
  ctx.fill();
  paintPattern(ctx, sp, len, h);
  bodyPath(ctx, len, h);
  ctx.strokeStyle = 'rgba(20,35,50,0.35)';
  ctx.lineWidth = Math.max(1, len * 0.01);
  ctx.stroke();
  pectoralFin(ctx, len, h, wag, sp.fin);
  paintFace(ctx, sp, len, h);
  ctx.restore();
}
