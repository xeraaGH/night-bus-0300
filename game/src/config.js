// Night Bus 03:00 — tuning and content tables. One place for every number the
// game balances on, so a change here is a change everywhere.

// Seeded random, so screenshot staging replays the same street every time.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const VIEW = { w: 960, h: 640 };
export const ROAD = { left: 200, right: 760, lanes: [300, 480, 660], top: 0, bottom: 640 };
export const BUS = { w: 84, h: 128, y: 500 };

export const TUNING = {
  baseSpeed: 260,          // px/s the street scrolls at
  speedPerRoute: 34,       // extra px/s each new route
  rushSpeedBonus: 70,      // extra px/s during Rush Hour
  fuelDrain: 1.1,          // fuel per second
  fuelStart: 100,
  fuelCan: 35,
  livesStart: 3,
  invulnSeconds: 1.6,
  honkCooldown: 5,
  honkRange: 280,
  honkPoints: 5,
  pickupsPerStop: 6,
  stopSeconds: 24,
  stopsPerRoute: 8,
  rushEvery: 5,            // every 5th stop is a Rush Hour surge
  rushSeconds: 12,
  stopBonus: 50,           // times the stop number
  comboSteps: [1, 2, 3, 4, 8], // multiplier by streak: 0-1 pickups x1, 2 x2, 4 x3, 6 x4, 8+ x8
  doublerSeconds: 12,
};

// The five people who wave the bus down at 3 a.m. Fare is the base points;
// the combo multiplier and the fare doubler multiply it.
export const PASSENGERS = [
  { key: 'commuter', label: 'COMMUTER', fare: 10, color: '#7dd3fc', weight: 30 },
  { key: 'student',  label: 'STUDENT',  fare: 15, color: '#fbbf24', weight: 24 },
  { key: 'nurse',    label: 'NURSE',    fare: 20, color: '#f472b6', weight: 18 },
  { key: 'tourist',  label: 'TOURIST',  fare: 25, color: '#a3e635', weight: 14 },
  { key: 'cat',      label: "MAYOR'S CAT", fare: 40, color: '#f8fafc', weight: 6 },
];

// Four things that end a shift early.
export const HAZARDS = [
  { key: 'pothole', label: 'POTHOLE', color: '#0f172a', weight: 30, w: 64, h: 34 },
  { key: 'cone',    label: 'CONE',    color: '#fb923c', weight: 28, w: 34, h: 40 },
  { key: 'taxi',    label: 'TAXI',    color: '#facc15', weight: 24, w: 72, h: 110 },
  { key: 'barrier', label: 'ROADWORKS', color: '#f97316', weight: 18, w: 120, h: 30 },
];

// Four things that keep the bus rolling.
export const POWERUPS = [
  { key: 'coffee',  label: 'COFFEE',  color: '#d97706', weight: 30, effect: 'coffee' },
  { key: 'fuel',    label: 'FUEL',    color: '#34d399', weight: 26, effect: 'fuel' },
  { key: 'doubler', label: 'FARE x2', color: '#e879f9', weight: 22, effect: 'doubler' },
  { key: 'shield',  label: 'SHIELD',  color: '#60a5fa', weight: 22, effect: 'shield' },
];

export function pickWeighted(rng, table) {
  let total = 0;
  for (const row of table) total += row.weight;
  let roll = rng() * total;
  for (const row of table) {
    roll -= row.weight;
    if (roll <= 0) return row;
  }
  return table[table.length - 1];
}
