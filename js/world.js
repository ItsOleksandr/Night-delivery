'use strict';
// Розміри екрана, випадкові будинки і їхня «поверхня» для зіткнень.

const H = 360;
const GROUND = 340;
const UI = 1.25;            // інтерфейс (верхня смуга, написи) більший за пікселі гри
const HUD_H = 24;           // висота верхньої смуги в пікселях інтерфейсу
const HUD_PX = HUD_H * UI;  // те саме в пікселях гри
const SKY_TOP = HUD_PX + 22; // вище сани не піднімаються (голова Діда Мороза — під смугою)

// Висота гри завжди 360, а ширина підлаштовується під екран телефона, щоб гра була на весь екран
// без смуг по боках. Межі — щоб на дуже вузьких/широких екранах не ламалось компонування.
const MIN_W = 640;
const MAX_W = 900;
function screenWidth() {
  return Math.max(MIN_W, Math.min(MAX_W, Math.round(H * innerWidth / innerHeight)));
}
let W = screenWidth();
let SAFE_L = 0; // виріз камери / заокруглення екрана зліва і справа, у пікселях гри (рахує main.js)
let SAFE_R = 0;

const WALL_COLORS = ['#6e3b33', '#4f4566', '#3d566e', '#7a6038', '#5e3a4c', '#46604a'];
const ROOF_COLORS = ['#2e2338', '#3a2a2a', '#2a3245'];

function rnd(a, b) { return a + Math.random() * (b - a); }
function rndi(a, b) { return Math.floor(rnd(a, b + 1)); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makeHouse(x, diff) {
  const tall = diff > 0.25 && Math.random() < 0.12 + diff * 0.15;
  const w = tall ? rndi(44, 64) : rndi(56, 110);
  const h = tall ? rndi(150, 190 + Math.floor(diff * 20)) : rndi(40, 70 + Math.floor(diff * 70));
  const gable = !tall && Math.random() < 0.65;
  const house = {
    x, w, h,
    top: GROUND - h,
    gable,
    roofH: gable ? Math.min(40, Math.floor(w * rnd(0.3, 0.45))) : 0,
    wall: pick(WALL_COLORS),
    roof: pick(ROOF_COLORS),
    windows: [],
    chimney: null,
    smoke: false,
    waiting: false,
    delivered: false,
  };
  if (!tall) {
    const cw = 10;
    const cx = gable
      ? x + Math.floor(w * (Math.random() < 0.5 ? 0.2 : 0.68))
      : x + rndi(6, w - 16);
    const top = Math.min(roofY(house, cx), roofY(house, cx + cw)) - rndi(8, 14);
    house.chimney = { x: cx, w: cw, top: Math.round(top) };
    house.smoke = Math.random() < 0.12 + diff * 0.15;
    house.waiting = !house.smoke && Math.random() < 0.4;
  }
  const cols = Math.max(1, Math.floor((w - 6) / 15));
  const rows = Math.max(1, Math.floor((h - 12) / 20));
  const gapX = (w - cols * 7) / (cols + 1);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      house.windows.push({
        x: Math.round(x + gapX + c * (7 + gapX)),
        y: house.top + 8 + r * 20,
        lit: Math.random() < 0.6,
        tree: false,
      });
    }
  }
  if (house.waiting) house.windows[(rows - 1) * cols + rndi(0, cols - 1)].tree = true; // вікно в нижньому ряду
  return house;
}

// Висота даху в точці x (менше число — вище на екрані).
function roofY(h, x) {
  if (x < h.x - 3 || x > h.x + h.w + 3) return Infinity;
  if (!h.gable) return h.top;
  const mid = h.x + h.w / 2;
  const half = h.w / 2 + 3;
  return h.top - h.roofH * (1 - Math.abs(x - mid) / half);
}

// Дах разом із димарем.
function surfaceY(h, x) {
  let y = roofY(h, x);
  const c = h.chimney;
  if (c && x >= c.x && x < c.x + c.w) y = Math.min(y, c.top);
  return y;
}
