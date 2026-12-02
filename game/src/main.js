// Night Bus 03:00 — boot and the frame loop. One rule learned in ten seconds:
// steer the bus, pick up everyone waving, dodge everything else.

import { VIEW } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createWorld, updateWorld } from './world.js';
import { draw } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);

const world = createWorld(seed);
try {
  const saved = Number(localStorage.getItem('nightBusBest') || 0);
  if (saved > 0) world.best = saved;
} catch { /* storage unavailable in some embeds */ }

const input = createInput(canvas);
const audio = createAudio();
let shotDone = false;

if (params.get('shot')) {
  applyShot(world, params.get('shot'));
  shotDone = true;
}

// Headless self-test (?selftest=play|over): an autopilot steers toward the
// nearest waving passenger and away from hazards, then reports the state
// into the page so a headless run can read it back with --dump-dom.
const selftest = params.get('selftest');
const report = document.createElement('div');
report.id = 'selftest';
document.body.appendChild(report);
function autopilot() {
  let nearest = null;
  for (const p of world.passengers) {
    if (p.y < world.busY - 40 && (!nearest || p.y > nearest.y)) nearest = p;
  }
  let lane = nearest ? nearest.lane : 1;
  for (const h of world.hazards) {
    if (h.lane === lane && h.y < world.busY && h.y > world.busY - 260) {
      lane = lane === 0 ? 1 : 0;
      break;
    }
  }
  input.clickLane = lane;
  if (world.time > 2 && world.honkCooldown <= 0) input.honk = true;
}
if (selftest === 'over') {
  world.screen = 'playing';
  world.fuel = 0.4;
  world.lives = 1;
}
if (selftest) {
  const tick = () => {
    if (selftest === 'play' && world.screen === 'title') world.screen = 'playing';
    if (world.screen === 'playing') autopilot();
    report.textContent = 'SELFTEST ' + JSON.stringify(window.__nightBus.state()) +
      ' frames=' + frames + ' t=' + Math.round(performance.now());
    if (world.time > 14 || world.screen === 'over') report.textContent += ' DONE';
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

let last = performance.now();
let frames = 0;
window.addEventListener('error', (e) => {
  report.textContent = 'SELFTEST ERROR ' + e.message;
});
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  frames += 1;
  if (!shotDone) {
    updateWorld(world, input, audio, dt);
    input.endFrame();
  }
  draw(ctx, world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hook: headless runs read the state straight off the window.
window.__nightBus = {
  world,
  start: () => { world.screen = 'playing'; },
  state: () => ({
    screen: world.screen,
    score: world.score,
    lives: world.lives,
    fuel: Math.round(world.fuel),
    stop: world.stop,
    route: world.route,
    combo: world.combo,
    fares: world.fares,
    passengers: world.passengers.length,
    hazards: world.hazards.length,
  }),
};
