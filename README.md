[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/xeraaGH/night-bus-0300/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/xeraaGH/night-bus-0300/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

# Night Bus 03:00 — 5 fares, 4 hazards, 8 stops, zero sleep

You drive the last bus home through a neon city at 3 a.m. Pick up everyone
waving — commuters, students, night-shift nurses, tourists, and the mayor's
cat, who pays best and never says thank you. Dodge potholes, cones, taxis and
roadworks. Coffee, fuel, fare x2 and a shield keep the bus rolling, and a
pickup streak without a hit pays up to x8.

## How it plays

- **Five fares, five prices.** Commuter $10, student $15, nurse $20, tourist
  $25, the mayor's cat $40. The cat is rare and worth the swerve.
- **Four hazards.** Potholes, cones, taxis that drift across lanes, and
  roadworks barriers that take a whole lane with them.
- **Four pickups.** Coffee (fast for 6s, +15), fuel (+35 to the tank), fare x2
  (12s of double fares), shield (one free hit).
- **A combo that pays for risk.** Pickups in a row without a hit raise the
  multiplier x2, x3, x4, x8. One hit wipes the streak.
- **Eight stops a route.** Clear six fares before the stop clock runs out for
  an on-time bonus. Every fifth stop is Rush Hour: taxis everywhere, faster
  street. Finish all eight and the next route runs deeper into the night.
- **Fuel is a second life bar.** The tank drains as you drive; run dry and the
  shift ends where you stand. Fuel cans are the only refill.
- **Honk.** Space scares the nearest taxi ahead off the road (+5). Five
  seconds between honks, so spend it on the taxi that matters.

## Controls

Arrows or A/D steer between the three lanes, Space honks, click a lane to
drive there, M mutes, R restarts instantly from the game-over screen.

## Running it

Serve `game/` with any static server — `node serve.ts` puts it on
http://localhost:8080 — and open it in desktop Chrome. No network, no build
step, no assets beyond the files here. All art is drawn in code; all sounds
are synthesised in the browser.

## Layout

- `game/index.html` — the page and its frame
- `game/src/config.js` — tuning and the fare, hazard and pickup tables
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — small synthesised sounds
- `game/src/entities.js` — spawning, movement and collisions
- `game/src/world.js` — the rules: score, lives, fuel, combo, stops, Rush Hour
- `game/src/render.js` — every pixel: street, bus, people, hazards, HUD
- `game/src/shots.js` — the four staged screenshot scenes
- `game/src/main.js` — boot and the frame loop
- `main.ts` — copies `game/` and `screenshots/` to `/output`, writes `dossier.json`

Built for the [Make the best arcade game](https://make.fun/bounty/best-arcade-game-20261201-2000)
bounty on make.fun. License: MIT.

Optional: earn referral rewards, a second way to make money — [join make.fun with my referral link](https://make.fun/r/mk5wvbzz).
