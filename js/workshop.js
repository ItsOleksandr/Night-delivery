'use strict';
// Міні-гра «Майстерня» (22:00 і 23:00): розклади іграшки по мішках.
// Кожна правильна іграшка — +1 подарунок, кожні WS_STREAK_BONUS поспіль — ще +1.

const WS_SORT_TIME = 20;
const WS_INTRO = 2;
const WS_OUTRO = 2.5;
const WS_PENALTY = 1.5;      // секунд забирає помилка
const WS_STREAK_BONUS = 5;
const WS_SACK_X = [170, 320, 470];
const WS_SACK_Y = 300;       // низ мішків
const WS_TOY_X = 320;
const WS_TOY_Y = 170;        // стрічка конвеєра — низ іграшок
const WS_TOY_GAP = 100;
const WS_KEYS = ['←', '↓', '→'];
const TOY_KINDS = Object.keys(TOY_ROWS);
const TOY_COLOR_NAMES = Object.keys(TOY_COLORS);

let WS = null;

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function newToy(slot) {
  const kinds = WS.rule === 'kind' ? WS.sacks : TOY_KINDS;
  return { kind: pick(kinds), color: pick(TOY_COLOR_NAMES), x: WS_TOY_X + (slot + 3) * WS_TOY_GAP };
}

function startWorkshop(round) {
  const rule = round % 2 === 0 ? 'color' : 'kind';
  WS = {
    rule,
    sacks: rule === 'color' ? shuffle(TOY_COLOR_NAMES.slice()) : shuffle(TOY_KINDS.slice()).slice(0, 3),
    phase: 'intro', t: 0, left: WS_SORT_TIME,
    packed: 0, streak: 0,
    queue: [], flying: [],
    shake: [0, 0, 0], toyShake: 0,
  };
  for (let i = 0; i < 4; i++) WS.queue.push(newToy(i));
  G.scene = 'workshop';
  G.parts = [];
  SFX.pickup();
}

function finishWorkshop() {
  WS = null;
  G.scene = 'fly';
  G.parts = [];
  G.birds = [];
  G.rockets = [];
  G.presents = [];
  G.y = 110;
  G.vy = 0;
  G.inv = 2; // коротка невразливість, щоб не врізатися одразу після повернення
}

function correctSack(toy) {
  return WS.sacks.indexOf(WS.rule === 'color' ? toy.color : toy.kind);
}

// slot: 0 — лівий мішок, 1 — середній, 2 — правий
function workshopInput(slot) {
  if (!WS) return;
  if (WS.phase === 'done' && WS.t > 1) {
    finishWorkshop();
    return;
  }
  if (WS.phase !== 'sort' || slot < 0) return; // slot -1 — пробіл, лише щоб пропустити підсумок
  const toy = WS.queue[0];
  if (correctSack(toy) !== slot) {
    WS.left = Math.max(0, WS.left - WS_PENALTY);
    WS.streak = 0;
    WS.shake[slot] = 0.3;
    WS.toyShake = 0.3;
    addText(WS_SACK_X[slot], WS_SACK_Y - 100, t('ws_wrong'), '#ff7a5a');
    SFX.empty();
    vibrate(40);
    return;
  }
  WS.queue.shift();
  WS.queue.push(newToy(WS.queue.length));
  WS.streak++;
  const gain = WS.streak % WS_STREAK_BONUS === 0 ? 2 : 1;
  WS.packed += gain;
  WS.flying.push({ toy, x0: toy.x, x1: WS_SACK_X[slot], t: 0, slot, gain });
  SFX.sort(WS.streak);
}

function updateWorkshop(dt) {
  WS.t += dt;
  if (WS.phase === 'intro' && WS.t >= WS_INTRO) {
    WS.phase = 'sort';
    WS.t = 0;
  } else if (WS.phase === 'sort') {
    WS.left -= dt;
    if (WS.left <= 0) {
      WS.left = 0;
      WS.phase = 'done';
      WS.t = 0;
      G.gifts = Math.min(GIFT_CAP, G.gifts + WS.packed);
      SFX.win();
    }
  } else if (WS.phase === 'done' && WS.t >= WS_OUTRO) {
    finishWorkshop();
    return;
  }
  WS.queue.forEach((toy, i) => {
    toy.x += (WS_TOY_X + i * WS_TOY_GAP - toy.x) * Math.min(1, 10 * dt);
  });
  for (const f of WS.flying) {
    f.t += dt;
    if (f.t < 0.25) continue;
    f.done = true;
    const x = WS_SACK_X[f.slot];
    burst(x, WS_SACK_Y - 40, 12, ['#ffd36b', '#fff1a8', '#ffffff'], 60, 40, 0.5);
    addText(x, WS_SACK_Y - 100, f.gain > 1 ? t('ws_streak') : '+1', f.gain > 1 ? '#8fe3ff' : '#ffd36b');
  }
  WS.flying = WS.flying.filter((f) => !f.done);
  WS.shake = WS.shake.map((s) => Math.max(0, s - dt));
  WS.toyShake = Math.max(0, WS.toyShake - dt);
}

// --- малювання ---

function drawToy(ctx, toy, cx, bottom, scale) {
  const spr = SPR.toys[toy.kind][toy.color];
  const w = spr.width * scale;
  const h = spr.height * scale;
  ctx.drawImage(spr, Math.round(cx - w / 2), Math.round(bottom - h), w, h);
}

function pixelCircle(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  for (let y = -r; y <= r; y++) {
    const half = Math.floor(Math.sqrt(r * r - y * y));
    ctx.fillRect(cx - half, cy + y, half * 2 + 1, 1);
  }
}

function drawRoom(ctx) {
  ctx.fillStyle = '#5a3a2a';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#4a2f22';
  for (let x = 0; x < W; x += 20) ctx.fillRect(x, 0, 1, 300);
  ctx.fillStyle = '#3a2a20';
  ctx.fillRect(0, 300, W, H - 300);
  ctx.fillStyle = '#2c2018';
  for (let y = 312; y < H; y += 14) ctx.fillRect(0, y, W, 1);
  ctx.fillStyle = PAL.K;
  ctx.fillRect(0, 299, W, 1);
  // вікна з нічним небом
  for (const wx of [30, 530]) {
    ctx.fillStyle = '#2c1d14';
    ctx.fillRect(wx - 4, 60, 88, 72);
    ctx.drawImage(SKY, 0, 20, 80, 64, wx, 64, 80, 64);
    ctx.fillStyle = '#ffffff';
    for (let k = 0; k < 6; k++) {
      ctx.fillRect(wx + ((k * 29 + Math.floor(G.anim * 8)) % 78), 64 + ((k * 17 + Math.floor(G.anim * 20)) % 62), 1, 1);
    }
    ctx.fillStyle = '#2c1d14';
    ctx.fillRect(wx + 39, 64, 2, 64);
    ctx.fillRect(wx, 95, 80, 2);
    ctx.fillStyle = '#e9f0fb';
    ctx.fillRect(wx - 4, 128, 88, 3);
  }
  // гірлянда
  for (let x = 0; x < W; x++) {
    const y = 40 + Math.round(Math.sin(x / 40) * 6);
    ctx.fillStyle = PAL.K;
    ctx.fillRect(x, y, 1, 1);
    if (x % 24 === 12) {
      const on = (Math.floor(G.anim * 3) + x / 24) % 2 < 1;
      ctx.fillStyle = on ? FIRE_COLORS[(x / 24 | 0) % FIRE_COLORS.length] : '#3a2a3a';
      ctx.fillRect(x - 1, y + 1, 3, 4);
    }
  }
}

function drawBelt(ctx) {
  ctx.fillStyle = '#6b6f85';
  ctx.fillRect(140, 184, 6, 116);
  ctx.fillRect(600, 184, 6, 116);
  ctx.fillStyle = PAL.K;
  ctx.fillRect(110, WS_TOY_Y, W - 110, 14);
  ctx.fillStyle = '#2a2a35';
  ctx.fillRect(111, WS_TOY_Y + 1, W - 111, 12);
  ctx.fillStyle = '#3d3d4c';
  const off = Math.floor(G.anim * 60) % 16;
  for (let x = 111 + 16 - off; x < W; x += 16) ctx.fillRect(x, WS_TOY_Y + 3, 6, 8);
  pixelCircle(ctx, 112, WS_TOY_Y + 7, 7, '#8b93a7');
  pixelCircle(ctx, 112, WS_TOY_Y + 7, 2, PAL.K);
}

function drawSack(ctx, s) {
  const shake = WS.shake[s] > 0 ? Math.round(Math.sin(WS.shake[s] * 60) * 3) : 0;
  const x = WS_SACK_X[s] + shake;
  const sw = SPR.sack.width * 3;
  const sh = SPR.sack.height * 3;
  ctx.drawImage(SPR.sack, x - sw / 2, WS_SACK_Y - sh, sw, sh);
  // табличка: колір або вид іграшки
  const by = WS_SACK_Y - sh - 36;
  ctx.fillStyle = PAL.K;
  ctx.fillRect(x - 23, by - 1, 46, 32);
  ctx.fillStyle = WS.shake[s] > 0 ? '#e08a7a' : '#c8a070';
  ctx.fillRect(x - 22, by, 44, 30);
  ctx.fillStyle = '#5a3519';
  ctx.fillRect(x - 1, by + 30, 2, 6);
  const key = WS.sacks[s];
  if (WS.rule === 'color') {
    pixelCircle(ctx, x, by + 15, 10, PAL.K);
    pixelCircle(ctx, x, by + 15, 9, TOY_COLORS[key][0]);
    pixelCircle(ctx, x - 3, by + 11, 2, 'rgba(255,255,255,0.6)');
  } else {
    const spr = SPR.toys[key].plain;
    ctx.drawImage(spr, Math.round(x - spr.width), Math.round(by + 15 - spr.height), spr.width * 2, spr.height * 2);
  }
  txt(ctx, WS_KEYS[s], x, WS_SACK_Y + 10, '#f4f6fb', 8, 'center');
}

function drawWorkshopHUD(ctx) {
  ctx.fillStyle = 'rgba(12,16,40,0.7)';
  ctx.fillRect(0, 0, W, HUD_H);
  txt(ctx, t('ws_title'), 10, 8, '#ffd36b');
  ctx.fillStyle = PAL.K;
  ctx.fillRect(220, 7, 200, 10);
  ctx.fillStyle = WS.left < 5 ? '#ff5a5f' : '#7be38a';
  ctx.fillRect(221, 8, Math.ceil(198 * WS.left / WS_SORT_TIME), 8);
  ctx.drawImage(SPR.gifts[0], 448, 6);
  txt(ctx, '+' + WS.packed, 460, 8, '#ffd36b');
  txt(ctx, t(WS.rule === 'color' ? 'ws_rule_color' : 'ws_rule_kind'), W / 2, 54, '#ffffff', 8, 'center');
}

function drawCurtain(ctx, title, sub) {
  ctx.fillStyle = 'rgba(10,14,36,0.75)';
  ctx.fillRect(0, 110, W, 100);
  txt(ctx, title, W / 2, 130, '#ffd36b', 16, 'center');
  txt(ctx, sub, W / 2, 166, '#f4f6fb', 8, 'center');
  if (WS.phase === 'intro') txt(ctx, t('ws_hint'), W / 2, 186, '#8fe3ff', 8, 'center');
}

function drawWorkshop(ctx) {
  drawRoom(ctx);
  drawBelt(ctx);
  for (let s = 0; s < 3; s++) drawSack(ctx, s);
  // черга менша й тьмяніша, поточна іграшка — велика, зі стрілкою над нею
  ctx.globalAlpha = 0.75;
  for (let i = WS.queue.length - 1; i >= 1; i--) drawToy(ctx, WS.queue[i], WS.queue[i].x, WS_TOY_Y, 2);
  ctx.globalAlpha = 1;
  const cur = WS.queue[0];
  const shake = WS.toyShake > 0 ? Math.round(Math.sin(WS.toyShake * 70) * 3) : 0;
  drawToy(ctx, cur, cur.x + shake, WS_TOY_Y, 4);
  const ay = 92 + Math.round(Math.sin(G.anim * 6) * 2);
  ctx.fillStyle = '#ffd36b';
  ctx.fillRect(WS_TOY_X - 1, ay, 3, 5);
  ctx.fillRect(WS_TOY_X - 4, ay + 5, 9, 1);
  ctx.fillRect(WS_TOY_X - 3, ay + 6, 7, 1);
  ctx.fillRect(WS_TOY_X - 2, ay + 7, 5, 1);
  ctx.fillRect(WS_TOY_X - 1, ay + 8, 3, 1);
  for (const f of WS.flying) {
    const p = Math.min(1, f.t / 0.25);
    const x = f.x0 + (f.x1 - f.x0) * p;
    const y = WS_TOY_Y + (WS_SACK_Y - 40 - WS_TOY_Y) * p - Math.sin(p * Math.PI) * 50;
    drawToy(ctx, f.toy, x, y, 4 - p * 2);
  }
  drawParts(ctx);
  drawWorkshopHUD(ctx);
  if (WS.phase === 'intro') drawCurtain(ctx, t('ws_title'), t(WS.rule === 'color' ? 'ws_rule_color' : 'ws_rule_kind'));
  if (WS.phase === 'done') drawCurtain(ctx, t('ws_done', WS.packed), t('ws_continue'));
}
