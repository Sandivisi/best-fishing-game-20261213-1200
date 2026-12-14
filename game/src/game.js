// Sunrise Reel game state and rules: casting, waiting, the bite,
// the tension reel, missions, the shop and the day's tally.
// Drawing lives in scene.js / hud.js / fish-art.js; this file decides
// what happens and in what order.

import { BAITS, BAIT_PACK, MISSIONS, SPECIES, pickSpecies, rollWeight, zoneForPower, zoneName } from './species.js';
import { SoundBank } from './audio.js';
import { drawFish } from './fish-art.js';
import {
  VIEW, ROD_TIP, drawSky, drawHills, drawWater, drawReeds, drawBoat,
  drawDock, drawAngler, drawLine, drawBobber, drawRipple, drawSplash,
} from './scene.js';
import {
  SHOP_RECTS, drawTopBar, drawMission, drawDayLog, drawShop, drawPrompt,
  drawPowerMeter, drawTensionMeter, drawBiteMark, drawCatchCard,
  drawToast, drawPaused, drawEndScreen, drawControlsHint,
} from './hud.js';

const DAY_SECONDS = 90;
const CAST_MIN_X = 560;
const CAST_MAX_X = 1140;

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class SunriseReel {
  constructor(seed = 20261213) {
    this.sound = new SoundBank();
    this.seed = seed;
    this.reset(seed);
  }

  reset(seed) {
    this.rng = mulberry32(seed);
    this.t = 0;
    this.mode = 'ready';
    this.paused = false;
    this.holding = false;
    this.timeLeft = DAY_SECONDS;
    this.pendingOver = false;
    this.score = 0;
    this.coins = 40;
    this.bait = 10;
    this.baitTier = 0;
    this.ownedBaits = new Set(['worm']);
    this.log = [];
    this.collection = new Set();
    this.totalKg = 0;
    this.dayWorth = 0;
    this.best = null;
    this.missionIdx = 0;
    this.casts = 0;
    this.power = 0;
    this.powerDir = 1;
    this.castZone = 'open';
    this.bobber = { x: ROD_TIP.x, y: ROD_TIP.y, fromX: ROD_TIP.x, fromY: ROD_TIP.y, toX: 800, anim: 0 };
    this.depthY = 545;
    this.waitTimer = 0;
    this.waitTotal = 1;
    this.nibbles = 0;
    this.biteTimer = 0;
    this.hooked = null;
    this.lastCatch = null;
    this.cardTimer = 0;
    this.escapeReason = '';
    this.escapeTimer = 0;
    this.prompt = '';
    this.toast = '';
    this.toastAge = 99;
    this.ripples = [];
    this.drops = [];
    this.rippleClock = 0;
    this.school = [];
    for (let i = 0; i < 15; i++) this.school.push(this.makeSwimmer(true));
    this.suitor = null;
  }

  restart() {
    this.seed += 1;
    this.reset(this.seed);
  }

  get day01() {
    return Math.min(1, Math.max(0, 1 - this.timeLeft / DAY_SECONDS));
  }

  makeSwimmer(anywhere) {
    const common = SPECIES.slice(0, 6);
    const sp = common[Math.floor(this.rng() * common.length)];
    const dir = this.rng() < 0.5 ? 1 : -1;
    return {
      species: sp,
      x: anywhere ? 440 + this.rng() * 800 : (dir > 0 ? 420 : 1240),
      y: 458 + this.rng() * 186,
      homeY: 458 + this.rng() * 186,
      dir,
      speed: 15 + this.rng() * 24,
      len: 40 + this.rng() * 40,
      phase: this.rng() * Math.PI * 2,
    };
  }

  currentMission() {
    return MISSIONS[this.missionIdx] || null;
  }

  missionProgress(m) {
    if (m.measure === 'count') return this.log.length;
    if (m.measure === 'kg') return this.totalKg;
    if (m.measure === 'species') return this.collection.size;
    if (m.measure === 'best') return this.best ? this.best.kg : 0;
    return 0;
  }

  zoneLabel() {
    return zoneName(this.castZone);
  }

  showToast(text) {
    this.toast = text;
    this.toastAge = 0;
  }

  // ---- input -------------------------------------------------------

  press() {
    this.sound.wake();
    if (this.paused) return;
    this.holding = true;
    if (this.mode === 'ready') {
      if (this.bait <= 0) {
        this.showToast(this.coins >= BAIT_PACK.price ? 'Out of bait — buy a pack below' : 'Out of bait and coins');
        return;
      }
      this.mode = 'charging';
      this.power = 0;
      this.powerDir = 1;
    } else if (this.mode === 'bite') {
      this.hookFish();
    } else if (this.mode === 'waiting') {
      this.mode = 'ready';
      this.suitor = null;
      this.showToast('Reeled in empty — the bait is gone');
    } else if (this.mode === 'caught' || this.mode === 'escaped') {
      this.mode = 'ready';
    } else if (this.mode === 'over') {
      this.restart();
    }
  }

  release() {
    this.holding = false;
    if (this.mode === 'charging' && !this.paused) this.launchCast();
  }

  key(code) {
    this.sound.wake();
    if (code === 'KeyP') {
      if (this.mode !== 'over') this.paused = !this.paused;
      return;
    }
    if (code === 'KeyR') {
      this.restart();
      return;
    }
    if (code === 'KeyM') {
      const muted = this.sound.toggleMute();
      this.showToast(muted ? 'Sound off' : 'Sound on');
      return;
    }
    if (this.paused) return;
    if (code === 'ArrowUp' || code === 'KeyW') this.depthY = Math.max(452, this.depthY - 26);
    if (code === 'ArrowDown' || code === 'KeyS') this.depthY = Math.min(652, this.depthY + 26);
    if (code === 'Digit1') this.shopAction('bait0');
    if (code === 'Digit2') this.shopAction('bait1');
    if (code === 'Digit3') this.shopAction('bait2');
    if (code === 'Digit4') this.shopAction('pack');
  }

  click(x, y) {
    this.sound.wake();
    for (const r of SHOP_RECTS) {
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        if (this.mode === 'ready' || this.mode === 'caught' || this.mode === 'escaped') {
          this.shopAction(r.action);
          return true;
        }
        return false;
      }
    }
    return false;
  }

  shopAction(action) {
    if (action === 'pack') {
      if (this.coins >= BAIT_PACK.price) {
        this.coins -= BAIT_PACK.price;
        this.bait += BAIT_PACK.count;
        this.sound.coin();
        this.showToast(`+${BAIT_PACK.count} bait in the bucket`);
      } else {
        this.showToast(`A bait pack costs ${BAIT_PACK.price}c`);
      }
      return;
    }
    const idx = Number(action.slice(4));
    const bait = BAITS[idx];
    if (this.ownedBaits.has(bait.id)) {
      this.baitTier = idx;
      this.showToast(`${bait.name} on the hook — ${bait.blurb.toLowerCase()}`);
    } else if (this.coins >= bait.price) {
      this.coins -= bait.price;
      this.ownedBaits.add(bait.id);
      this.baitTier = idx;
      this.sound.coin();
      this.showToast(`${bait.name} bought — ${bait.blurb.toLowerCase()}`);
    } else {
      this.showToast(`${bait.name} costs ${bait.price}c — catch more fish`);
    }
  }

  // ---- casting and waiting ----------------------------------------

  launchCast() {
    this.bait -= 1;
    this.casts += 1;
    this.castZone = this.power > 90 ? 'reeds' : zoneForPower(this.power);
    const toX = CAST_MIN_X + (this.power / 100) * (CAST_MAX_X - CAST_MIN_X);
    this.bobber = { x: ROD_TIP.x, y: ROD_TIP.y, fromX: ROD_TIP.x, fromY: ROD_TIP.y, toX, anim: 0 };
    this.mode = 'casting';
    this.sound.cast();
  }

  landCast() {
    const bait = BAITS[this.baitTier];
    const zoneFactor = this.castZone === 'shallows' ? 0.8 : this.castZone === 'deep' ? 1.15 : 1;
    const firstCast = this.casts === 1 ? 0.55 : 1;
    this.waitTotal = (2.7 / bait.biteSpeed) * zoneFactor * firstCast * (0.7 + this.rng() * 0.6);
    this.waitTimer = this.waitTotal;
    this.nibbles = 0;
    this.mode = 'waiting';
    this.spawnSplash(this.bobber.x, VIEW.waterY + 4, 16, 1);
    this.ripples.push({ x: this.bobber.x, y: VIEW.waterY + 6, age: 0, life: 1.4, size: 74 });
    this.sound.splash(false);
    // the nearest swimmer turns toward the bait
    let bestDist = Infinity;
    this.suitor = null;
    for (const fish of this.school) {
      const d = Math.abs(fish.x - this.bobber.x) + Math.abs(fish.y - this.depthY);
      if (d < bestDist) {
        bestDist = d;
        this.suitor = fish;
      }
    }
  }

  startBite() {
    this.mode = 'bite';
    this.biteTimer = 1.5;
    this.spawnSplash(this.bobber.x, VIEW.waterY + 4, 12, 0.8);
    this.ripples.push({ x: this.bobber.x, y: VIEW.waterY + 6, age: 0, life: 1.1, size: 58 });
    this.sound.bite();
  }

  hookFish() {
    const depth01 = (this.depthY - 430) / 230;
    const species = pickSpecies(this.rng, this.castZone, depth01, BAITS[this.baitTier], this.day01);
    const kg = rollWeight(this.rng, species);
    this.hooked = {
      species,
      kg,
      len: Math.min(238, 110 + kg * 24),
      progress: 0.16,
      tension: 52,
      startX: this.bobber.x,
      startY: this.depthY,
      x: this.bobber.x,
      y: this.depthY,
      surgeClock: 1.1 + this.rng() * 1.2,
      surging: false,
      surgeLeft: 0,
      snapClock: 0,
      slackClock: 0,
      splashClock: 0,
    };
    this.mode = 'reeling';
    this.suitor = null;
    this.spawnSplash(this.bobber.x, VIEW.waterY + 4, 26, 1.5);
    this.sound.hook();
  }

  loseFish(reason) {
    this.hooked = null;
    this.escapeReason = reason;
    this.escapeTimer = 1.7;
    this.mode = 'escaped';
    this.sound.escaped();
    if (this.pendingOver) this.endDay();
  }

  landFish() {
    const h = this.hooked;
    const sizeT = (h.kg - h.species.minKg) / (h.species.maxKg - h.species.minKg);
    const points = Math.round(h.species.points * (0.7 + sizeT * 0.7));
    const coins = Math.round(h.species.coins * (0.8 + sizeT * 0.6));
    const isNew = !this.collection.has(h.species.id);
    const entry = { species: h.species, kg: h.kg, points, coins };
    this.log.push(entry);
    this.collection.add(h.species.id);
    this.totalKg += h.kg;
    this.dayWorth += coins;
    this.score += points;
    this.coins += coins;
    if (!this.best || h.kg > this.best.kg) this.best = entry;
    this.lastCatch = { ...entry, isNew };
    this.hooked = null;
    this.mode = 'caught';
    this.cardTimer = 3.4;
    this.spawnSplash(452, VIEW.waterY + 4, 30, 1.7);
    this.sound.caught(h.species.rarity <= 8);
    this.checkMissions();
    if (this.pendingOver) this.endDay();
  }

  checkMissions() {
    let m = this.currentMission();
    while (m && this.missionProgress(m) >= m.goal) {
      this.coins += m.reward;
      this.showToast(`Mission done: ${m.text} (+${m.reward}c)`);
      this.sound.mission();
      this.missionIdx += 1;
      m = this.currentMission();
    }
  }

  endDay() {
    this.mode = 'over';
    this.hooked = null;
    this.pendingOver = false;
    this.sound.bell();
  }

  spawnSplash(x, y, count, power) {
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (this.rng() - 0.5) * 1.5;
      const speed = (90 + this.rng() * 190) * power;
      this.drops.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        age: 0,
        life: 0.45 + this.rng() * 0.4,
        r: 2 + this.rng() * 3.4,
      });
    }
  }

  // ---- simulation ---------------------------------------------------

  update(dt) {
    if (this.paused) return;
    this.t += dt;
    this.toastAge += dt;

    if (this.mode !== 'over') {
      this.timeLeft -= dt;
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        if (this.mode === 'reeling' || this.mode === 'caught') this.pendingOver = true;
        else this.endDay();
      }
    }

    this.updateSchool(dt);
    this.updateEffects(dt);

    if (this.mode === 'charging') {
      this.power += this.powerDir * dt * 95;
      if (this.power >= 100) { this.power = 100; this.powerDir = -1; }
      if (this.power <= 0) { this.power = 0; this.powerDir = 1; }
      this.castZone = this.power > 90 ? 'reeds' : zoneForPower(this.power);
    } else if (this.mode === 'casting') {
      const b = this.bobber;
      b.anim += dt / 0.85;
      if (b.anim >= 1) {
        b.x = b.toX;
        b.y = VIEW.waterY + 4;
        this.landCast();
      } else {
        b.x = b.fromX + (b.toX - b.fromX) * b.anim;
        b.y = b.fromY + (VIEW.waterY + 4 - b.fromY) * b.anim - Math.sin(b.anim * Math.PI) * 150;
      }
    } else if (this.mode === 'waiting') {
      this.waitTimer -= dt;
      const frac = 1 - this.waitTimer / this.waitTotal;
      if ((this.nibbles === 0 && frac > 0.42) || (this.nibbles === 1 && frac > 0.76)) {
        this.nibbles += 1;
        this.ripples.push({ x: this.bobber.x, y: VIEW.waterY + 6, age: 0, life: 0.9, size: 40 });
        this.sound.tone(880, 0.08, 'triangle', 0.07);
      }
      if (this.suitor) {
        const s = this.suitor;
        const tx = this.bobber.x - 34;
        const ty = this.depthY + 6;
        s.x += Math.sign(tx - s.x) * Math.min(Math.abs(tx - s.x), dt * 130);
        s.y += Math.sign(ty - s.y) * Math.min(Math.abs(ty - s.y), dt * 90);
        s.dir = tx >= s.x ? 1 : -1;
      }
      if (this.waitTimer <= 0) this.startBite();
    } else if (this.mode === 'bite') {
      this.biteTimer -= dt;
      if (this.biteTimer <= 0) {
        this.suitor = null;
        this.mode = 'ready';
        this.showToast('Too slow — it stole the bait');
        this.sound.escaped();
      }
    } else if (this.mode === 'reeling') {
      this.updateReel(dt);
    } else if (this.mode === 'caught') {
      this.cardTimer -= dt;
      if (this.cardTimer <= 0 && this.mode === 'caught') this.mode = 'ready';
    } else if (this.mode === 'escaped') {
      this.escapeTimer -= dt;
      if (this.escapeTimer <= 0 && this.mode === 'escaped') this.mode = 'ready';
    }

    if (this.mode === 'ready' && this.bait <= 0 && this.coins < BAIT_PACK.price && this.timeLeft > 0) {
      this.endDay();
    }
    this.updatePrompt();
  }

  updateReel(dt) {
    const h = this.hooked;
    const fight = h.species.fight;
    h.surgeClock -= dt;
    if (!h.surging && h.surgeClock <= 0) {
      h.surging = true;
      h.surgeLeft = 0.55 + this.rng() * 0.4;
      this.sound.strain();
    }
    if (h.surging) {
      h.surgeLeft -= dt;
      h.tension += 34 * fight * dt;
      h.progress -= 0.028 * fight * dt;
      if (h.surgeLeft <= 0) {
        h.surging = false;
        h.surgeClock = 1.5 + this.rng() * 1.5;
      }
    }
    if (this.holding) {
      h.tension += 57 * dt;
      const inGreen = h.tension >= 35 && h.tension <= 80;
      const rate = inGreen ? 0.25 : h.tension > 80 ? 0.1 : 0.03;
      h.progress += (rate / Math.sqrt(fight)) * dt;
      this.sound.reelTick(h.tension);
    } else {
      h.tension -= 49 * dt;
      h.progress -= 0.018 * dt;
    }
    h.tension = Math.max(0, Math.min(100, h.tension));
    h.progress = Math.max(0, Math.min(1, h.progress));

    h.snapClock = h.tension >= 99 ? h.snapClock + dt : 0;
    h.slackClock = h.tension <= 1 ? h.slackClock + dt : 0;
    if (h.snapClock > 0.55) return this.loseFish('The line snapped!');
    if (h.slackClock > 1.15) return this.loseFish('Slack line — it shook the hook');
    if (h.progress <= 0.005 && !this.holding) return this.loseFish('It slipped back into the deep');
    if (h.progress >= 1) return this.landFish();

    // where the fish is right now: dragged toward the dock, leaping late
    const p = h.progress;
    h.x = h.startX + (456 - h.startX) * p + Math.sin(this.t * 7) * 7 * (h.surging ? 2 : 1);
    h.y = h.startY + (428 - h.startY) * p;
    if (p > 0.68) {
      const leap = Math.sin(((p - 0.68) / 0.32) * Math.PI);
      h.y -= leap * 118;
    }
    h.splashClock -= dt;
    if (h.y < VIEW.waterY + 26 && h.splashClock <= 0) {
      h.splashClock = 0.22;
      this.spawnSplash(h.x, VIEW.waterY + 5, h.surging ? 14 : 7, 1.1);
      this.ripples.push({ x: h.x, y: VIEW.waterY + 7, age: 0, life: 1, size: 62 });
    }
  }

  updateSchool(dt) {
    for (const fish of this.school) {
      if (fish === this.suitor && (this.mode === 'waiting' || this.mode === 'bite')) continue;
      fish.x += fish.dir * fish.speed * dt;
      fish.y += Math.sin(this.t * 1.6 + fish.phase) * 9 * dt;
      fish.y += (fish.homeY - fish.y) * dt * 0.25;
      if (fish.x > 1252) fish.dir = -1;
      if (fish.x < 428) fish.dir = 1;
    }
  }

  updateEffects(dt) {
    for (const r of this.ripples) r.age += dt;
    this.ripples = this.ripples.filter((r) => r.age < r.life);
    for (const d of this.drops) {
      d.age += dt;
      d.vy += 640 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
    }
    this.drops = this.drops.filter((d) => d.age < d.life && d.y < VIEW.waterY + 30);
    this.rippleClock -= dt;
    if (this.rippleClock <= 0) {
      this.rippleClock = 0.9 + this.rng() * 1.1;
      const fish = this.school[Math.floor(this.rng() * this.school.length)];
      if (fish && fish.y < 520) {
        this.ripples.push({ x: fish.x, y: VIEW.waterY + 8, age: 0, life: 1.3, size: 46 });
      }
    }
  }

  updatePrompt() {
    switch (this.mode) {
      case 'ready':
        this.prompt = this.bait > 0 ? 'Hold SPACE or mouse — release to cast' : 'Out of bait — buy a pack (key 4)';
        break;
      case 'charging':
        this.prompt = 'Release to cast into the ' + this.zoneLabel() + '!';
        break;
      case 'casting':
        this.prompt = '';
        break;
      case 'waiting':
        this.prompt = this.nibbles > 0 ? '…a nibble… wait for the !' : 'Wait for the bite…  UP/DN set depth';
        break;
      case 'bite':
        this.prompt = 'NOW! Press SPACE!';
        break;
      case 'reeling':
        this.prompt = '';
        break;
      case 'caught':
        this.prompt = 'SPACE / click to cast again';
        break;
      case 'escaped':
        this.prompt = this.escapeReason;
        break;
      default:
        this.prompt = '';
    }
  }

  rodBend() {
    if (this.mode === 'reeling' && this.hooked) return 0.18 + (this.hooked.tension / 100) * 0.78;
    if (this.mode === 'charging') return 0.12 + (this.power / 100) * 0.4;
    if (this.mode === 'bite') return 0.55;
    if (this.mode === 'caught') return 0.3;
    return 0.1 + Math.sin(this.t * 1.8) * 0.03;
  }

  // ---- drawing ------------------------------------------------------

  draw(ctx) {
    drawSky(ctx, this.day01, this.t);
    drawHills(ctx, this.day01);
    drawWater(ctx, this.day01, this.t);
    drawBoat(ctx, this.t);

    for (const fish of this.school) {
      const wag = Math.sin(this.t * 7 + fish.phase) * 0.7;
      drawFish(ctx, fish.species, fish.x, fish.y, fish.len, fish.dir, wag, 0.88);
    }

    drawReeds(ctx, this.t);
    this.drawZoneBuoys(ctx);
    drawDock(ctx);

    const lean = this.mode === 'reeling' && this.hooked
      ? (this.hooked.tension - 45) / 90
      : this.mode === 'charging' ? -0.35 : 0.08;
    const tip = drawAngler(ctx, this.t, this.rodBend(), lean);

    if (this.mode === 'casting') {
      drawLine(ctx, tip, this.bobber, 26);
      drawBobber(ctx, this.bobber.x, this.bobber.y, 0);
    } else if (this.mode === 'waiting' || this.mode === 'bite') {
      const dunk = this.mode === 'bite' ? 1 : this.nibbles > 0 ? 0.35 + Math.sin(this.t * 9) * 0.2 : Math.sin(this.t * 2.6) * 0.12;
      const bobY = VIEW.waterY + 4 + Math.sin(this.t * 2.6) * 3;
      drawLine(ctx, tip, { x: this.bobber.x, y: bobY }, 34);
      // leader down to the baited hook
      ctx.strokeStyle = 'rgba(250,252,255,0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(this.bobber.x, bobY + 8);
      ctx.lineTo(this.bobber.x, this.depthY);
      ctx.stroke();
      ctx.fillStyle = this.baitTier === 2 ? '#f6c453' : this.baitTier === 1 ? '#f2a65a' : '#b5654d';
      ctx.beginPath();
      ctx.ellipse(this.bobber.x, this.depthY + 5, 5, 8, 0.4, 0, Math.PI * 2);
      ctx.fill();
      drawBobber(ctx, this.bobber.x, bobY, dunk);
      if (this.mode === 'bite') drawBiteMark(ctx, this.bobber.x, bobY, this.t);
      this.drawDepthGauge(ctx);
    } else if (this.mode === 'reeling' && this.hooked) {
      const h = this.hooked;
      const wag = Math.sin(this.t * (h.surging ? 16 : 10)) * 0.9;
      const tilt = h.progress > 0.68 ? Math.sin(((h.progress - 0.68) / 0.32) * Math.PI) * -0.5 : Math.sin(this.t * 5) * 0.08;
      drawFish(ctx, h.species, h.x, h.y, h.len, -1, wag, 1, tilt);
      drawLine(ctx, tip, { x: h.x - h.len * 0.5, y: h.y }, h.tension > 60 ? 2 : 22);
    } else if (this.mode === 'ready' || this.mode === 'charging') {
      const lureX = tip.tipX + 6;
      const lureY = tip.tipY + 34 + Math.sin(this.t * 3.2) * 5;
      drawLine(ctx, tip, { x: lureX, y: lureY }, 4);
      drawBobber(ctx, lureX, lureY, 0);
    }

    for (const r of this.ripples) drawRipple(ctx, r);
    for (const d of this.drops) drawSplash(ctx, d);

    drawTopBar(ctx, this);
    drawMission(ctx, this);
    drawDayLog(ctx, this);
    drawShop(ctx, this);
    if (this.mode === 'charging') drawPowerMeter(ctx, this);
    if (this.mode === 'reeling') drawTensionMeter(ctx, this);
    drawToast(ctx, this);
    drawPrompt(ctx, this);
    drawControlsHint(ctx);
    if (this.mode === 'caught') drawCatchCard(ctx, this);
    if (this.mode === 'over') drawEndScreen(ctx, this);
    if (this.paused) drawPaused(ctx);
  }

  drawZoneBuoys(ctx) {
    if (this.mode !== 'ready' && this.mode !== 'charging') return;
    const marks = [
      { x: CAST_MIN_X + 0.34 * (CAST_MAX_X - CAST_MIN_X), text: 'OPEN →' },
      { x: CAST_MIN_X + 0.68 * (CAST_MAX_X - CAST_MIN_X), text: 'DEEP →' },
      { x: CAST_MIN_X + 0.9 * (CAST_MAX_X - CAST_MIN_X), text: 'REEDS →' },
    ];
    for (const m of marks) {
      const y = VIEW.waterY + 10 + Math.sin(this.t * 2.4 + m.x) * 3;
      ctx.fillStyle = '#f4f1e6';
      ctx.beginPath();
      ctx.arc(m.x, y, 8, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = '#e4572e';
      ctx.beginPath();
      ctx.arc(m.x, y, 8, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.font = '700 13px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,250,238,0.92)';
      ctx.fillText(m.text, m.x + 34, y - 12);
    }
  }

  drawDepthGauge(ctx) {
    const x = 1246;
    const top = 452;
    const bottom = 652;
    ctx.save();
    ctx.fillStyle = 'rgba(255,250,238,0.88)';
    ctx.beginPath();
    ctx.roundRect(x - 13, top - 34, 26, bottom - top + 52, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(23,50,74,0.3)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#17324a';
    ctx.font = '700 12px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('UP', x, top - 18);
    ctx.fillText('DN', x, bottom + 12);
    ctx.strokeStyle = 'rgba(23,50,74,0.35)';
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x, bottom);
    ctx.stroke();
    ctx.fillStyle = '#e4572e';
    ctx.beginPath();
    ctx.arc(x, this.depthY, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
