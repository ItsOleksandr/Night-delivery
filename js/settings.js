'use strict';
// Налаштування гравця: зберігаються в localStorage, без нього — працюють до перезапуску.

const SETTINGS_KEY = 'nd-settings';
const IS_TOUCH = matchMedia('(pointer: coarse)').matches;
const DEFAULT_SETTINGS = {
  music: 70,
  sfx: 90,
  controls: IS_TOUCH ? 'buttons' : 'halves',
  vibro: true,
  lang: null, // null — визначити за мовою телефона (js/i18n.js)
  langChosen: false, // true — гравець сам обрав мову в налаштуваннях
};

let settings = loadSettings();

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
    return Object.assign({}, DEFAULT_SETTINGS, saved);
  } catch (e) {
    return Object.assign({}, DEFAULT_SETTINGS);
  }
}

function saveSettings() {
  try {
    // мову зберігаємо лише якщо гравець обрав її сам — інакше гра й далі йде за мовою телефона
    const saved = Object.assign({}, settings);
    if (!settings.langChosen) saved.lang = null;
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(saved));
  } catch (e) {
    // приватний режим — налаштування діють до перезапуску
  }
  applySettings();
}

function applySettings() {
  // квадрат — щоб гучність спадала «за слухом», а не лише в крайньому положенні
  setVolumes((settings.music / 100) ** 2, (settings.sfx / 100) ** 2);
}

function vibrate(ms) {
  // браузер дозволяє вібрацію лише після першого дотику гравця
  const touched = !navigator.userActivation || navigator.userActivation.hasBeenActive;
  if (settings.vibro && navigator.vibrate && touched) navigator.vibrate(ms);
}
