'use strict';
// Переклади. Нова мова = новий блок з тими самими ключами + назва в LANG_NAMES.

const LANG_NAMES = { uk: 'Українська', en: 'English', pl: 'Polski' };

const STRINGS = {
  uk: {
    title: 'Нічна доставка',
    intro: '31 грудня, 21:00. До опівночі — три години.\nРознеси подарунки по димарях!',
    help_up_key: 'Пробіл / ↑', help_up: ' або кнопка зі стрілкою — сани вгору',
    help_drop_key: 'X / ↓', help_drop: ' або кнопка з подарунком — кинути',
    help_tree: 'Ялинка у вікні — подвійні очки',
    help_smoke: 'Не кидай у димар, що димить!',
    help_deer: 'Олені — це життя. Дзвіночок повертає оленя',
    help_workshop: 'О 22:00 і 23:00 — майстерня: розклади іграшки',
    ws_title: 'МАЙСТЕРНЯ', ws_rule_color: 'Сортуй за кольором', ws_rule_kind: 'Сортуй за видом іграшки',
    ws_hint: '← ↓ → або тап по мішку', ws_wrong: 'не той мішок!', ws_streak: 'серія! +2',
    ws_done: 'Подарунків: +{0}', ws_continue: 'Летимо далі!',
    start: 'Почати', settings: 'Налаштування', pause: 'Пауза', pause_hint: 'Пауза (P)',
    resume: 'Продовжити', menu: 'У меню', again: 'Ще раз', back: 'Назад',
    music: 'Музика', sfx: 'Звуки', controls: 'Керування', ctrl_buttons: 'Кнопки',
    ctrl_halves: 'Половини екрана', vibro: 'Вібрація', on: 'Увімк.', off: 'Вимк.',
    language: 'Мова', best_label: 'Рекорд: {0}', reset: 'Скинути', sure: 'Точно?',
    btn_up: 'Вгору', btn_drop: 'Кинути подарунок',
    win_title: 'З Новим роком!', lose_title: 'Сани впали!',
    win_text: 'Встигли до опівночі!', lasted: 'Політ тривав до {0}',
    delivered: 'Доставлено: {0}', points: 'Очки: {0}', record_mark: ' — рекорд!', best: 'Найкращий: {0}',
    rotate: 'Поверни телефон горизонтально ↻',
    hud_score: 'ОЧКИ {0}', combo: 'КОМБО ×{0}',
    msg_start: 'Рознеси подарунки до опівночі!', msg_birds: '22:00 — птахів більшає',
    msg_fireworks: '23:00 — обережно, феєрверки!', msg_last: 'Ще 10 хвилин!',
    bag_empty: 'мішок порожній', burned: 'згорів! -50', gifts_plus: '+6 подарунків', deer_back: 'олень повернувся!',
    magnet_on: 'магніт — подарунки самі в димарі!',
  },
  en: {
    title: 'Night Delivery',
    intro: 'December 31, 21:00. Three hours to midnight.\nDrop the gifts down the chimneys!',
    help_up_key: 'Space / ↑', help_up: ' or arrow button — fly up',
    help_drop_key: 'X / ↓', help_drop: ' or gift button — drop a gift',
    help_tree: 'Tree in the window — double points',
    help_smoke: "Don't drop into a smoking chimney!",
    help_deer: 'Reindeer are your lives. A bell brings one back',
    help_workshop: 'At 22:00 and 23:00 — workshop: sort the toys',
    ws_title: 'WORKSHOP', ws_rule_color: 'Sort by color', ws_rule_kind: 'Sort by toy type',
    ws_hint: '← ↓ → or tap a sack', ws_wrong: 'wrong sack!', ws_streak: 'streak! +2',
    ws_done: 'Gifts: +{0}', ws_continue: "Let's fly on!",
    start: 'Play', settings: 'Settings', pause: 'Paused', pause_hint: 'Pause (P)',
    resume: 'Resume', menu: 'Main menu', again: 'Play again', back: 'Back',
    music: 'Music', sfx: 'Sounds', controls: 'Controls', ctrl_buttons: 'Buttons',
    ctrl_halves: 'Screen halves', vibro: 'Vibration', on: 'On', off: 'Off',
    language: 'Language', best_label: 'Best: {0}', reset: 'Reset', sure: 'Sure?',
    btn_up: 'Fly up', btn_drop: 'Drop a gift',
    win_title: 'Happy New Year!', lose_title: 'The sleigh crashed!',
    win_text: 'Made it by midnight!', lasted: 'The flight lasted until {0}',
    delivered: 'Delivered: {0}', points: 'Score: {0}', record_mark: ' — new best!', best: 'Best: {0}',
    rotate: 'Turn your phone sideways ↻',
    hud_score: 'SCORE {0}', combo: 'COMBO ×{0}',
    msg_start: 'Deliver the gifts by midnight!', msg_birds: '22:00 — more birds ahead',
    msg_fireworks: '23:00 — watch out for fireworks!', msg_last: '10 minutes left!',
    bag_empty: 'bag is empty', burned: 'burned! -50', gifts_plus: '+6 gifts', deer_back: 'reindeer is back!',
    magnet_on: 'magnet — gifts fly to chimneys!',
  },
  pl: {
    title: 'Nocna dostawa',
    intro: '31 grudnia, 21:00. Do północy trzy godziny.\nWrzuć prezenty przez kominy!',
    help_up_key: 'Spacja / ↑', help_up: ' lub przycisk ze strzałką — w górę',
    help_drop_key: 'X / ↓', help_drop: ' lub przycisk z prezentem — zrzuć',
    help_tree: 'Choinka w oknie — podwójne punkty',
    help_smoke: 'Nie wrzucaj do dymiącego komina!',
    help_deer: 'Renifery to życia. Dzwonek przywraca renifera',
    help_workshop: 'O 22:00 i 23:00 — warsztat: posortuj zabawki',
    ws_title: 'WARSZTAT', ws_rule_color: 'Sortuj według koloru', ws_rule_kind: 'Sortuj według rodzaju',
    ws_hint: '← ↓ → lub dotknij worka', ws_wrong: 'nie ten worek!', ws_streak: 'seria! +2',
    ws_done: 'Prezenty: +{0}', ws_continue: 'Lecimy dalej!',
    start: 'Graj', settings: 'Ustawienia', pause: 'Pauza', pause_hint: 'Pauza (P)',
    resume: 'Wznów', menu: 'Menu', again: 'Jeszcze raz', back: 'Wstecz',
    music: 'Muzyka', sfx: 'Dźwięki', controls: 'Sterowanie', ctrl_buttons: 'Przyciski',
    ctrl_halves: 'Połówki ekranu', vibro: 'Wibracje', on: 'Wł.', off: 'Wył.',
    language: 'Język', best_label: 'Rekord: {0}', reset: 'Resetuj', sure: 'Na pewno?',
    btn_up: 'W górę', btn_drop: 'Zrzuć prezent',
    win_title: 'Szczęśliwego Nowego Roku!', lose_title: 'Sanie spadły!',
    win_text: 'Udało się przed północą!', lasted: 'Lot trwał do {0}',
    delivered: 'Dostarczono: {0}', points: 'Punkty: {0}', record_mark: ' — rekord!', best: 'Najlepszy: {0}',
    rotate: 'Obróć telefon poziomo ↻',
    hud_score: 'PUNKTY {0}', combo: 'KOMBO ×{0}',
    msg_start: 'Rozwieź prezenty do północy!', msg_birds: '22:00 — coraz więcej ptaków',
    msg_fireworks: '23:00 — uwaga, fajerwerki!', msg_last: 'Jeszcze 10 minut!',
    bag_empty: 'worek pusty', burned: 'spalony! -50', gifts_plus: '+6 prezentów', deer_back: 'renifer wrócił!',
    magnet_on: 'magnes — prezenty same lecą do kominów!',
  },
};

function detectLang() {
  const langs = navigator.languages || [navigator.language || 'en'];
  for (const l of langs) {
    const code = String(l).slice(0, 2).toLowerCase();
    if (STRINGS[code]) return code;
  }
  return 'en';
}

// t('points', 120) → 'Очки: 120'; невідомий ключ — береться англійський.
function t(key, ...args) {
  const s = (STRINGS[settings.lang] || STRINGS.en)[key] || STRINGS.en[key] || key;
  return s.replace(/\{(\d)\}/g, (_, i) => args[i]);
}

function applyLanguage() {
  document.documentElement.lang = settings.lang;
  document.title = t('title');
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-label]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nLabel));
    el.title = t(el.dataset.i18nLabel);
  });
}

if (!STRINGS[settings.lang]) settings.lang = detectLang();
