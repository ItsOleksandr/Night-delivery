'use strict';
// Малювання: небо, паралакс, будинки, упряжка, частинки, сніг, HUD.

function makeSky() {
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');
  const top = [10, 14, 42];
  const bot = [58, 52, 104];
  const bands = 16;
  for (let i = 0; i < bands; i++) {
    const t = i / (bands - 1);
    g.fillStyle = 'rgb(' + top.map((v, k) => Math.round(v + (bot[k] - v) * t)).join(',') + ')';
    g.fillRect(0, Math.floor(i * GROUND / bands), W, Math.ceil(GROUND / bands) + 1);
  }
  return c;
}

function makeMoon() {
  const c = makeCanvas(44, 44);
  const g = c.getContext('2d');
  for (let y = 0; y < 44; y++) {
    for (let x = 0; x < 44; x++) {
      const d = Math.hypot(x - 21.5, y - 21.5);
      if (d <= 15) g.fillStyle = '#fff3cf';
      else if (d <= 21) g.fillStyle = 'rgba(255,243,207,' + (0.12 * (21 - d) / 6).toFixed(3) + ')';
      else continue;
      g.fillRect(x, y, 1, 1);
    }
  }
  g.fillStyle = '#eadcb2';
  for (const [cx, cy, r] of [[15, 17, 3], [26, 25, 4], [18, 28, 2], [27, 14, 2]]) {
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) g.fillRect(cx + x, cy + y, 1, 1);
    }
  }
  return c;
}

function makeHills() {
  const c = makeCanvas(800, H);
  const g = c.getContext('2d');
  for (let x = 0; x < 800; x++) {
    const t = x / 800 * Math.PI * 2;
    const y = Math.round(GROUND - 50 - 22 * Math.sin(t * 2) - 12 * Math.sin(t * 5 + 1));
    g.fillStyle = '#27305c';
    g.fillRect(x, y, 1, GROUND - y);
    g.fillStyle = '#3d4a80';
    g.fillRect(x, y, 1, 2);
  }
  return c;
}

function makeCity() {
  const c = makeCanvas(960, H);
  const g = c.getContext('2d');
  let x = 0;
  while (x < 960) {
    const w = Math.min(rndi(16, 44), 960 - x);
    const h = rndi(30, 120);
    g.fillStyle = '#1a2046';
    g.fillRect(x, GROUND - h, w, h);
    for (let yy = GROUND - h + 4; yy < GROUND - 4; yy += 7) {
      for (let xx = x + 3; xx < x + w - 3; xx += 5) {
        if (Math.random() >= 0.16) continue;
        g.fillStyle = Math.random() < 0.5 ? '#4a4a72' : '#7d6a3e';
        g.fillRect(xx, yy, 2, 3);
      }
    }
    x += w + rndi(0, 5);
  }
  return c;
}

const SKY = makeSky();
const MOON = makeMoon();
const HILLS = makeHills();
const CITY = makeCity();
const STARS = Array.from({ length: 90 }, () => ({ x: rndi(0, W - 1), y: rndi(0, 200), p: rnd(0, 6) }));
const FLAKES = Array.from({ length: 110 }, () => ({
  x: rnd(0, W), y: rnd(0, H), v: rnd(15, 40), s: Math.random() < 0.2 ? 2 : 1, p: rnd(0, 6),
}));

function updateSnow(dt) {
  for (const f of FLAKES) {
    f.y += f.v * dt;
    f.x -= (G.speed * 0.35 + 10) * dt * (f.s === 2 ? 1.3 : 1);
    f.p += dt;
    if (f.y > H) {
      f.y = -2;
      f.x = rnd(0, W + 100);
    }
    if (f.x < -2) f.x += W + 4;
  }
}

function tile(ctx, img, tw, off) {
  const o = Math.round(off % tw);
  ctx.drawImage(img, -o, 0);
  ctx.drawImage(img, tw - o, 0);
}

function pixelLine(ctx, x0, y0, x1, y1, color) {
  ctx.fillStyle = color;
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    ctx.fillRect(x0, y0, 1, 1);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

function txt(ctx, s, x, y, color, size = 8, align = 'left') {
  ctx.font = size + 'px Pixel, "Press Start 2P", monospace';
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#1c1424';
  ctx.fillText(s, x + 1, y + 1);
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

function drawWindow(ctx, h, wd) {
  if (wd.tree) {
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(wd.x, wd.y, 7, 9);
    ctx.fillStyle = '#2f8f4a';
    for (let i = 0; i < 6; i++) {
      const hw = Math.floor(i / 2);
      ctx.fillRect(wd.x + 3 - hw, wd.y + 2 + i, 1 + hw * 2, 1);
    }
    ctx.fillStyle = '#fff1a8';
    ctx.fillRect(wd.x + 3, wd.y + 1, 1, 1);
    ctx.fillStyle = Math.floor(G.anim * 3) % 2 ? '#ff5a5f' : '#8fe3ff';
    ctx.fillRect(wd.x + 2, wd.y + 5, 1, 1);
    ctx.fillRect(wd.x + 4, wd.y + 7, 1, 1);
  } else {
    ctx.fillStyle = wd.lit ? '#ffd36b' : '#262040';
    ctx.fillRect(wd.x, wd.y, 7, 9);
    ctx.fillStyle = h.wall;
    ctx.fillRect(wd.x + 3, wd.y, 1, 9);
    ctx.fillRect(wd.x, wd.y + 4, 7, 1);
  }
  ctx.fillStyle = '#e9f0fb';
  ctx.fillRect(wd.x - 1, wd.y + 9, 9, 1);
}

function drawHouse(ctx, h) {
  ctx.fillStyle = PAL.K;
  ctx.fillRect(h.x - 1, h.top - 1, h.w + 2, h.h + 1);
  ctx.fillStyle = h.wall;
  ctx.fillRect(h.x, h.top, h.w, h.h);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(h.x + h.w - 3, h.top, 3, h.h);
  for (const wd of h.windows) drawWindow(ctx, h, wd);

  if (h.gable) {
    for (let xx = h.x - 3; xx < h.x + h.w + 3; xx++) {
      const ry = Math.round(roofY(h, xx + 0.5));
      ctx.fillStyle = h.roof;
      ctx.fillRect(xx, ry, 1, h.top - ry + 2);
      ctx.fillStyle = '#e9f0fb';
      ctx.fillRect(xx, ry, 1, 3);
    }
  } else {
    ctx.fillStyle = '#e9f0fb';
    ctx.fillRect(h.x - 2, h.top - 2, h.w + 4, 3);
  }

  const c = h.chimney;
  if (!c) return;
  const bottom = Math.round(Math.max(roofY(h, c.x), roofY(h, c.x + c.w))) + 2;
  ctx.fillStyle = PAL.K;
  ctx.fillRect(c.x - 1, c.top, c.w + 2, bottom - c.top);
  ctx.fillStyle = '#6e3a30';
  ctx.fillRect(c.x, c.top + 1, c.w, bottom - c.top - 1);
  ctx.fillStyle = '#5a2d26';
  for (let yy = c.top + 4; yy < bottom; yy += 3) ctx.fillRect(c.x, yy, c.w, 1);
  ctx.fillStyle = '#4a2620';
  ctx.fillRect(c.x - 1, c.top, c.w + 2, 2);
  if (h.smoke) {
    ctx.fillStyle = '#ff8a3d';
    ctx.fillRect(c.x + 1, c.top, c.w - 2, 1);
  } else {
    ctx.fillStyle = '#e9f0fb';
    ctx.fillRect(c.x - 1, c.top - 2, c.w + 2, 2);
  }
  const mx = c.x + c.w / 2;
  if (h.waiting && !h.delivered) {
    // стрілка «чекають подарунок»
    const ay = Math.round(c.top - 14 + Math.sin(G.anim * 5) * 2);
    ctx.fillStyle = '#ffd36b';
    ctx.fillRect(mx - 1, ay, 2, 4);
    ctx.fillRect(mx - 3, ay + 4, 6, 1);
    ctx.fillRect(mx - 2, ay + 5, 4, 1);
    ctx.fillRect(mx - 1, ay + 6, 2, 1);
  } else if (h.delivered) {
    ctx.fillStyle = '#7be38a';
    ctx.fillRect(mx - 3, c.top - 8, 1, 1);
    ctx.fillRect(mx - 2, c.top - 7, 1, 1);
    ctx.fillRect(mx - 1, c.top - 8, 1, 1);
    ctx.fillRect(mx, c.top - 9, 1, 1);
    ctx.fillRect(mx + 1, c.top - 10, 1, 1);
  }
}

// Підказка, де і як високо вибухне ракета: іскра на землі (більша — вище),
// пунктир до точки вибуху і коло зони, що зачепить.
function drawRocketGuide(ctx, r) {
  const x = Math.round(r.x);
  const top = Math.round(r.top);
  const high = (GROUND - r.top) / (GROUND - 60);
  const ready = r.warn > 0 ? 1 - r.warn : 1;
  if (r.warn > 0) {
    const s = 1 + Math.round(high * 4);
    const blink = Math.floor(G.anim * 12) % 2 === 0;
    ctx.globalAlpha = 0.6 + 0.4 * high;
    ctx.fillStyle = blink ? '#ffffff' : r.color;
    ctx.fillRect(x - s, GROUND - 2, s * 2 + 1, 1);
    ctx.fillRect(x, GROUND - 2 - s, 1, s * 2 + 1);
    ctx.fillRect(x - 1, GROUND - 3, 3, 3);
  }
  ctx.globalAlpha = 0.45 + 0.4 * ready;
  ctx.fillStyle = r.color;
  for (let y = GROUND - 8; y > top; y -= 5) ctx.fillRect(x, y, 1, 3);
  const R = 32; // найбільший радіус небезпечного вибуху (game.js: 8 + 0.35 * 70)
  for (let k = 0; k < 40; k++) {
    const a = k / 40 * Math.PI * 2 + G.anim;
    ctx.fillRect(Math.round(x + Math.cos(a) * R), Math.round(top + Math.sin(a) * R), 1, 1);
  }
  ctx.fillRect(x - 2, top, 5, 1);
  ctx.fillRect(x, top - 2, 1, 5);
  ctx.globalAlpha = 1;
}

function drawPickup(ctx, p) {
  const x = Math.round(p.x);
  const y = Math.round(p.y + Math.sin(G.anim * 4) * 3);
  if (p.type === 'bag') {
    ctx.drawImage(SPR.gifts[0], x, y + 5);
    ctx.drawImage(SPR.gifts[1], x + 6, y + 5);
    ctx.drawImage(SPR.gifts[2], x + 3, y);
  } else if (p.type === 'magnet') {
    ctx.drawImage(SPR.magnet, x + 2, y + 2);
  } else {
    ctx.drawImage(SPR.bell, x + 2, y + 1);
  }
  ctx.fillStyle = '#fff1a8';
  for (let k = 0; k < 4; k++) {
    const a = G.anim * 3 + k * Math.PI / 2;
    ctx.fillRect(Math.round(x + 7 + Math.cos(a) * 12), Math.round(y + 7 + Math.sin(a) * 12), 1, 1);
  }
}

function drawParts(ctx) {
  for (const p of G.parts) {
    if (p.text) {
      ctx.globalAlpha = Math.min(1, p.life / 0.4);
      txt(ctx, p.text, Math.round(p.x), Math.round(p.y), p.color, 8, 'center');
      continue;
    }
    ctx.globalAlpha = p.smoke ? 0.5 * p.life / p.max : Math.min(1, p.life / p.max * 1.5);
    ctx.fillStyle = p.color;
    const s = p.size || 1;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), s, s);
  }
  ctx.globalAlpha = 1;
}

function drawTeam(ctx, ox, oy) {
  if (G.inv > 0 && Math.floor(G.anim * 16) % 2 === 0) return;
  const x = PX + ox;
  const y = Math.round(G.y) + oy;
  for (let i = G.deer - 1; i >= 0; i--) {
    const dx = PX + 38 + i * 24 + ox;
    const dy = deerY(i) + oy;
    pixelLine(ctx, x + 30, y + 4, dx + 22, dy + 15, '#e9b949');
  }
  for (let i = G.deer - 1; i >= 0; i--) {
    const frame = Math.floor(G.anim * 6 + i) % 2 ? SPR.deerA : SPR.deerB;
    ctx.drawImage(frame, PX + 38 + i * 24 + ox, Math.round(deerY(i)) + oy);
  }
  ctx.drawImage(SPR.moroz, x + 1, y - 19);
  ctx.drawImage(SPR.sleigh, x, y);
}

// Олені-життя у верхній смузі: живі яскраві, втрачені напівпрозорі.
function drawDeerIcons(ctx) {
  for (let i = 0; i < 3; i++) {
    ctx.globalAlpha = i < G.deer ? 1 : 0.25;
    ctx.drawImage(SPR.deerA, 19, 0, 14, 14, 516 + i * 18, 5, 14, 14);
  }
  ctx.globalAlpha = 1;
}

function drawHUD(ctx) {
  if (G.mode === 'title') return;
  // тонка смуга вгорі, щоб не перекривати небо, де літають сани
  ctx.fillStyle = 'rgba(12,16,40,0.6)';
  ctx.fillRect(0, 0, W, HUD_H);
  txt(ctx, t('hud_score', G.score), 10, 8, '#f4f6fb');
  txt(ctx, clockText(), W / 2, 4, '#ffd36b', 16, 'center');
  if (G.magnet > 0) {
    ctx.drawImage(SPR.magnet, 396, 6);
    ctx.fillStyle = '#1c1424';
    ctx.fillRect(408, 10, 26, 4);
    ctx.fillStyle = '#ff5a5f';
    ctx.fillRect(409, 11, Math.ceil(24 * G.magnet / MAGNET_TIME), 2);
  }
  ctx.drawImage(SPR.gifts[0], 448, 6);
  txt(ctx, '×' + G.gifts, 460, 8, G.gifts ? '#f4f6fb' : '#ff7a7a');
  drawDeerIcons(ctx);
  if (G.combo >= 1 && G.mode === 'play') {
    txt(ctx, t('combo', Math.min(5, 1 + G.combo)), W / 2, HUD_H + 6, '#8fe3ff', 8, 'center');
  }
  if (G.msgT > 0) txt(ctx, G.msg, W / 2, HUD_H + 22, '#ffffff', 8, 'center');
}

function render(ctx) {
  if (G.scene === 'workshop') {
    drawWorkshop(ctx);
    return;
  }
  ctx.drawImage(SKY, 0, 0);
  for (const s of STARS) {
    const a = Math.sin(G.anim * 2 + s.p);
    if (a < -0.3) continue;
    ctx.fillStyle = a > 0.7 ? '#ffffff' : '#9aa4d8';
    ctx.fillRect(s.x, s.y, 1, 1);
  }
  ctx.drawImage(MOON, 520, HUD_H + 10);
  tile(ctx, HILLS, 800, G.camX * 0.1);
  tile(ctx, CITY, 960, G.camX * 0.3);

  const ox = G.shake > 0 ? rndi(-2, 2) : 0;
  const oy = G.shake > 0 ? rndi(-2, 2) : 0;
  const cam = Math.round(G.camX);
  ctx.save();
  ctx.translate(-cam + ox, oy);
  ctx.fillStyle = '#dfe8f5';
  ctx.fillRect(cam - 10, GROUND, W + 20, H - GROUND);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cam - 10, GROUND, W + 20, 1);
  for (const h of G.houses) if (h.x - 20 < cam + W && h.x + h.w + 20 > cam) drawHouse(ctx, h);
  for (const p of G.pickups) drawPickup(ctx, p);
  for (const p of G.presents) ctx.drawImage(p.spr, Math.round(p.x), Math.round(p.y));
  for (const b of G.birds) {
    ctx.drawImage(Math.floor(b.ph * 8) % 2 ? SPR.birdA : SPR.birdB, Math.round(b.x), Math.round(b.yy));
  }
  for (const r of G.rockets) {
    if (r.boom >= 0) continue;
    drawRocketGuide(ctx, r);
    if (r.warn > 0) continue;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(r.x), Math.round(r.y), 1, 5);
    ctx.fillStyle = r.color;
    ctx.fillRect(Math.round(r.x) - 1, Math.round(r.y) - 1, 3, 2);
  }
  ctx.globalAlpha = 0.8;
  for (const d of G.lost) ctx.drawImage(SPR.deerB, Math.round(d.x), Math.round(d.y));
  ctx.globalAlpha = 1;
  ctx.restore();

  drawTeam(ctx, ox, oy);

  ctx.save();
  ctx.translate(-cam + ox, oy);
  drawParts(ctx);
  ctx.restore();

  ctx.fillStyle = '#ffffff';
  for (const f of FLAKES) {
    ctx.globalAlpha = f.s === 2 ? 0.9 : 0.6;
    ctx.fillRect(Math.round(f.x + Math.sin(f.p * 2) * 2), Math.round(f.y), f.s, f.s);
  }
  ctx.globalAlpha = 1;
  drawHUD(ctx);
}
