// Night Bus 03:00 — spawning, movement and collisions. Entities are plain
// objects with a kind, a lane, a y position and a few fields of their own; the
// world owns the lists and this file owns how they behave.

import { ROAD, HAZARDS, PASSENGERS, POWERUPS, TUNING, pickWeighted } from './config.js';

function laneX(lane) { return ROAD.lanes[lane]; }

// A spawn never lands on top of something already in that lane nearby.
function laneClear(world, lane, y, gap) {
  for (const list of [world.passengers, world.hazards, world.powerups]) {
    for (const e of list) {
      if (e.lane === lane && Math.abs(e.y - y) < gap) return false;
    }
  }
  return true;
}

function freeLane(world, rng, y, gap) {
  const lanes = [0, 1, 2].sort(() => rng() - 0.5);
  for (const lane of lanes) if (laneClear(world, lane, y, gap)) return lane;
  return -1;
}

export function spawnPassenger(world) {
  const rng = world.rng;
  const lane = freeLane(world, rng, -40, 110);
  if (lane < 0) return;
  const type = pickWeighted(rng, PASSENGERS);
  world.passengers.push({
    kind: 'passenger', type: type.key, label: type.label, fare: type.fare,
    color: type.color, lane, x: laneX(lane), y: -40, w: 34, h: 46,
    wave: (rng() - 0.5) * 6, bob: rng() * 6.28, rare: type.key === 'cat',
  });
}

export function spawnHazard(world, forceKind) {
  const rng = world.rng;
  const lane = freeLane(world, rng, -60, 130);
  if (lane < 0) return;
  const type = forceKind
    ? HAZARDS.find((h) => h.key === forceKind)
    : pickWeighted(rng, HAZARDS);
  const e = {
    kind: 'hazard', type: type.key, label: type.label, color: type.color,
    lane, x: laneX(lane), y: -60, w: type.w, h: type.h,
    speed: type.key === 'taxi' ? -70 : 0, // taxis crawl forward, away from the bus
    swerve: type.key === 'taxi' ? (rng() - 0.5) * 40 : 0,
  };
  world.hazards.push(e);
}

export function spawnPowerup(world) {
  const rng = world.rng;
  const lane = freeLane(world, rng, -40, 120);
  if (lane < 0) return;
  const type = pickWeighted(rng, POWERUPS);
  world.powerups.push({
    kind: 'powerup', type: type.key, label: type.label, color: type.color,
    effect: type.effect, lane, x: laneX(lane), y: -40, w: 36, h: 36, bob: rng() * 6.28,
  });
}

function overlaps(a, b) {
  return Math.abs(a.x - b.x) < (a.w + b.w) / 2 - 6 &&
         Math.abs(a.y - b.y) < (a.h + b.h) / 2 - 6;
}

// Move everything down the street and resolve what the bus touches.
// Returns a list of events the world turns into score, lives and banners.
export function updateEntities(world, dt) {
  const speed = world.speed;
  const events = [];
  const bus = { x: world.busX, y: world.busY, w: 84, h: 128 };

  for (const list of [world.passengers, world.hazards, world.powerups]) {
    for (const e of list) {
      e.y += (speed + (e.speed || 0)) * dt;
      if (e.kind === 'hazard' && e.type === 'taxi') {
        e.x += e.swerve * dt;
        e.x = Math.max(ROAD.left + 40, Math.min(ROAD.right - 40, e.x));
      }
      if (e.kind === 'passenger') e.bob += dt * 6;
      if (e.kind === 'powerup') e.bob += dt * 4;
    }
  }

  // Pickups first: a fare pays, the streak grows, the multiplier follows it.
  world.passengers = world.passengers.filter((p) => {
    if (p.y > 700) return false;
    if (overlaps(bus, p)) {
      events.push({ type: 'pickup', passenger: p });
      return false;
    }
    return true;
  });

  world.powerups = world.powerups.filter((p) => {
    if (p.y > 700) return false;
    if (overlaps(bus, p)) {
      events.push({ type: 'powerup', powerup: p });
      return false;
    }
    return true;
  });

  // Then hazards, unless the bus is flashing through its invulnerable window.
  if (world.invuln <= 0) {
    world.hazards = world.hazards.filter((h) => {
      if (h.y > 720) return false;
      if (overlaps(bus, h)) {
        events.push({ type: 'hit', hazard: h });
        return false;
      }
      return true;
    });
  } else {
    world.hazards = world.hazards.filter((h) => h.y <= 720);
  }

  // The honk scares the nearest taxi ahead off the road.
  if (world.honkFlash > 0) {
    let best = null;
    let bestY = -Infinity;
    for (const h of world.hazards) {
      if (h.type === 'taxi' && h.y < world.busY && h.y > bestY) { best = h; bestY = h.y; }
    }
    if (best) {
      world.hazards = world.hazards.filter((h) => h !== best);
      events.push({ type: 'honkClear', hazard: best });
    }
  }
  return events;
}

// Spawn pressure for one frame: passengers steady, hazards rising with the
// route, power-ups rare. During Rush Hour the street fills with taxis.
export function spawnTick(world, dt) {
  const rng = world.rng;
  const rush = world.rushTimer > 0;
  world.spawnTimers.passenger -= dt;
  world.spawnTimers.hazard -= dt;
  world.spawnTimers.powerup -= dt;

  const hazardGap = rush ? 0.55 : Math.max(0.9, 1.7 - world.route * 0.12 - world.stop * 0.03);
  if (world.spawnTimers.passenger <= 0) {
    spawnPassenger(world);
    world.spawnTimers.passenger = 0.9 + rng() * 0.7;
  }
  if (world.spawnTimers.hazard <= 0) {
    spawnHazard(world, rush && rng() < 0.7 ? 'taxi' : undefined);
    if (rush && rng() < 0.5) spawnHazard(world, 'cone');
    world.spawnTimers.hazard = hazardGap * (0.8 + rng() * 0.5);
  }
  if (world.spawnTimers.powerup <= 0) {
    spawnPowerup(world);
    world.spawnTimers.powerup = 5 + rng() * 5;
  }
}
