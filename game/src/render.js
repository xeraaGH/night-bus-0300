// Night Bus 03:00 — everything the player sees. Canvas 2D, drawn fresh every
// frame: the night street, the bus, the people and hazards on it, and the HUD
// (score on top, lives in a corner, stop number, fuel, combo).

import { VIEW, ROAD, BUS, TUNING } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBus(ctx, world) {
  const x = world.busX;
  const y = world.busY;
  const flashing = world.invuln > 0 && Math.floor(world.time * 12) % 2 === 0;
  if (flashing) ctx.globalAlpha = 0.35;

  // Headlight cone.
  const glow = ctx.createLinearGradient(0, y - 60, 0, y - 260);
  glow.addColorStop(0, 'rgba(253, 230, 138, 0.28)');
  glow.addColorStop(1, 'rgba(253, 230, 138, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.moveTo(x - 30, y - 60);
  ctx.lineTo(x - 110, y - 260);
  ctx.lineTo(x + 110, y - 260);
  ctx.lineTo(x + 30, y - 60);
  ctx.closePath();
  ctx.fill();

  // Body.
  ctx.fillStyle = '#f59e0b';
  rr(ctx, x - BUS.w / 2, y - BUS.h / 2, BUS.w, BUS.h, 14);
  ctx.fill();
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Wheels first, so the roof sign sits cleanly on top of them.
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.arc(x - 28, y + BUS.h / 2 - 8, 12, 0, 6.283); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 28, y + BUS.h / 2 - 8, 12, 0, 6.283); ctx.fill();
  ctx.beginPath(); ctx.arc(x - 28, y - BUS.h / 2 + 8, 12, 0, 6.283); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 28, y - BUS.h / 2 + 8, 12, 0, 6.283); ctx.fill();
  // Roof sign.
  ctx.fillStyle = '#0f172a';
  rr(ctx, x - 36, y - BUS.h / 2 + 6, 72, 20, 6);
  ctx.fill();
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 12px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('NIGHT 03', x, y - BUS.h / 2 + 20);
  // Windows.
  ctx.fillStyle = '#bae6fd';
  for (let i = 0; i < 3; i++) {
    rr(ctx, x - 32, y - BUS.h / 2 + 34 + i * 26, 64, 18, 4);
    ctx.fill();
  }

  // Shield ring.
  if (world.shield) {
    ctx.globalAlpha = 0.8;
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, 86, 0, 6.283);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.globalAlpha = 1;
}

function drawPassenger(ctx, p) {
  const bob = Math.sin(p.bob) * 3;
  const x = p.x + p.wave;
  const y = p.y + bob;
  // Waving arm.
  ctx.strokeStyle = p.color;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 8, y - 4);
  ctx.lineTo(x + 18, y - 22 + Math.sin(p.bob * 2) * 4);
  ctx.stroke();
  // Body.
  ctx.fillStyle = p.color;
  rr(ctx, x - 11, y - 6, 22, 26, 8);
  ctx.fill();
  // Head.
  ctx.fillStyle = '#fcd9b8';
  ctx.beginPath(); ctx.arc(x, y - 14, 10, 0, 6.283); ctx.fill();
  // Fare tag.
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 12px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`$${p.fare}`, x, y + 36);
  if (p.rare) {
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 11px "Courier New", monospace';
    ctx.fillText("MAYOR'S CAT", x, y - 30);
  }
}

function drawHazard(ctx, h) {
  const x = h.x;
  const y = h.y;
  if (h.type === 'pothole') {
    ctx.fillStyle = '#020617';
    ctx.beginPath(); ctx.ellipse(x, y, h.w / 2, h.h / 2, 0, 0, 6.283); ctx.fill();
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#f87171';
    ctx.font = 'bold 11px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('POTHOLE', x, y - h.h / 2 - 6);
  } else if (h.type === 'cone') {
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.moveTo(x, y - 20); ctx.lineTo(x + 14, y + 16); ctx.lineTo(x - 14, y + 16);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff7ed';
    ctx.fillRect(x - 9, y - 4, 18, 6);
    ctx.fillStyle = '#fb923c';
    ctx.fillRect(x - 17, y + 14, 34, 6);
  } else if (h.type === 'taxi') {
    ctx.fillStyle = '#facc15';
    rr(ctx, x - h.w / 2, y - h.h / 2, h.w, h.h, 10);
    ctx.fill();
    ctx.strokeStyle = '#713f12'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 12px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('TAXI', x, y - h.h / 2 + 16);
    ctx.fillStyle = '#fef3c7';
    rr(ctx, x - h.w / 2 + 8, y - 12, h.w - 16, 24, 4);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(x - 6, y + h.h / 2 - 26, 12, 8);
  } else if (h.type === 'barrier') {
    ctx.fillStyle = '#f97316';
    ctx.fillRect(x - h.w / 2, y - h.h / 2, h.w, h.h);
    ctx.fillStyle = '#fff7ed';
    for (let i = -2; i <= 2; i++) ctx.fillRect(x + i * 24 - 8, y - h.h / 2, 12, h.h);
    ctx.fillStyle = '#f97316';
    ctx.font = 'bold 11px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ROADWORKS', x, y - h.h / 2 - 6);
  }
}

function drawPowerup(ctx, p) {
  const y = p.y + Math.sin(p.bob) * 4;
  ctx.fillStyle = p.color;
  ctx.globalAlpha = 0.25;
  ctx.beginPath(); ctx.arc(p.x, y, 26, 0, 6.283); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.arc(p.x, y, 17, 0, 6.283); ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 13px "Courier New", monospace';
  ctx.textAlign = 'center';
  const glyph = { coffee: 'C', fuel: 'F', doubler: 'x2', shield: 'S' }[p.type] || '?';
  ctx.fillText(glyph, p.x, y + 5);
  ctx.fillStyle = p.color;
  ctx.font = 'bold 11px "Courier New", monospace';
  ctx.fillText(p.label, p.x, y + 32);
}

function drawStreet(ctx, world) {
  // Night sky and buildings on both sides.
  ctx.fillStyle = '#0a0f1e';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  for (const side of [0, 1]) {
    const bx = side === 0 ? 0 : ROAD.right;
    const bw = side === 0 ? ROAD.left : VIEW.w - ROAD.right;
    ctx.fillStyle = '#111827';
    ctx.fillRect(bx, 0, bw, VIEW.h);
    // Lit windows, scrolling slowly with the street.
    for (let row = 0; row < 12; row++) {
      for (let col = 0; col < 3; col++) {
        const wx = bx + 24 + col * ((bw - 48) / 2);
        const wy = ((row * 64 + world.scroll * 0.25) % (VIEW.h + 64)) - 32;
        const lit = ((row * 7 + col * 3 + side * 5) % 4) !== 0;
        ctx.fillStyle = lit ? '#fde68a' : '#1f2937';
        ctx.globalAlpha = lit ? 0.85 : 1;
        ctx.fillRect(wx, wy, 34, 40);
      }
    }
    ctx.globalAlpha = 1;
    // Neon shop signs.
    ctx.fillStyle = side === 0 ? '#ec4899' : '#22d3ee';
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.textAlign = 'center';
    const signY = ((world.scroll * 0.5) % 320) - 40;
    ctx.fillText(side === 0 ? 'RAMEN 24H' : 'LAUNDRY', bx + bw / 2, signY);
    ctx.fillText(side === 0 ? 'KARAOKE' : 'DONUTS', bx + bw / 2, signY + 160);
  }

  // Asphalt.
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(ROAD.left, 0, ROAD.right - ROAD.left, VIEW.h);
  // Lane dashes, scrolling with the road speed.
  ctx.fillStyle = '#f8fafc';
  for (const lx of [390, 570]) {
    for (let y = -40; y < VIEW.h + 40; y += 80) {
      const dy = (y + world.scroll) % (VIEW.h + 80) - 40;
      ctx.fillRect(lx - 3, dy, 6, 44);
    }
  }
  // Edge lines.
  ctx.fillStyle = '#facc15';
  ctx.fillRect(ROAD.left + 6, 0, 4, VIEW.h);
  ctx.fillRect(ROAD.right - 10, 0, 4, VIEW.h);

  // Rain streaks, faint.
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 24; i++) {
    const rx = (i * 97 + world.scroll * 0.3) % VIEW.w;
    const ry = (i * 173 + world.scroll * 1.6) % VIEW.h;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 4, ry + 14);
    ctx.stroke();
  }
}

function drawParticles(ctx, world) {
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.font = 'bold 15px "Courier New", monospace';
  ctx.textAlign = 'center';
  for (const f of world.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.t / f.life);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, world) {
  // Top bar.
  ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
  ctx.fillRect(0, 0, VIEW.w, 54);
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 54, VIEW.w, 2);

  // Lives, top-left, as little buses.
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 13px "Courier New", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('LIVES', 16, 22);
  for (let i = 0; i < TUNING.livesStart; i++) {
    const x = 16 + i * 30;
    ctx.fillStyle = i < world.lives ? '#f59e0b' : '#334155';
    rr(ctx, x, 30, 24, 14, 3);
    ctx.fill();
  }
  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px "Courier New", monospace';
  ctx.fillText(world.shield ? 'SHIELD ON' : '', 16, 50);

  // Score, top-center, big.
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 30px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(String(world.score).padStart(6, '0'), VIEW.w / 2, 36);
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 11px "Courier New", monospace';
  ctx.fillText('SCORE', VIEW.w / 2, 50);

  // Stop and route, top-right.
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 16px "Courier New", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`STOP ${world.stop}/${TUNING.stopsPerRoute}`, VIEW.w - 16, 24);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px "Courier New", monospace';
  ctx.fillText(`ROUTE ${world.route}  ·  ${Math.max(0, Math.ceil(world.stopTimer))}s left`, VIEW.w - 16, 42);

  // Fuel bar, bottom-left.
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 12px "Courier New", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('FUEL', 16, VIEW.h - 34);
  ctx.fillStyle = '#1e293b';
  rr(ctx, 16, VIEW.h - 28, 160, 12, 6);
  ctx.fill();
  ctx.fillStyle = world.fuel < 25 ? '#ef4444' : '#34d399';
  rr(ctx, 16, VIEW.h - 28, Math.max(4, 160 * world.fuel / 100), 12, 6);
  ctx.fill();

  // Combo, bottom-right.
  if (world.combo > 1) {
    ctx.fillStyle = '#f472b6';
    ctx.font = 'bold 22px "Courier New", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`COMBO x${world.combo}`, VIEW.w - 16, VIEW.h - 16);
  }
  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px "Courier New", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`STREAK ${world.streak}  ·  FARES ${world.fares}`, VIEW.w - 16, VIEW.h - 40);

  // Active timers.
  let ty = 78;
  ctx.textAlign = 'left';
  if (world.doublerTimer > 0) {
    ctx.fillStyle = '#e879f9';
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText(`FARE x2 — ${Math.ceil(world.doublerTimer)}s`, 16, ty);
    ty += 20;
  }
  if (world.coffeeTimer > 0) {
    ctx.fillStyle = '#d97706';
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText(`COFFEE RUSH — ${Math.ceil(world.coffeeTimer)}s`, 16, ty);
    ty += 20;
  }
  if (world.rushTimer > 0) {
    ctx.fillStyle = '#f87171';
    ctx.font = 'bold 16px "Courier New", monospace';
    ctx.fillText(`!! RUSH HOUR — ${Math.ceil(world.rushTimer)}s !!`, 16, ty);
  }

  // Honk cooldown pip.
  ctx.fillStyle = '#64748b';
  ctx.font = '12px "Courier New", monospace';
  ctx.fillText(world.honkCooldown > 0 ? `HONK ${Math.ceil(world.honkCooldown)}s` : 'HONK READY [SPACE]', 16, VIEW.h - 52);

  // Banner.
  if (world.banner && world.bannerTimer > 0) {
    ctx.globalAlpha = Math.min(1, world.bannerTimer);
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 34px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(world.banner.text, VIEW.w / 2, 150);
    if (world.banner.sub) {
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '16px "Courier New", monospace';
      ctx.fillText(world.banner.sub, VIEW.w / 2, 178);
    }
    ctx.globalAlpha = 1;
  }
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = '#f59e0b';
  ctx.font = 'bold 64px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('NIGHT BUS', VIEW.w / 2, 190);
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 40px "Courier New", monospace';
  ctx.fillText('03:00', VIEW.w / 2, 240);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '20px "Courier New", monospace';
  ctx.fillText('5 fares · 4 hazards · 8 stops · zero sleep', VIEW.w / 2, 290);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '16px "Courier New", monospace';
  ctx.fillText('You drive the last bus home. Pick up everyone waving.', VIEW.w / 2, 330);
  ctx.fillText('Dodge potholes, cones, taxis and roadworks.', VIEW.w / 2, 356);
  ctx.fillText('Coffee, fuel, fare x2 and a shield keep you rolling.', VIEW.w / 2, 382);
  ctx.fillText('Chain pickups without a hit — the combo pays up to x8.', VIEW.w / 2, 408);
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 22px "Courier New", monospace';
  const blink = Math.floor(world.time * 2) % 2 === 0;
  if (blink) ctx.fillText('PRESS ENTER OR CLICK TO DRIVE', VIEW.w / 2, 480);
  ctx.fillStyle = '#64748b';
  ctx.font = '14px "Courier New", monospace';
  ctx.fillText('ARROWS / A D steer · SPACE honk · CLICK a lane · M mute', VIEW.w / 2, 520);
  if (world.best > 0) {
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`BEST SHIFT: ${world.best}`, VIEW.w / 2, 556);
  }
}

function drawGameOver(ctx, world) {
  ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = '#f87171';
  ctx.font = 'bold 52px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ROUTE OVER', VIEW.w / 2, 180);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '18px "Courier New", monospace';
  ctx.fillText(world.overReason, VIEW.w / 2, 216);
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 14px "Courier New", monospace';
  ctx.fillText('FINAL SCORE', VIEW.w / 2, 280);
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 64px "Courier New", monospace';
  ctx.fillText(String(world.score), VIEW.w / 2, 350);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '18px "Courier New", monospace';
  ctx.fillText(`FARES ${world.fares}  ·  STOPS ${world.route > 1 ? '8+' : world.stop - 1}  ·  TOP COMBO x${world.topCombo}  ·  ROUTE ${world.route}`, VIEW.w / 2, 400);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '16px "Courier New", monospace';
  ctx.fillText(`BEST SHIFT: ${world.best}`, VIEW.w / 2, 436);
  const blink = Math.floor(world.time * 2) % 2 === 0;
  if (blink) {
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 22px "Courier New", monospace';
    ctx.fillText('PRESS R OR CLICK — NEXT SHIFT STARTS AT ONCE', VIEW.w / 2, 500);
  }
}

export function draw(ctx, world) {
  drawStreet(ctx, world);
  for (const p of world.passengers) drawPassenger(ctx, p);
  for (const h of world.hazards) drawHazard(ctx, h);
  for (const p of world.powerups) drawPowerup(ctx, p);
  if (world.screen !== 'title') drawBus(ctx, world);
  drawParticles(ctx, world);
  if (world.screen !== 'title') drawHud(ctx, world);
  if (world.screen === 'title') drawTitle(ctx, world);
  if (world.screen === 'over') drawGameOver(ctx, world);
}
