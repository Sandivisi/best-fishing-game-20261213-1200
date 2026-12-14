// The dawn lake itself: sky, sun, hills, pines, water, dock, boat
// and the angler. Pure Canvas 2D shapes, redrawn every frame so the
// light can warm up as the morning goes on.

export const VIEW = { w: 1280, h: 720, waterY: 402, dockY: 438, dockEnd: 392 };
export const ANGLER = { x: 248, feetY: 438 };
export const ROD_TIP = { x: 486, y: 252 };

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function mixColor(c1, c2, t) {
  const p = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const a = p(c1);
  const b = p(c2);
  const m = a.map((v, i) => Math.round(lerp(v, b[i], t)));
  return `rgb(${m[0]},${m[1]},${m[2]})`;
}

export function drawSky(ctx, day01, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.waterY);
  grad.addColorStop(0, mixColor('#35507e', '#5d9fd6', day01));
  grad.addColorStop(0.45, mixColor('#c97b8a', '#a8d3ee', day01));
  grad.addColorStop(0.78, mixColor('#f6a86b', '#fdeec9', day01));
  grad.addColorStop(1, mixColor('#ffd9a0', '#fff6da', day01));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.w, VIEW.waterY + 2);

  // the sun climbs and pales as the session runs
  const sunX = 905;
  const sunY = lerp(372, 168, day01);
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 240);
  glow.addColorStop(0, 'rgba(255,214,140,0.85)');
  glow.addColorStop(0.35, 'rgba(255,180,110,0.35)');
  glow.addColorStop(1, 'rgba(255,180,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 260, sunY - 260, 520, 520);
  ctx.fillStyle = mixColor('#ffdf9e', '#fff7dd', day01);
  ctx.beginPath();
  ctx.arc(sunX, sunY, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 38, 0, Math.PI * 2);
  ctx.fill();

  // slow dawn clouds
  ctx.fillStyle = 'rgba(255,235,225,0.55)';
  const clouds = [[180, 96, 1.1], [520, 64, 0.8], [1010, 110, 1.25], [720, 140, 0.65]];
  for (const [cx, cy, s] of clouds) {
    const drift = ((t * 6 * s + cx) % 1500) - 120;
    for (const [ox, oy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [8, -14, 24]]) {
      ctx.beginPath();
      ctx.ellipse(drift + ox * s, cy + oy * s, r * 1.7 * s, r * 0.62 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // early birds
  ctx.strokeStyle = 'rgba(40,55,80,0.7)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const bx = ((t * 26 + i * 230) % 1450) - 90;
    const by = 92 + i * 26 + Math.sin(t * 1.7 + i * 2) * 7;
    const flap = Math.sin(t * 9 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
    ctx.stroke();
  }
}

function pine(ctx, x, baseY, h, color) {
  ctx.fillStyle = '#5a4030';
  ctx.fillRect(x - 3, baseY - h * 0.16, 6, h * 0.16);
  ctx.fillStyle = color;
  for (let i = 0; i < 3; i++) {
    const w = h * (0.42 - i * 0.1);
    const y = baseY - h * (0.12 + i * 0.27);
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.lineTo(x, y - h * 0.42);
    ctx.lineTo(x + w / 2, y);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawHills(ctx, day01) {
  // far ridge
  ctx.fillStyle = mixColor('#6d7fa8', '#7fa6c9', day01);
  ctx.beginPath();
  ctx.moveTo(0, VIEW.waterY);
  ctx.lineTo(0, 300);
  ctx.quadraticCurveTo(210, 196, 430, 282);
  ctx.quadraticCurveTo(640, 356, 850, 252);
  ctx.quadraticCurveTo(1060, 160, 1280, 286);
  ctx.lineTo(1280, VIEW.waterY);
  ctx.closePath();
  ctx.fill();
  // snow-kissed caps
  ctx.fillStyle = 'rgba(255,244,230,0.85)';
  for (const [x, y, s] of [[430, 262, 1], [1068, 196, 0.8]]) {
    ctx.beginPath();
    ctx.moveTo(x - 52 * s, y + 26 * s);
    ctx.quadraticCurveTo(x, y - 18 * s, x + 52 * s, y + 26 * s);
    ctx.quadraticCurveTo(x + 18 * s, y + 8 * s, x, y + 20 * s);
    ctx.quadraticCurveTo(x - 20 * s, y + 6 * s, x - 52 * s, y + 26 * s);
    ctx.fill();
  }
  // near tree line
  ctx.fillStyle = mixColor('#33523f', '#3f6b4a', day01);
  ctx.beginPath();
  ctx.moveTo(0, VIEW.waterY);
  ctx.lineTo(0, 352);
  ctx.quadraticCurveTo(320, 316, 640, 356);
  ctx.quadraticCurveTo(980, 392, 1280, 344);
  ctx.lineTo(1280, VIEW.waterY);
  ctx.closePath();
  ctx.fill();
  const treeColor = mixColor('#274435', '#2f5c3e', day01);
  const trees = [36, 92, 150, 470, 540, 612, 700, 1120, 1186, 1246];
  trees.forEach((x, i) => pine(ctx, x, VIEW.waterY - 4, 74 + ((i * 37) % 46), treeColor));
}

export function drawWater(ctx, day01, t) {
  const grad = ctx.createLinearGradient(0, VIEW.waterY, 0, VIEW.h);
  grad.addColorStop(0, 'rgba(84,166,196,0.62)');
  grad.addColorStop(0.35, 'rgba(38,110,158,0.72)');
  grad.addColorStop(1, 'rgba(16,58,96,0.88)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, VIEW.waterY, VIEW.w, VIEW.h - VIEW.waterY);

  // sun glitter path
  ctx.save();
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 26; i++) {
    const y = VIEW.waterY + 12 + i * 11;
    const wob = Math.sin(t * 2.2 + i * 1.9) * 26;
    const len = 26 + i * 4.5 + Math.sin(t * 3 + i) * 12;
    ctx.strokeStyle = i % 2 ? 'rgba(255,220,150,0.75)' : 'rgba(255,240,200,0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(905 + wob - len / 2, y);
    ctx.lineTo(905 + wob + len / 2, y);
    ctx.stroke();
  }
  ctx.restore();

  // rolling surface waves
  for (let row = 0; row < 5; row++) {
    const y = VIEW.waterY + 4 + row * 34;
    ctx.strokeStyle = `rgba(230,248,255,${0.5 - row * 0.08})`;
    ctx.lineWidth = row === 0 ? 3.5 : 2.2;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.w; x += 16) {
      const yy = y + Math.sin(x * 0.018 + t * (1.6 + row * 0.22) + row * 2.1) * (3 + row);
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }

  // lake bed with stones and weed
  ctx.fillStyle = 'rgba(24,52,66,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, VIEW.h);
  ctx.lineTo(0, 690);
  ctx.quadraticCurveTo(420, 664, 820, 686);
  ctx.quadraticCurveTo(1080, 700, 1280, 682);
  ctx.lineTo(1280, VIEW.h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(120,140,150,0.5)';
  for (let i = 0; i < 16; i++) {
    const x = 60 + ((i * 173) % 1160);
    const y = 692 + ((i * 29) % 20);
    ctx.beginPath();
    ctx.ellipse(x, y, 16 + (i % 4) * 7, 7 + (i % 3) * 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(70,160,110,0.65)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const x = 90 + ((i * 211) % 1120);
    const sway = Math.sin(t * 1.4 + i * 1.3) * 9;
    ctx.beginPath();
    ctx.moveTo(x, 706);
    ctx.quadraticCurveTo(x + sway, 668, x + sway * 1.7, 636 - (i % 3) * 16);
    ctx.stroke();
  }
}

export function drawReeds(ctx, t) {
  // reed bed at the far right: the pike hide here
  for (let i = 0; i < 15; i++) {
    const x = 1152 + i * 9 + ((i * 13) % 7);
    const h = 96 + ((i * 41) % 54);
    const sway = Math.sin(t * 1.3 + i * 0.8) * 6;
    ctx.strokeStyle = i % 3 ? '#3e7d4e' : '#5da05f';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.waterY + 66);
    ctx.quadraticCurveTo(x + sway * 0.4, VIEW.waterY + 66 - h * 0.6, x + sway, VIEW.waterY + 66 - h);
    ctx.stroke();
    if (i % 4 === 1) {
      ctx.fillStyle = '#7a4a2b';
      ctx.beginPath();
      ctx.ellipse(x + sway, VIEW.waterY + 58 - h, 5, 15, sway * 0.02, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawBoat(ctx, t) {
  const x = 742;
  const y = VIEW.waterY + 6 + Math.sin(t * 1.5) * 3;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 1.5 + 0.6) * 0.02);
  ctx.fillStyle = '#8a5a34';
  ctx.beginPath();
  ctx.moveTo(-72, 0);
  ctx.lineTo(72, 0);
  ctx.quadraticCurveTo(56, 30, 26, 34);
  ctx.lineTo(-30, 34);
  ctx.quadraticCurveTo(-58, 28, -72, 0);
  ctx.fill();
  ctx.fillStyle = '#a9713f';
  ctx.fillRect(-72, -7, 144, 9);
  ctx.fillStyle = '#6e4525';
  ctx.fillRect(-34, -16, 68, 10);
  // lantern still lit from the night crossing
  ctx.strokeStyle = '#4a3421';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(52, -6);
  ctx.lineTo(52, -44);
  ctx.stroke();
  const flicker = 0.75 + Math.sin(t * 11) * 0.12;
  const lamp = ctx.createRadialGradient(52, -52, 2, 52, -52, 34);
  lamp.addColorStop(0, `rgba(255,214,130,${flicker})`);
  lamp.addColorStop(1, 'rgba(255,214,130,0)');
  ctx.fillStyle = lamp;
  ctx.fillRect(14, -90, 76, 76);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(52, -52, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4a3421';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(45, -62, 14, 20);
  // coiled rope and a spare bucket
  ctx.strokeStyle = '#c9b18a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(-44, -10, 15, 6, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#c9503c';
  ctx.beginPath();
  ctx.moveTo(-16, -22);
  ctx.lineTo(4, -22);
  ctx.lineTo(1, -6);
  ctx.lineTo(-13, -6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawDock(ctx) {
  const y = VIEW.dockY;
  // posts going into the water
  ctx.fillStyle = '#5f4128';
  for (const x of [26, 150, 272, 366]) ctx.fillRect(x, y, 17, 118);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (const x of [26, 150, 272, 366]) ctx.fillRect(x, y + 62, 17, 56);
  // deck planks
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 ? '#9a6a3e' : '#a97747';
    ctx.fillRect(-6 + i * 58, y - 13, 55, 15);
  }
  ctx.fillStyle = '#7c552f';
  ctx.fillRect(-6, y + 2, VIEW.dockEnd + 8, 8);
  ctx.strokeStyle = 'rgba(70,45,22,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 7; i++) {
    ctx.beginPath();
    ctx.moveTo(-6 + i * 58, y - 13);
    ctx.lineTo(-6 + i * 58, y + 2);
    ctx.stroke();
  }
  // tackle box, bucket and thermos waiting by the angler's feet
  ctx.fillStyle = '#2e7d74';
  ctx.fillRect(96, y - 48, 74, 35);
  ctx.fillStyle = '#25665e';
  ctx.fillRect(96, y - 48, 74, 11);
  ctx.strokeStyle = '#173f3a';
  ctx.lineWidth = 3;
  ctx.strokeRect(96, y - 48, 74, 35);
  ctx.beginPath();
  ctx.arc(133, y - 48, 17, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(124, y - 34, 18, 9);
  ctx.fillStyle = '#c9503c';
  ctx.beginPath();
  ctx.moveTo(322, y - 44);
  ctx.lineTo(362, y - 44);
  ctx.lineTo(356, y - 13);
  ctx.lineTo(328, y - 13);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(190,230,250,0.9)';
  ctx.beginPath();
  ctx.ellipse(342, y - 44, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#38618c';
  ctx.fillRect(196, y - 42, 15, 29);
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(196, y - 42, 15, 7);
}

// bend: 0 relaxed, 1 rod doubled over. lean shifts the angler's weight.
export function drawAngler(ctx, t, bend, lean) {
  const x = ANGLER.x;
  const feet = ANGLER.feetY - 13;
  const bob = Math.sin(t * 2.1) * 1.6;
  const hipY = feet - 74 + bob;
  const shoulderY = hipY - 62;
  const leanX = lean * 16;

  ctx.lineCap = 'round';
  // legs in waders and boots
  ctx.strokeStyle = '#3d5a45';
  ctx.lineWidth = 17;
  ctx.beginPath();
  ctx.moveTo(x - 4, hipY);
  ctx.lineTo(x - 20, feet - 8);
  ctx.moveTo(x + 8, hipY);
  ctx.lineTo(x + 30 + lean * 10, feet - 8);
  ctx.stroke();
  ctx.fillStyle = '#26332b';
  ctx.fillRect(x - 38, feet - 11, 34, 11);
  ctx.fillRect(x + 16 + lean * 10, feet - 11, 36, 11);

  // jacket torso
  ctx.fillStyle = '#e4572e';
  ctx.beginPath();
  ctx.moveTo(x - 27, hipY + 8);
  ctx.quadraticCurveTo(x - 32 + leanX, shoulderY + 14, x - 18 + leanX, shoulderY - 6);
  ctx.lineTo(x + 24 + leanX, shoulderY - 4);
  ctx.quadraticCurveTo(x + 34 + leanX, hipY - 8, x + 27, hipY + 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c94a26';
  ctx.fillRect(x - 27, hipY - 2, 55, 10);
  // vest pockets
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(x - 20 + leanX * 0.6, shoulderY + 26, 17, 15);
  ctx.fillRect(x + 6 + leanX * 0.6, shoulderY + 26, 17, 15);

  // head, cap and a hopeful grin
  const headX = x + 6 + leanX;
  const headY = shoulderY - 30;
  ctx.fillStyle = '#f0b98a';
  ctx.beginPath();
  ctx.arc(headX, headY, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e7d74';
  ctx.beginPath();
  ctx.arc(headX, headY - 5, 22, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.fillRect(headX + 8, headY - 12, 30, 7);
  ctx.fillStyle = '#263238';
  ctx.beginPath();
  ctx.arc(headX + 11, headY + 1, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5a34';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(headX + 9, headY + 8, 7, 0.15, 1.5);
  ctx.stroke();
  ctx.fillStyle = 'rgba(240,130,110,0.55)';
  ctx.beginPath();
  ctx.arc(headX + 2, headY + 9, 5.5, 0, Math.PI * 2);
  ctx.fill();

  // arms reaching to the rod grip
  const gripX = x + 58 + leanX;
  const gripY = shoulderY + 34 - bend * 10;
  ctx.strokeStyle = '#e4572e';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(x + 16 + leanX, shoulderY + 12);
  ctx.quadraticCurveTo(x + 44 + leanX, shoulderY + 30, gripX, gripY);
  ctx.stroke();
  ctx.strokeStyle = '#c94a26';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(x - 8 + leanX, shoulderY + 16);
  ctx.quadraticCurveTo(x + 26 + leanX, shoulderY + 48, gripX - 16, gripY + 12);
  ctx.stroke();
  ctx.fillStyle = '#f0b98a';
  ctx.beginPath();
  ctx.arc(gripX, gripY, 8.5, 0, Math.PI * 2);
  ctx.arc(gripX - 16, gripY + 12, 8, 0, Math.PI * 2);
  ctx.fill();

  // the rod: a quadratic curve whose tip drops as the fish pulls
  const tipX = ROD_TIP.x - bend * 66;
  const tipY = ROD_TIP.y + bend * 88;
  const ctrlX = (gripX + tipX) / 2 + 26;
  const ctrlY = (gripY + tipY) / 2 - 58 + bend * 66;
  ctx.strokeStyle = '#4a3421';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(gripX - 34, gripY + 20);
  ctx.lineTo(gripX + 12, gripY - 6);
  ctx.stroke();
  ctx.strokeStyle = '#7a4a2b';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(gripX, gripY);
  ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = '#a9713f';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(ctrlX - 30, ctrlY + 8);
  ctx.quadraticCurveTo((ctrlX + tipX) / 2, (ctrlY + tipY) / 2 - 6, tipX, tipY);
  ctx.stroke();
  // reel drum
  ctx.fillStyle = '#38618c';
  ctx.beginPath();
  ctx.arc(gripX + 4, gripY + 17, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9e6f2';
  ctx.beginPath();
  ctx.arc(gripX + 4, gripY + 17, 5.5, 0, Math.PI * 2);
  ctx.fill();
  return { tipX, tipY, gripX, gripY };
}

export function drawLine(ctx, tip, target, sag) {
  ctx.strokeStyle = 'rgba(250,252,255,0.92)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(tip.tipX, tip.tipY);
  const midX = (tip.tipX + target.x) / 2;
  const midY = (tip.tipY + target.y) / 2 + sag;
  ctx.quadraticCurveTo(midX, midY, target.x, target.y);
  ctx.stroke();
}

export function drawBobber(ctx, x, y, dunk) {
  ctx.save();
  ctx.translate(x, y + dunk * 13);
  ctx.rotate(dunk * 0.5);
  ctx.fillStyle = '#f4f1e6';
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#e4572e';
  ctx.beginPath();
  ctx.arc(0, 0, 11, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(30,45,60,0.4)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#263238';
  ctx.fillRect(-1.6, -22, 3.2, 12);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(0, -24, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawRipple(ctx, ripple) {
  const p = ripple.age / ripple.life;
  ctx.save();
  ctx.globalAlpha = (1 - p) * 0.75;
  ctx.strokeStyle = '#eaf7ff';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(ripple.x, ripple.y, 8 + p * ripple.size, (8 + p * ripple.size) * 0.3, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = (1 - p) * 0.4;
  ctx.beginPath();
  ctx.ellipse(ripple.x, ripple.y, 4 + p * ripple.size * 0.62, (4 + p * ripple.size * 0.62) * 0.3, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawSplash(ctx, drop) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, 1 - drop.age / drop.life);
  ctx.fillStyle = '#eaf7ff';
  ctx.beginPath();
  ctx.ellipse(drop.x, drop.y, drop.r, drop.r * 1.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
