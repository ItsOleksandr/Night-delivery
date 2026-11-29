'use strict';
// Логіка гри. Координата x — світова (разом з камерою), y — екранна.

const PX = 90;          // де на екрані стоять сани
const DURATION = 180;   // 3 хвилини гри = 21:00…00:00
const START_GIFTS = 15;
const GIFT_CAP = 40;
const MAGNET_TIME = 6;  // секунд дії магніту
// Тестові режими: index.html?rockets — феєрверки з першої секунди,
// index.html?workshop — перша майстерня вже на 3-й секунді.
const QS = new URLSearchParams(location.search);
const ROCKETS_AT = QS.has('rockets') ? 0 : 120;           // 23:00
const WORKSHOP_AT = QS.has('workshop') ? [3, 120] : [60, 120];
const BOOM_GROW = 70;        // px/с — як швидко росте зона вибуху
const BOOM_HIT_TIME = 0.35;  // скільки секунд вибух небезпечний
const FIRE_COLORS = ['#ff5a5f', '#ffd36b', '#8fe3ff', '#9dff8a', '#d58bff'];
const SMOKE_COLORS = ['#6b6f85', '#8a8ea3', '#565a70'];
const MAGNET_COLORS = ['#ffd36b', '#ff5a5f', '#fff1a8'];
const SNOW_COLORS = ['#ffffff', '#dfe8f5'];
const MESSAGES = [
  [0.5, 'msg_start'],
  [60, 'msg_birds'],
  [120, 'msg_fireworks'],
  [170, 'msg_last'],
];

let G = null;

function newGame(mode) {
  G = {
    mode, scene: 'fly', wsDone: [false, false], t: 0, anim: 0, camX: 0, speed: 95,
    y: 130, vy: 0, lift: false, boxes: [],
    deer: 3, gifts: START_GIFTS, score: 0, combo: 0, delivered: 0,
    houses: [], nextHouseX: 420,
    presents: [], birds: [], pickups: [], rockets: [], parts: [], lost: [],
    inv: 0, shake: 0, dropCd: 0, magnet: 0,
    nextBird: 7, nextPickup: 14, nextRocket: 0, nextSalute: 0,
    msg: '', msgT: 0, msgIdx: 0,
    endT: 0,
  };
}

function gameOver() {
  return G.mode === 'win' || G.mode === 'crash';
}

function clockText() {
  const m = Math.floor(G.t);
  if (m >= DURATION) return '00:00';
  return (21 + Math.floor(m / 60)) + ':' + String(m % 60).padStart(2, '0');
}

// Радіус вибуху ракети через t секунд після вибуху (і найбільший небезпечний — для підказки).
function boomRadius(t) { return 8 + t * BOOM_GROW; }

function deerOffset(i) { return PX + 38 + i * 24; } // екранна x оленя
function deerX(i) { return G.camX + deerOffset(i); }
function deerY(i) { return G.y - 16 + Math.round(Math.sin(G.anim * 7 + i * 1.3) * 1.5); }
function pickupY(p) { return p.y + Math.sin(G.anim * 4) * 3; } // бонус погойдується

function teamBoxes() {
  const boxes = [{ x: G.camX + PX + 3, y: G.y - 14, w: 28, h: 26 }];
  for (let i = 0; i < G.deer; i++) boxes.push({ x: deerX(i) + 3, y: deerY(i) + 8, w: 26, h: 14 });
  return boxes;
}

// Чи зачіпає прямокутник (x, y, w, h) упряжку.
function hitsTeam(x, y, w, h) {
  for (const b of G.boxes) {
    if (b.x < x + w && b.x + b.w > x && b.y < y + h && b.y + b.h > y) return true;
  }
  return false;
}

function circleHit(b, cx, cy, r) {
  const nx = Math.max(b.x, Math.min(cx, b.x + b.w));
  const ny = Math.max(b.y, Math.min(cy, b.y + b.h));
  return (nx - cx) ** 2 + (ny - cy) ** 2 < r * r;
}

function hitsHouse(box) {
  const bottom = box.y + box.h;
  for (const h of G.houses) {
    if (h.x - 4 > box.x + box.w || h.x + h.w + 4 < box.x) continue;
    if (bottom > surfaceY(h, box.x) || bottom > surfaceY(h, box.x + box.w / 2) || bottom > surfaceY(h, box.x + box.w)) {
      return true;
    }
  }
  return false;
}

// Найвища точка будинків на відрізку [x, x + w] — щоб бонус не з'явився всередині будинку.
function skylineAt(x, w) {
  let y = GROUND;
  for (const h of G.houses) {
    y = Math.min(y, surfaceY(h, x), surfaceY(h, x + w / 2), surfaceY(h, x + w));
  }
  return y;
}

function spark(x, y, vx, vy, life, color, g = 0, size = 1) {
  const p = { x, y, vx, vy, life, max: life, color, g, size };
  G.parts.push(p);
  return p;
}

// follow — напис летить разом із санями (для бонусів), інакше лишається над місцем події.
function addText(x, y, text, color, follow = false) {
  G.parts.push({ x, y, vx: 0, vy: -30, life: 1.1, max: 1.1, text, color, g: 0, follow });
}

function burst(x, y, n, colors, speed, grav, life) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.3 + Math.random() * 0.7);
    spark(x, y, Math.cos(a) * v, Math.sin(a) * v, life * (0.6 + Math.random() * 0.4), pick(colors), grav,
      Math.random() < 0.3 ? 2 : 1);
  }
}

function dropGift() {
  if (G.mode !== 'play' || G.dropCd > 0) return;
  if (G.gifts <= 0) {
    SFX.empty();
    addText(G.camX + PX + 16, G.y - 34, t('bag_empty'), '#bcc6dc');
    G.dropCd = 0.4;
    return;
  }
  G.gifts--;
  G.dropCd = 0.22;
  const p = {
    x: G.camX + PX + 12, y: G.y + 4,
    vx: G.speed, vy: Math.max(0, G.vy * 0.3) + 30,
    spr: pick(SPR.gifts),
  };
  if (G.magnet > 0) p.target = magnetTarget(p.x + 4, p.y + 4);
  G.presents.push(p);
  SFX.drop();
}

// Магніт: найближчий попереду димар, що чекає подарунок, нижче за сани
// і ще не «зайнятий» іншим подарунком у польоті.
function magnetTarget(x, y) {
  const taken = new Set(G.presents.map((p) => p.target).filter(Boolean));
  let found = null;
  let bestDx = Infinity;
  for (const h of G.houses) {
    const c = h.chimney;
    if (!c || h.smoke || h.delivered || taken.has(h) || c.top < y + 10) continue;
    const dx = c.x + c.w / 2 - x;
    if (dx > -30 && dx < 170 && Math.abs(dx) < bestDx) {
      bestDx = Math.abs(dx);
      found = h;
    }
  }
  return found;
}

function hurt() {
  if (G.inv > 0 || G.mode !== 'play') return;
  G.deer--;
  G.combo = 0;
  G.inv = 1.6;
  G.shake = 0.3;
  SFX.hit();
  vibrate(G.deer <= 0 ? 250 : 80);
  G.lost.push({ x: deerX(G.deer), y: deerY(G.deer), vx: G.speed * 0.4, vy: -110 });
  if (G.deer <= 0) endGame('crash');
}

function endGame(mode) {
  G.mode = mode;
  G.endT = 0;
  musicStop();
  if (mode === 'win') SFX.win();
  else SFX.over();
}

function update(dt) {
  G.anim += dt;
  if (G.scene === 'workshop') {
    updateWorkshop(dt);
    updateParts(dt);
    return;
  }
  if (G.mode === 'play') {
    G.t += dt;
    const round = WORKSHOP_AT.findIndex((at, i) => G.t >= at && !G.wsDone[i]);
    if (round >= 0) {
      G.wsDone[round] = true;
      G.t = WORKSHOP_AT[round];
      startWorkshop(round);
      return;
    }
    if (G.t >= DURATION) endGame('win');
  }
  if (gameOver()) G.endT += dt;
  const diff = Math.min(1, G.t / DURATION);
  G.speed = G.mode === 'crash' ? Math.max(0, G.speed - 90 * dt) : 95 + 70 * diff;
  G.camX += G.speed * dt;
  G.inv = Math.max(0, G.inv - dt);
  G.shake = Math.max(0, G.shake - dt);
  G.dropCd = Math.max(0, G.dropCd - dt);
  G.magnet = Math.max(0, G.magnet - dt);
  G.msgT = Math.max(0, G.msgT - dt);
  if (G.mode === 'play' && G.msgIdx < MESSAGES.length && G.t >= MESSAGES[G.msgIdx][0]) {
    G.msg = t(MESSAGES[G.msgIdx][1]);
    G.msgT = 3;
    G.msgIdx++;
  }
  updatePlayer(dt);
  G.boxes = G.mode === 'play' ? teamBoxes() : [];
  updateHouses(diff);
  updatePresents(dt);
  updateHazards(dt, diff);
  updatePickups(dt);
  updateParts(dt);
  updateSnow(dt);
}

function updatePlayer(dt) {
  if (G.mode === 'title' || G.mode === 'win') {
    // автопілот: на заставці гойдається, після перемоги злітає вгору
    const target = G.mode === 'win' ? 70 : 120 + Math.sin(G.anim * 1.2) * 20;
    G.vy += ((target - G.y) * 3 - G.vy) * 2 * dt;
    G.y += G.vy * dt;
    return;
  }
  if (G.mode === 'crash') {
    if (G.y < GROUND - 12) {
      G.vy += 500 * dt;
      G.y = Math.min(GROUND - 12, G.y + G.vy * dt);
      if (G.y >= GROUND - 12) {
        burst(G.camX + PX + 16, GROUND, 24, SNOW_COLORS, 90, 200, 0.8);
        SFX.miss();
      }
    }
    return;
  }
  G.vy += (G.lift ? -760 : 430) * dt;
  G.vy = Math.max(-170, Math.min(180, G.vy));
  G.y += G.vy * dt;
  if (G.y < SKY_TOP) {
    G.y = SKY_TOP;
    if (G.vy < 0) G.vy = 0;
  }
  if (G.y + 12 > GROUND) {
    G.y = GROUND - 12;
    G.vy = -150;
    hurt();
  }
  if (teamBoxes().some(hitsHouse)) {
    hurt();
    if (G.vy > -60) G.vy = -140;
  }
}

function updateHouses(diff) {
  while (G.nextHouseX < G.camX + W + 80) {
    const h = makeHouse(G.nextHouseX, G.mode === 'title' ? 0 : diff);
    G.houses.push(h);
    G.nextHouseX += h.w + rndi(10, 40);
  }
  G.houses = G.houses.filter((h) => h.x + h.w + 10 > G.camX);
  for (const h of G.houses) {
    if (!h.smoke || Math.random() > 0.25) continue;
    const c = h.chimney;
    spark(c.x + rnd(2, c.w - 2), c.top - 2, rnd(-8, 4), rnd(-30, -18), 1.6, pick(SMOKE_COLORS), 0, 3).smoke = true;
    if (Math.random() < 0.15) spark(c.x + rnd(2, c.w - 2), c.top, rnd(-10, 10), rnd(-60, -30), 0.6, '#ff9a3d', 40);
  }
}

function updatePresents(dt) {
  for (const p of G.presents) {
    const prevY = p.y + 4;
    if (p.target) {
      // самонаведення: летить прямо до верху димаря
      const c = p.target.chimney;
      const dx = c.x + c.w / 2 - (p.x + 4);
      const dy = c.top + 1 - (p.y + 4);
      const d = Math.max(1, Math.hypot(dx, dy));
      p.vx = dx / d * 240;
      p.vy = dy / d * 240;
      if (Math.random() < 0.7) spark(p.x + 4, p.y + 4, rnd(-10, 10), rnd(-10, 10), 0.4, pick(MAGNET_COLORS));
    } else {
      p.vx -= p.vx * 0.7 * dt;
      p.vy += 420 * dt;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    const x = p.x + 4;
    const y = p.y + 4;
    for (const h of G.houses) {
      const c = h.chimney;
      if (c && prevY <= c.top && y > c.top && x >= c.x - 1 && x <= c.x + c.w + 1) {
        intoChimney(h);
        p.dead = true;
        break;
      }
      // магнітний подарунок «пролітає» над чужими дахами — інакше б'ється об висотку дорогою до цілі
      if (y > surfaceY(h, x) && (!p.target || h === p.target)) {
        landed(x, y);
        p.dead = true;
        break;
      }
    }
    if (!p.dead && y > GROUND) {
      landed(x, GROUND);
      p.dead = true;
    }
  }
  G.presents = G.presents.filter((p) => !p.dead);
}

function intoChimney(h) {
  const c = h.chimney;
  const cx = c.x + c.w / 2;
  if (h.smoke) {
    G.score = Math.max(0, G.score - 50);
    G.combo = 0;
    addText(cx, c.top - 14, t('burned'), '#ff7a5a');
    burst(cx, c.top, 18, ['#ff9a3d', '#ffd36b', '#565a70'], 70, 60, 0.7);
    SFX.burn();
  } else if (h.delivered) {
    G.score += 20;
    addText(cx, c.top - 14, '+20', '#bcc6dc');
    SFX.drop();
  } else {
    h.delivered = true;
    const mult = Math.min(5, 1 + G.combo);
    const pts = 100 * (h.waiting ? 2 : 1) * mult;
    G.score += pts;
    G.combo++;
    G.delivered++;
    addText(cx, c.top - 14, '+' + pts, h.waiting ? '#ffd36b' : '#f4f6fb');
    burst(cx, c.top, 14, ['#ffd36b', '#fff1a8', '#ffffff'], 60, 30, 0.6);
    SFX.deliver(mult);
  }
}

function landed(x, y) {
  G.combo = 0;
  burst(x, y, 10, SNOW_COLORS, 50, 150, 0.5);
  SFX.miss();
}

function updateHazards(dt, diff) {
  const playing = G.mode === 'play';

  G.nextBird -= dt;
  if (playing && G.nextBird <= 0) {
    const n = rndi(2, 3 + Math.floor(diff * 3));
    const by = rnd(SKY_TOP, 190);
    for (let i = 0; i < n; i++) {
      G.birds.push({ x: G.camX + W + 20 + i * 16, y: by + rnd(-14, 14), vx: -rnd(35, 65), ph: rnd(0, 6) });
    }
    G.nextBird = rnd(5 - 2.5 * diff, 8 - 3.5 * diff);
  }
  for (const b of G.birds) {
    b.x += b.vx * dt;
    b.ph += dt;
    b.yy = b.y + Math.sin(b.ph * 3) * 6;
    if (hitsTeam(b.x + 1, b.yy + 1, 7, 5)) {
      hurt();
      b.dead = true;
      burst(b.x + 4, b.yy + 3, 10, ['#f4f6fb', '#bcc6dc'], 60, 80, 0.6);
    }
  }
  G.birds = G.birds.filter((b) => !b.dead && b.x > G.camX - 30);

  if (playing && G.t >= ROCKETS_AT) {
    G.nextRocket -= dt;
    if (G.nextRocket <= 0) {
      // warn — секунда попередження на землі перед запуском (див. drawRocketGuide)
      G.rockets.push({
        x: G.camX + rnd(PX + 200, W - 10), y: GROUND, vy: -rnd(200, 250),
        top: rnd(60, 210), color: pick(FIRE_COLORS), boom: -1, warn: 1,
      });
      SFX.fuse();
      G.nextRocket = rnd(1.6, 3.4 - 1.4 * (G.t - ROCKETS_AT) / (DURATION - ROCKETS_AT));
    }
  }
  if (G.mode === 'win') {
    G.nextSalute -= dt;
    if (G.nextSalute <= 0) {
      const c = pick(FIRE_COLORS);
      burst(G.camX + rnd(60, W - 60), rnd(40, 170), 50, [c, '#ffffff', c], 120, 50, 1.4);
      SFX.boom(0.06);
      G.nextSalute = rnd(0.25, 0.6);
    }
  }
  for (const r of G.rockets) {
    if (r.warn > 0) {
      r.warn -= dt;
    } else if (r.boom < 0) {
      r.y += r.vy * dt;
      if (Math.random() < 0.6) spark(r.x, r.y + 4, rnd(-6, 6), rnd(10, 30), 0.4, '#ffd36b');
      if (r.y <= r.top) {
        r.boom = 0;
        burst(r.x, r.y, 40, [r.color, '#ffffff', r.color], 110, 60, 1.1);
        if (playing) SFX.boom();
      }
    } else {
      r.boom += dt;
      const rad = boomRadius(r.boom);
      if (r.boom < BOOM_HIT_TIME && G.boxes.some((bx) => circleHit(bx, r.x, r.y, rad))) hurt();
    }
  }
  G.rockets = G.rockets.filter((r) => r.boom < BOOM_HIT_TIME + 0.05 && r.x > G.camX - 40);
}

function updatePickups(dt) {
  if (G.mode !== 'play') return;
  G.nextPickup -= dt;
  if (G.gifts === 0 && !G.pickups.some((p) => p.type === 'bag')) G.nextPickup = Math.min(G.nextPickup, 2);
  if (G.nextPickup <= 0) {
    let type = Math.random() < 0.35 ? 'magnet' : 'bag';
    if (G.deer < 3 && Math.random() < 0.4) type = 'bell';
    const x = G.camX + W + 20;
    G.pickups.push({ type, x, y: Math.min(rnd(SKY_TOP, 170), skylineAt(x - 4, 36) - 44) });
    G.nextPickup = rnd(11, 17);
  }
  for (const p of G.pickups) {
    if (!hitsTeam(p.x - 2, pickupY(p) - 2, 30, 30)) continue;
    p.dead = true;
    SFX.pickup();
    const tx = G.camX + PX + 110; // по центру над упряжкою, щоб довгий напис влазив
    if (p.type === 'bag') {
      G.gifts = Math.min(GIFT_CAP, G.gifts + 6);
      addText(tx, p.y - 8, t('gifts_plus'), '#ffd36b', true);
    } else if (p.type === 'magnet') {
      G.magnet = MAGNET_TIME;
      addText(tx, p.y - 8, t('magnet_on'), '#ff8a8a', true);
    } else {
      G.deer = Math.min(3, G.deer + 1);
      addText(tx, p.y - 8, t('deer_back'), '#8fe3ff', true);
    }
    burst(p.x + 13, p.y + 13, 16, ['#ffd36b', '#fff1a8'], 70, 0, 0.6);
  }
  G.pickups = G.pickups.filter((p) => !p.dead && p.x > G.camX - 30);
}

function updateParts(dt) {
  // мертві частинки прибираються на місці, без нового масиву щокадру
  let n = 0;
  for (const p of G.parts) {
    p.life -= dt;
    if (p.life <= 0) continue;
    p.vy += p.g * dt;
    p.x += (p.follow ? G.speed : p.vx) * dt;
    p.y += p.vy * dt;
    G.parts[n++] = p;
  }
  G.parts.length = n;
  for (const d of G.lost) {
    d.vy += 300 * dt;
    d.x += d.vx * dt;
    d.y += d.vy * dt;
  }
  G.lost = G.lost.filter((d) => d.y < H + 40);
}
