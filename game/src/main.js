// Sunrise Reel entry point: wires the canvas, keyboard and mouse
// into the game and runs the frame loop with a clamped timestep.

import { SunriseReel } from './game.js';

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');
const game = new SunriseReel();

// Exposed for play-testing and curious anglers in the console.
window.SUNRISE_REEL = game;

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

let mouseHeld = false;
canvas.addEventListener('pointerdown', (event) => {
  const p = toGameCoords(event);
  if (game.click(p.x, p.y)) return;
  mouseHeld = true;
  game.press();
});
window.addEventListener('pointerup', () => {
  if (mouseHeld) {
    mouseHeld = false;
    game.release();
  }
});

let spaceHeld = false;
window.addEventListener('keydown', (event) => {
  if (event.code === 'Space') {
    event.preventDefault();
    if (!spaceHeld && !event.repeat) {
      spaceHeld = true;
      game.press();
    }
    return;
  }
  if (['ArrowUp', 'ArrowDown'].includes(event.code)) event.preventDefault();
  if (!event.repeat) game.key(event.code);
});
window.addEventListener('keyup', (event) => {
  if (event.code === 'Space') {
    spaceHeld = false;
    if (!mouseHeld) game.release();
  }
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.update(dt);
  game.draw(ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
