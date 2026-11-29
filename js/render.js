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
  for (const [cx, cy, r] of [[15, 17, 3], [26, 25, 4], [18, 28, 2], [27, 14, 2]]) pixelCircle(g, cx, cy, r, '#eadcb2');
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

function makeStars() {
  return Array.from({ length: Math.round(90 * W / MIN_W) }, () => ({ x: rndi(0, W - 1), y: rndi(0, 200), p: rnd(0, 6) }));
}

const MOON = makeMoon();
const HILLS = makeHills();
const CITY = makeCity();
let SKY = null;   // залежать від ширини екрана — див. rebuildScreen
let STARS = [];

// Перебудувати все, що залежить від ширини екрана (при запуску і повороті телефона).
function rebuildScreen() {
  SKY = makeSky();
  STARS = makeStars();
  ROOM = makeRoom();
}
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
  for (let x = -Math.round(off % tw); x < W; x += tw) ctx.drawImage(img, x, 0);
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

function drawWindow(g, h, wd) {
  if (wd.tree) {
    g.fillStyle = '#ffb347';
    g.fillRect(wd.x, wd.y, 7, 9);
    g.fillStyle = '#2f8f4a';
    for (let i = 0; i < 6; i++) {
      const hw = Math.floor(i / 2);
      g.fillRect(wd.x + 3 - hw, wd.y + 2 + i, 1 + hw * 2, 1);
    }
    g.fillStyle = '#fff1a8';
    g.fillRect(wd.x + 3, wd.y + 1, 1, 1);
  } else {
    g.fillStyle = wd.lit ? '#ffd36b' : '#262040';
    g.fillRect(wd.x, wd.y, 7, 9);
    g.fillStyle = h.wall;
    g.fillRect(wd.x + 3, wd.y, 1, 9);
    g.fillRect(wd.x, wd.y + 4, 7, 1);
  }
  g.fillStyle = '#e9f0fb';
  g.fillRect(wd.x - 1, wd.y + 9, 9, 1);
}

// Нерухома частина будинку (стіни, вікна, дах, димар) — малюється один раз у світових координатах.
function drawHouseStatic(g, h) {
  g.fillStyle = PAL.K;
  g.fillRect(h.x - 1, h.top - 1, h.w + 2, h.h + 1);
  g.fillStyle = h.wall;
  g.fillRect(h.x, h.top, h.w, h.h);
  g.fillStyle = 'rgba(0,0,0,0.25)';
  g.fillRect(h.x + h.w - 3, h.top, 3, h.h);
  for (const wd of h.windows) drawWindow(g, h, wd);

  if (h.gable) {
    for (let xx = h.x - 3; xx < h.x + h.w + 3; xx++) {
      const ry = Math.round(roofY(h, xx + 0.5));
      g.fillStyle = h.roof;
      g.fillRect(xx, ry, 1, h.top - ry + 2);
      g.fillStyle = '#e9f0fb';
      g.fillRect(xx, ry, 1, 3);
    }
  } else {
    g.fillStyle = '#e9f0fb';
    g.fillRect(h.x - 2, h.top - 2, h.w + 4, 3);
  }

  const c = h.chimney;
  if (!c) return;
  const bottom = Math.round(Math.max(roofY(h, c.x), roofY(h, c.x + c.w))) + 2;
  g.fillStyle = PAL.K;
  g.fillRect(c.x - 1, c.top, c.w + 2, bottom - c.top);
  g.fillStyle = '#6e3a30';
  g.fillRect(c.x, c.top + 1, c.w, bottom - c.top - 1);
  g.fillStyle = '#5a2d26';
  for (let yy = c.top + 4; yy < bottom; yy += 3) g.fillRect(c.x, yy, c.w, 1);
  g.fillStyle = '#4a2620';
  g.fillRect(c.x - 1, c.top, c.w + 2, 2);
  if (h.smoke) {
    g.fillStyle = '#ff8a3d';
    g.fillRect(c.x + 1, c.top, c.w - 2, 1);
  } else {
    g.fillStyle = '#e9f0fb';
    g.fillRect(c.x - 1, c.top - 2, c.w + 2, 2);
  }
}

function makeHouseImage(h) {
  const top = Math.min(h.top - h.roofH, h.chimney ? h.chimney.top : h.top) - 4;
  h.imgX = h.x - 4;
  h.imgY = top;
  h.img = makeCanvas(h.w + 8, GROUND - top);
  const g = h.img.getContext('2d');
  g.translate(-h.imgX, -h.imgY);
  drawHouseStatic(g, h);
  h.treeWin = h.windows.find((wd) => wd.tree);
}

// Жовта стрілка «сюди» (над димарем, що чекає, і над іграшкою в майстерні).
function drawDownArrow(ctx, x, y, big) {
  const shaftW = big ? 3 : 2;
  const shaftH = big ? 5 : 4;
  ctx.fillStyle = '#ffd36b';
  ctx.fillRect(x - Math.floor(shaftW / 2), y, shaftW, shaftH);
  (big ? [9, 7, 5, 3] : [6, 4, 2]).forEach((w, i) => ctx.fillRect(x - Math.floor(w / 2), y + shaftH + i, w, 1));
}

function drawHouse(ctx, h) {
  if (!h.img) makeHouseImage(h);
  ctx.drawImage(h.img, h.imgX, h.imgY);
  const wd = h.treeWin;
  if (wd) {
    ctx.fillStyle = Math.floor(G.anim * 3) % 2 ? '#ff5a5f' : '#8fe3ff';
    ctx.fillRect(wd.x + 2, wd.y + 5, 1, 1);
    ctx.fillRect(wd.x + 4, wd.y + 7, 1, 1);
  }
  const c = h.chimney;
  if (!c) return;
  const mx = c.x + c.w / 2;
  if (h.waiting && !h.delivered) {
    drawDownArrow(ctx, mx, Math.round(c.top - 14 + Math.sin(G.anim * 5) * 2), false);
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
  const R = boomRadius(BOOM_HIT_TIME);
  for (let k = 0; k < 24; k++) {
    const a = k / 24 * Math.PI * 2 + G.anim;
    ctx.fillRect(Math.round(x + Math.cos(a) * R), Math.round(top + Math.sin(a) * R), 1, 1);
  }
  ctx.fillRect(x - 2, top, 5, 1);
  ctx.fillRect(x, top - 2, 1, 5);
  ctx.globalAlpha = 1;
}

function drawPickup(ctx, p) {
  const x = Math.round(p.x);
  const y = Math.round(pickupY(p));
  const big = (spr, dx, dy) => ctx.drawImage(spr, x + dx * 2, y + dy * 2, spr.width * 2, spr.height * 2);
  if (p.type === 'bag') {
    big(SPR.gifts[0], 0, 5);
    big(SPR.gifts[1], 6, 5);
    big(SPR.gifts[2], 3, 0);
  } else if (p.type === 'magnet') {
    big(SPR.magnet, 2, 2);
  } else {
    big(SPR.bell, 2, 1);
  }
  ctx.fillStyle = '#fff1a8';
  for (let k = 0; k < 4; k++) {
    const a = G.anim * 3 + k * Math.PI / 2;
    ctx.fillRect(Math.round(x + 14 + Math.cos(a) * 22), Math.round(y + 14 + Math.sin(a) * 22), 2, 2);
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
    ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

function drawTeam(ctx, ox, oy) {
  if (G.inv > 0 && Math.floor(G.anim * 16) % 2 === 0) return;
  const x = PX + ox;
  const y = Math.round(G.y) + oy;
  for (let i = G.deer - 1; i >= 0; i--) {
    pixelLine(ctx, x + 30, y + 4, deerOffset(i) + ox + 22, deerY(i) + oy + 15, '#e9b949');
  }
  for (let i = G.deer - 1; i >= 0; i--) {
    const frame = Math.floor(G.anim * 6 + i) % 2 ? SPR.deerA : SPR.deerB;
    ctx.drawImage(frame, deerOffset(i) + ox, Math.round(deerY(i)) + oy);
  }
  ctx.drawImage(SPR.moroz, x + 1, y - 19);
  ctx.drawImage(SPR.sleigh, x, y);
}

// Верхня смуга малюється в «пікселях інтерфейсу» (у UI разів більших за ігрові).
// uiLeft/uiRight — межі без вирізу камери, uiMid — центр.
function uiLeft() { return SAFE_L / UI; }
function uiRight() { return (W - SAFE_R) / UI; }
function uiMid() { return W / 2 / UI; }

function beginUI(ctx) {
  ctx.fillStyle = 'rgba(12,16,40,0.65)';
  ctx.fillRect(0, 0, W, HUD_PX);
  ctx.save();
  ctx.scale(UI, UI);
}

// Олені-життя у верхній смузі: живі яскраві, втрачені напівпрозорі.
function drawDeerIcons(ctx) {
  const x = uiRight() - 96;
  for (let i = 0; i < 3; i++) {
    ctx.globalAlpha = i < G.deer ? 1 : 0.25;
    ctx.drawImage(SPR.deerA, 19, 0, 14, 14, x + i * 18, 5, 14, 14);
  }
  ctx.globalAlpha = 1;
}

function drawGiftCounter(ctx, text, color) {
  const x = uiRight() - 160;
  ctx.drawImage(SPR.gifts[0], x, 6);
  txt(ctx, text, x + 12, 8, color);
}

// Смуга-таймер: темна рамка і заливка частки frac (0…1).
function drawBar(ctx, x, y, w, h, frac, color) {
  ctx.fillStyle = PAL.K;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x + 1, y + 1, Math.ceil((w - 2) * frac), h - 2);
}

function drawHUD(ctx) {
  if (G.mode === 'title') return;
  // тонка смуга вгорі, щоб не перекривати небо, де літають сани
  beginUI(ctx);
  const left = uiLeft() + 8;
  txt(ctx, t('hud_score', G.score), left, 8, '#f4f6fb');
  txt(ctx, clockText(), uiMid(), 4, '#ffd36b', 16, 'center');
  if (G.magnet > 0) {
    ctx.drawImage(SPR.magnet, left + 108, 6);
    drawBar(ctx, left + 120, 10, 26, 4, G.magnet / MAGNET_TIME, '#ff5a5f');
  }
  drawGiftCounter(ctx, '×' + G.gifts, G.gifts ? '#f4f6fb' : '#ff7a7a');
  drawDeerIcons(ctx);
  if (G.combo >= 1 && G.mode === 'play') {
    txt(ctx, t('combo', Math.min(5, 1 + G.combo)), uiMid(), HUD_H + 6, '#8fe3ff', 8, 'center');
  }
  if (G.msgT > 0) txt(ctx, G.msg, uiMid(), HUD_H + 20, '#ffffff', 8, 'center');
  ctx.restore();
}

function render(ctx) {
  if (G.scene === 'workshop') {
    drawWorkshop(ctx);
    return;
  }
  ctx.drawImage(SKY, 0, 0);
  // зорі мерехтять: яскраві білим, решта блакитним, частина згасла
  ctx.fillStyle = '#9aa4d8';
  for (const s of STARS) {
    const a = Math.sin(G.anim * 2 + s.p);
    if (a >= -0.3 && a <= 0.7) ctx.fillRect(s.x, s.y, 1, 1);
  }
  ctx.fillStyle = '#ffffff';
  for (const s of STARS) if (Math.sin(G.anim * 2 + s.p) > 0.7) ctx.fillRect(s.x, s.y, 1, 1);
  ctx.drawImage(MOON, W - 120, HUD_PX + 8);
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
  for (const size of [1, 2]) {
    ctx.globalAlpha = size === 2 ? 0.9 : 0.6;
    for (const f of FLAKES) {
      if (f.s === size) ctx.fillRect(Math.round(f.x + Math.sin(f.p * 2) * 2), Math.round(f.y), size, size);
    }
  }
  ctx.globalAlpha = 1;
  drawHUD(ctx);
}
