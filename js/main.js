'use strict';
// Запуск, керування, меню, головний цикл.

const canvas = document.getElementById('screen');
const ctx = canvas.getContext('2d', { alpha: false }); // кадр завжди непрозорий
ctx.imageSmoothingEnabled = false;
const wrap = document.getElementById('wrap');
const $ = (id) => document.getElementById(id);
const panels = { title: $('title'), pause: $('pause'), settings: $('settings'), result: $('result') };
const touchUI = $('touch');
const pauseBtn = $('pause-btn');
const btnUp = $('btn-up');
const btnDrop = $('btn-drop');

const LIFT_KEYS = ['Space', 'ArrowUp', 'KeyW'];
const DROP_KEYS = ['ArrowDown', 'KeyX', 'KeyS'];
const WORKSHOP_KEYS = [
  ['ArrowLeft', 'KeyA', 'Digit1'],
  ['ArrowDown', 'ArrowUp', 'KeyS', 'KeyW', 'Digit2'],
  ['ArrowRight', 'KeyD', 'Digit3'],
];
// Кнопка «Назад» на Android, коли гра загорнута в Capacitor; у браузері її немає.
const capApp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;

const BEST_KEY = 'nd-best';
let best = 0;
try {
  best = Number(localStorage.getItem(BEST_KEY)) || 0;
} catch (e) {
  best = 0; // приватний режим — рекорд просто не збережеться
}
let panel = 'title';          // яке меню відкрите (null — йде гра)
let settingsBack = 'title';   // куди повертатися з налаштувань
let keyLift = false;
const pointerLift = new Set();

// Підлаштувати гру під екран: ширина ігрового поля — під пропорції телефона (див. screenWidth),
// плюс відступи від вирізу камери, щоб рахунок і кнопки не ховалися під нею.
function fit() {
  W = screenWidth();
  if (canvas.width !== W) {
    canvas.width = W; // скидає стан контексту
    ctx.imageSmoothingEnabled = false;
    rebuildScreen();
  }
  const s = Math.min(innerWidth / W, innerHeight / H);
  wrap.style.width = Math.floor(W * s) + 'px';
  wrap.style.height = Math.floor(H * s) + 'px';
  wrap.style.fontSize = (8 * s) + 'px';
  const safe = getComputedStyle($('safe'));
  SAFE_L = (parseFloat(safe.paddingLeft) || 0) / s;
  SAFE_R = (parseFloat(safe.paddingRight) || 0) / s;
}

function show(name) {
  panel = name;
  for (const [k, el] of Object.entries(panels)) el.classList.toggle('hidden', k !== name);
  keyLift = false;
  pointerLift.clear();
  pressBtn(btnUp, BUTTON_IMAGES.up, false);
  if (document.activeElement) document.activeElement.blur();
}

function isPaused() {
  return G.mode === 'play' && panel !== null;
}

// Йде гра без жодного меню поверх.
function flying() {
  return G.mode === 'play' && panel === null;
}

function goFullscreen() {
  const el = document.documentElement;
  if (!IS_TOUCH || document.fullscreenElement || !el.requestFullscreen) return;
  el.requestFullscreen()
    .then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'))
    .catch(() => { /* браузер не дозволив — граємо як є */ });
}

function start() {
  audioInit();
  goFullscreen();
  newGame('play');
  show(null);
  musicStart();
}

function saveBest() {
  if (G.score <= best) return false;
  best = G.score;
  try { localStorage.setItem(BEST_KEY, String(best)); } catch (e) { /* не зберігся — не страшно */ }
  return true;
}

function toMenu() {
  saveBest(); // рекорд рахується і тоді, коли гравець вийшов посеред гри
  musicStop();
  newGame('title');
  show('title');
}

function openSettings() {
  settingsBack = panel;
  renderSettings();
  show('settings');
}

function handleBack() {
  if (panel === 'settings') show(settingsBack);
  else if (flying()) show('pause');
  else if (panel === 'pause') show(null);
  else if (panel === 'result') toMenu();
  else if (panel === 'title' && capApp) capApp.exitApp();
}

function showResult() {
  const win = G.mode === 'win';
  const record = saveBest();
  $('res-title').textContent = t(win ? 'win_title' : 'lose_title');
  $('res-text').textContent = [
    win ? t('win_text') : t('lasted', clockText()),
    t('delivered', G.delivered),
    t('points', G.score) + (record && G.score > 0 ? t('record_mark') : ''),
    t('best', best),
  ].join('\n');
  show('result');
}

// --- налаштування ---
function renderSettings() {
  $('opt-lang').textContent = LANG_NAMES[settings.lang];
  $('opt-music').value = settings.music;
  $('opt-sfx').value = settings.sfx;
  $('val-music').textContent = settings.music ? settings.music + '%' : t('off');
  $('val-sfx').textContent = settings.sfx ? settings.sfx + '%' : t('off');
  $('opt-controls').textContent = t(settings.controls === 'buttons' ? 'ctrl_buttons' : 'ctrl_halves');
  $('opt-vibro').textContent = t(settings.vibro ? 'on' : 'off');
  $('best-label').textContent = t('best_label', best);
  $('opt-reset').textContent = t('reset');
  $('opt-reset').dataset.armed = '';
}

function settingsChanged() {
  saveSettings();
  renderSettings();
}

$('opt-lang').addEventListener('click', () => {
  const codes = Object.keys(LANG_NAMES);
  settings.lang = codes[(codes.indexOf(settings.lang) + 1) % codes.length];
  settings.langChosen = true;
  applyLanguage();
  settingsChanged();
});

$('opt-music').addEventListener('input', (e) => {
  settings.music = Number(e.target.value);
  settingsChanged();
});
$('opt-sfx').addEventListener('input', (e) => {
  settings.sfx = Number(e.target.value);
  settingsChanged();
  audioInit();
  SFX.deliver(1); // щоб почути гучність
});
$('opt-controls').addEventListener('click', () => {
  settings.controls = settings.controls === 'buttons' ? 'halves' : 'buttons';
  settingsChanged();
});
$('opt-vibro').addEventListener('click', () => {
  settings.vibro = !settings.vibro;
  settingsChanged();
  vibrate(60);
});
$('opt-reset').addEventListener('click', (e) => {
  // перше натискання питає, друге скидає
  if (!e.target.dataset.armed) {
    e.target.dataset.armed = '1';
    e.target.textContent = t('sure');
    return;
  }
  best = 0;
  try { localStorage.removeItem(BEST_KEY); } catch (err) { /* нічого */ }
  renderSettings();
});
$('close-settings').addEventListener('click', () => show(settingsBack));
document.querySelectorAll('[data-open-settings]').forEach((b) => b.addEventListener('click', openSettings));
document.querySelectorAll('[data-to-menu]').forEach((b) => b.addEventListener('click', toMenu));
$('start').addEventListener('click', start);
$('again').addEventListener('click', start);
$('resume').addEventListener('click', () => show(null));
pauseBtn.addEventListener('click', () => show('pause'));

// --- клавіатура ---
addEventListener('keydown', (e) => {
  if (LIFT_KEYS.includes(e.code) || DROP_KEYS.includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  if (e.code === 'KeyM') return setMuted(!muted);
  if (e.code === 'Escape') return handleBack();
  if (panel === 'title' || panel === 'result') {
    if (e.code === 'Space' || e.code === 'Enter') start();
    return;
  }
  if (e.code === 'KeyP') {
    if (flying() || panel === 'pause') handleBack();
    return;
  }
  if (panel !== null) return;
  if (G.scene === 'workshop') {
    const slot = WORKSHOP_KEYS.findIndex((keys) => keys.includes(e.code));
    if (slot >= 0) workshopInput(slot);
    else if (e.code === 'Space' || e.code === 'Enter') workshopInput(-1);
    return;
  }
  if (LIFT_KEYS.includes(e.code)) keyLift = true;
  if (DROP_KEYS.includes(e.code)) dropGift();
});
addEventListener('keyup', (e) => {
  if (LIFT_KEYS.includes(e.code)) keyLift = false;
});

// --- дотик і мишка ---
canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  audioInit();
  if (G.mode !== 'play' || panel !== null) return;
  const r = canvas.getBoundingClientRect();
  if (G.scene === 'workshop') {
    // тап по третині екрана — відповідний мішок
    workshopInput(Math.min(2, Math.floor((e.clientX - r.left) / r.width * 3)));
    return;
  }
  if (e.button === 2) return dropGift();
  if (settings.controls === 'buttons' && e.pointerType !== 'mouse') return;
  if (e.clientX - r.left < r.width / 2) pointerLift.add(e.pointerId);
  else dropGift();
});
function pressBtn(btn, images, on) {
  btn.style.backgroundImage = 'url(' + images[on ? 1 : 0] + ')';
}
btnUp.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  pointerLift.add(e.pointerId);
  pressBtn(btnUp, BUTTON_IMAGES.up, true);
});
btnDrop.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  dropGift();
  pressBtn(btnDrop, BUTTON_IMAGES.drop, true);
  setTimeout(() => pressBtn(btnDrop, BUTTON_IMAGES.drop, false), 120);
});
const release = (e) => {
  pointerLift.delete(e.pointerId);
  if (pointerLift.size === 0) pressBtn(btnUp, BUTTON_IMAGES.up, false);
};
addEventListener('pointerup', release);
addEventListener('pointercancel', release);
addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('visibilitychange', () => {
  if (document.hidden && flying()) show('pause');
});
if (capApp) capApp.addListener('backButton', handleBack);
addEventListener('resize', fit);

// --- головний цикл ---
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  G.lift = keyLift || pointerLift.size > 0;
  if (!isPaused()) {
    update(dt);
    musicTick();
  }
  render(ctx);
  const playing = flying();
  touchUI.classList.toggle('hidden', !(playing && G.scene === 'fly' && settings.controls === 'buttons'));
  pauseBtn.classList.toggle('hidden', !playing);
  if (gameOver() && G.endT > 1.6 && panel === null) showResult();
  requestAnimationFrame(frame);
}

rebuildScreen(); // небо, зорі й кімнату майстерні готуємо заздалегідь, щоб вхід у неї не підвисав
pressBtn(btnDrop, BUTTON_IMAGES.drop, false);
pressBtn(pauseBtn, BUTTON_IMAGES.pause, false);
applySettings();
applyLanguage();
fit();
newGame('title');
show('title');
requestAnimationFrame(frame);
