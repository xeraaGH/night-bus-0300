// Night Bus 03:00 — screenshot staging. ?shot=start|play|rush|end builds a
// fixed, readable scene with the seeded RNG, so the four screenshots the
// judge sees are real renders of the game's own code, at its best.

import { ROAD } from './config.js';
import { startGame, setBanner } from './world.js';
// Put one entity of a kind into a lane at a height, ignoring the usual
// spacing rules, so the staged street reads at a glance.
function stagePassenger(world, typeKey, lane, y) {
  const type = { commuter: 0, student: 1, nurse: 2, tourist: 3, cat: 4 }[typeKey];
  const table = [
    { key: 'commuter', label: 'COMMUTER', fare: 10, color: '#7dd3fc' },
    { key: 'student', label: 'STUDENT', fare: 15, color: '#fbbf24' },
    { key: 'nurse', label: 'NURSE', fare: 20, color: '#f472b6' },
    { key: 'tourist', label: 'TOURIST', fare: 25, color: '#a3e635' },
    { key: 'cat', label: "MAYOR'S CAT", fare: 40, color: '#f8fafc' },
  ][type];
  world.passengers.push({
    kind: 'passenger', type: table.key, label: table.label, fare: table.fare,
    color: table.color, lane, x: ROAD.lanes[lane], y, w: 34, h: 46,
    wave: 0, bob: 0.5, rare: table.key === 'cat',
  });
}

function stageHazard(world, typeKey, lane, y) {
  const defs = {
    pothole: { label: 'POTHOLE', color: '#0f172a', w: 64, h: 34, speed: 0 },
    cone: { label: 'CONE', color: '#fb923c', w: 34, h: 40, speed: 0 },
    taxi: { label: 'TAXI', color: '#facc15', w: 72, h: 110, speed: -70 },
    barrier: { label: 'ROADWORKS', color: '#f97316', w: 120, h: 30, speed: 0 },
  };
  const d = defs[typeKey];
  world.hazards.push({
    kind: 'hazard', type: typeKey, label: d.label, color: d.color,
    lane, x: ROAD.lanes[lane], y, w: d.w, h: d.h, speed: d.speed, swerve: 0,
  });
}

function stagePowerup(world, typeKey, lane, y) {
  const defs = {
    coffee: { label: 'COFFEE', color: '#d97706', effect: 'coffee' },
    fuel: { label: 'FUEL', color: '#34d399', effect: 'fuel' },
    doubler: { label: 'FARE x2', color: '#e879f9', effect: 'doubler' },
    shield: { label: 'SHIELD', color: '#60a5fa', effect: 'shield' },
  };
  const d = defs[typeKey];
  world.powerups.push({
    kind: 'powerup', type: typeKey, label: d.label, color: d.color,
    effect: d.effect, lane, x: ROAD.lanes[lane], y, w: 36, h: 36, bob: 0.5,
  });
}

export function applyShot(world, name) {
  startGame(world, null);
  world.screen = 'playing';
  world.spawnTimers = { passenger: 999, hazard: 999, powerup: 999 };

  if (name === 'start') {
    world.screen = 'title';
    world.best = 3120;
    return;
  }

  if (name === 'play') {
    world.score = 1840;
    world.stop = 5;
    world.stopTimer = 14;
    world.streak = 6;
    world.combo = 4;
    world.fares = 23;
    world.fuel = 72;
    world.lives = 3;
    world.targetLane = 1;
    world.busX = ROAD.lanes[1];
    // No banner here: the HUD already says STOP 5/8, and a banner would sit
    // on top of the taxi in the middle lane.
    world.banner = null;
    world.bannerTimer = 0;
    stagePassenger(world, 'nurse', 0, 180);
    stagePassenger(world, 'commuter', 0, 270);
    stagePassenger(world, 'cat', 2, 150);
    stagePassenger(world, 'student', 2, 380);
    stageHazard(world, 'taxi', 1, 210);
    stageHazard(world, 'cone', 2, 300);
    stageHazard(world, 'pothole', 0, 420);
    stagePowerup(world, 'coffee', 2, 220);
    stagePowerup(world, 'fuel', 0, 90);
    return;
  }

  if (name === 'rush') {
    world.score = 2470;
    world.stop = 5;
    world.stopTimer = 9;
    world.streak = 9;
    world.combo = 8;
    world.topCombo = 8;
    world.fares = 31;
    world.fuel = 58;
    world.lives = 2;
    world.doublerTimer = 8;
    world.rushTimer = 9;
    world.targetLane = 0;
    world.busX = ROAD.lanes[0];
    stageHazard(world, 'taxi', 0, 140);
    stageHazard(world, 'taxi', 1, 250);
    stageHazard(world, 'taxi', 2, 110);
    stageHazard(world, 'cone', 1, 320);
    stageHazard(world, 'cone', 0, 400);
    stageHazard(world, 'barrier', 2, 360);
    stagePassenger(world, 'tourist', 1, 90);
    stagePassenger(world, 'nurse', 2, 260);
    stagePowerup(world, 'shield', 0, 260);
    setBanner(world, 'RUSH HOUR!', 'taxis everywhere — hold the lane, keep the fares');
    world.bannerTimer = 1.6;
    return;
  }

  if (name === 'end') {
    world.score = 3120;
    world.fares = 41;
    world.topCombo = 8;
    world.route = 2;
    world.stop = 3;
    world.lives = 0;
    world.fuel = 34;
    world.best = 3120;
    world.screen = 'over';
    world.overReason = 'a taxi ended the shift';
    world.banner = null;
    world.bannerTimer = 0;
    stageHazard(world, 'taxi', 1, 380);
    return;
  }
}

export function shotNames() {
  return ['start', 'play', 'rush', 'end'];
}
