// Night Bus 03:00 — the game state and its rules. A world is one run: score,
// lives, fuel, the combo streak, the stop the bus is working through, and the
// banners that tell the player what just happened.

import { BUS, ROAD, TUNING, mulberry32 } from './config.js';
import { spawnTick, updateEntities } from './entities.js';

export function createWorld(seed) {
  return {
    seed: seed || 1,
    rng: mulberry32(seed || 1),
    screen: 'title',        // title | playing | over
    score: 0,
    best: 0,
    lives: TUNING.livesStart,
    fuel: TUNING.fuelStart,
    combo: 1,
    streak: 0,
    topCombo: 1,
    fares: 0,               // passengers picked up this run
    route: 1,
    stop: 1,
    stopPickups: 0,
    stopTimer: TUNING.stopSeconds,
    rushTimer: 0,
    doublerTimer: 0,
    shield: false,
    coffeeTimer: 0,
    speed: TUNING.baseSpeed,
    distance: 0,
    scroll: 0,
    busX: ROAD.lanes[1],
    busY: BUS.y,
    targetLane: 1,
    invuln: 0,
    honkCooldown: 0,
    honkFlash: 0,
    banner: null,           // { text, sub, t }
    bannerTimer: 0,
    passengers: [],
    hazards: [],
    powerups: [],
    particles: [],
    floaters: [],           // floating +points text
    spawnTimers: { passenger: 0.5, hazard: 2.5, powerup: 4 },
    overReason: '',
    time: 0,
    muted: false,
  };
}

export function startGame(world, audio) {
  const best = world.best;
  const seed = world.seed;
  const fresh = createWorld(seed);
  fresh.best = best;
  fresh.screen = 'playing';
  Object.assign(world, fresh);
  world.best = best;
  if (audio) { audio.unlock(); audio.startEngine(); }
  setBanner(world, 'STOP 1 — ROUTE 1', 'pick up 6 fares before the clock runs out');
}

export function setBanner(world, text, sub) {
  world.banner = { text, sub: sub || '' };
  world.bannerTimer = 2.4;
}

function burst(world, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = world.rng() * 6.283;
    const s = 60 + world.rng() * 160;
    world.particles.push({
      x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
      life: 0.5 + world.rng() * 0.4, t: 0, color, r: 2 + world.rng() * 3,
    });
  }
}

function floater(world, x, y, text, color) {
  world.floaters.push({ x, y, text, color: color || '#fde68a', t: 0, life: 1.1 });
}

function comboFor(streak) {
  const steps = TUNING.comboSteps;
  if (streak >= 8) return steps[4];
  if (streak >= 6) return steps[3];
  if (streak >= 4) return steps[2];
  if (streak >= 2) return steps[1];
  return steps[0];
}

function applyEvent(world, ev, audio) {
  if (ev.type === 'pickup') {
    const p = ev.passenger;
    world.streak += 1;
    world.combo = comboFor(world.streak);
    world.topCombo = Math.max(world.topCombo, world.combo);
    let points = p.fare * world.combo;
    if (world.doublerTimer > 0) points *= 2;
    world.score += points;
    world.fares += 1;
    world.stopPickups += 1;
    burst(world, p.x, p.y, p.color, 10);
    floater(world, p.x, p.y - 30, `+${points} ${p.label}`, p.color);
    if (audio) audio.pickup(world.combo);
    if (world.stopPickups >= TUNING.pickupsPerStop) clearStop(world, audio);
  } else if (ev.type === 'powerup') {
    const p = ev.powerup;
    burst(world, p.x, p.y, p.color, 12);
    if (p.effect === 'coffee') {
      world.coffeeTimer = 6;
      world.score += 15;
      floater(world, p.x, p.y - 30, 'COFFEE! +15, FAST FOR 6s', p.color);
    } else if (p.effect === 'fuel') {
      world.fuel = Math.min(100, world.fuel + TUNING.fuelCan);
      floater(world, p.x, p.y - 30, `FUEL +${TUNING.fuelCan}`, p.color);
    } else if (p.effect === 'doubler') {
      world.doublerTimer = TUNING.doublerSeconds;
      floater(world, p.x, p.y - 30, 'FARE x2 FOR 12s', p.color);
    } else if (p.effect === 'shield') {
      world.shield = true;
      floater(world, p.x, p.y - 30, 'SHIELD — ONE FREE HIT', p.color);
    }
    if (audio) audio.powerup();
  } else if (ev.type === 'hit') {
    const h = ev.hazard;
    if (world.shield) {
      world.shield = false;
      world.invuln = TUNING.invulnSeconds;
      burst(world, world.busX, world.busY, '#60a5fa', 16);
      floater(world, world.busX, world.busY - 80, 'SHIELD ATE IT', '#60a5fa');
      if (audio) audio.hit();
      return;
    }
    world.lives -= 1;
    world.streak = 0;
    world.combo = 1;
    world.invuln = TUNING.invulnSeconds;
    burst(world, world.busX, world.busY, '#f87171', 22);
    floater(world, world.busX, world.busY - 80, h.label + '!', '#f87171');
    if (audio) audio.hit();
    if (world.lives <= 0) endGame(world, audio, `a ${h.label.toLowerCase()} ended the shift`);
  } else if (ev.type === 'honkClear') {
    world.score += TUNING.honkPoints;
    burst(world, ev.hazard.x, ev.hazard.y, '#facc15', 8);
    floater(world, ev.hazard.x, ev.hazard.y - 40, `+${TUNING.honkPoints} HONKED OFF`, '#facc15');
  }
}

function clearStop(world, audio) {
  const bonus = TUNING.stopBonus * world.stop;
  world.score += bonus;
  setBanner(world, `STOP ${world.stop} CLEARED`, `+${bonus} on-time bonus`);
  if (audio) audio.stopClear();
  world.stopPickups = 0;
  world.stopTimer = TUNING.stopSeconds;
  if (world.stop % TUNING.rushEvery === 0) {
    world.rushTimer = TUNING.rushSeconds;
    setBanner(world, 'RUSH HOUR!', 'taxis everywhere — hold the lane, keep the fares');
  }
  world.stop += 1;
  if (world.stop > TUNING.stopsPerRoute) {
    world.stop = 1;
    world.route += 1;
    setBanner(world, `ROUTE ${world.route} — DEEPER NIGHT`, 'faster street, same tired driver');
  }
}

function endGame(world, audio, reason) {
  world.screen = 'over';
  world.overReason = reason || 'the shift ended';
  world.best = Math.max(world.best, world.score);
  try { localStorage.setItem('nightBusBest', String(world.best)); } catch { /* no storage in headless */ }
  if (audio) { audio.gameOver(); audio.stopEngine(); }
}

export function updateWorld(world, input, audio, dt) {
  world.time += dt;
  if (world.bannerTimer > 0) world.bannerTimer -= dt;
  if (world.honkFlash > 0) world.honkFlash -= dt;
  if (world.honkCooldown > 0) world.honkCooldown -= dt;

  // Particles and floating scores drift on every screen.
  for (const p of world.particles) {
    p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 120 * dt;
  }
  world.particles = world.particles.filter((p) => p.t < p.life);
  for (const f of world.floaters) { f.t += dt; f.y -= 42 * dt; }
  world.floaters = world.floaters.filter((f) => f.t < f.life);

  if (world.screen === 'title') {
    world.scroll += 40 * dt;
    if (input.anyKey) startGame(world, audio);
    return;
  }
  if (world.screen === 'over') {
    world.scroll += 20 * dt;
    if (input.restart || input.anyKey) startGame(world, audio);
    return;
  }

  // --- playing ---
  if (input.mute && audio) world.muted = audio.toggleMute();
  if (input.left) world.targetLane = Math.max(0, world.targetLane - 1);
  if (input.right) world.targetLane = Math.min(2, world.targetLane + 1);
  if (input.clickLane >= 0) world.targetLane = input.clickLane;
  input.left = false;
  input.right = false;

  // The bus slides toward its lane in the same frame the key lands.
  const targetX = ROAD.lanes[world.targetLane];
  world.busX += (targetX - world.busX) * Math.min(1, dt * 14);

  if (input.honk && world.honkCooldown <= 0) {
    world.honkCooldown = TUNING.honkCooldown;
    world.honkFlash = 0.35;
    if (audio) audio.honk();
  }

  const coffee = world.coffeeTimer > 0;
  world.speed = TUNING.baseSpeed + (world.route - 1) * TUNING.speedPerRoute
    + (world.rushTimer > 0 ? TUNING.rushSpeedBonus : 0)
    + (coffee ? 90 : 0);
  world.distance += world.speed * dt;
  world.scroll += world.speed * dt;
  world.fuel -= TUNING.fuelDrain * dt;
  if (world.coffeeTimer > 0) world.coffeeTimer -= dt;
  if (world.doublerTimer > 0) world.doublerTimer -= dt;
  if (world.rushTimer > 0) world.rushTimer -= dt;
  if (world.invuln > 0) world.invuln -= dt;
  if (audio) audio.setEngineSpeed(world.speed / 500);

  world.stopTimer -= dt;
  if (world.stopTimer <= 0) {
    // The clock ran out on this stop: the fares waiting there walk away.
    world.stopPickups = 0;
    world.stopTimer = TUNING.stopSeconds;
    world.streak = 0;
    world.combo = 1;
    setBanner(world, `STOP ${world.stop} MISSED`, 'the fares walked home — streak lost');
    world.stop += 1;
    if (world.stop > TUNING.stopsPerRoute) { world.stop = 1; world.route += 1; }
  }

  spawnTick(world, dt);
  const events = updateEntities(world, dt);
  for (const ev of events) applyEvent(world, ev, audio);

  if (world.fuel <= 0) {
    world.fuel = 0;
    endGame(world, audio, 'the tank ran dry at 3 a.m.');
  }
}
