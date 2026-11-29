# Нічна доставка

Браузерна 2D-гра: Дід Мороз розвозить подарунки по димарях до опівночі.
Чистий HTML + JavaScript, без збирання і залежностей.

## Запуск

```bash
python3 -m http.server 8123
```

і відкрити http://localhost:8123 (подвійний клік по index.html не працює — браузер блокує скрипти з файлів).

`http://localhost:8123/?rockets` — тестовий режим: феєрверки з першої секунди.

## Будова

- `js/sprites.js` — піксельні спрайти (рядки символів → canvas)
- `js/world.js` — будинки, дахи, димарі
- `js/game.js` — логіка польоту, зіткнення, бонуси
- `js/render.js` — малювання
- `js/audio.js` — звуки і музика (Web Audio, без файлів)
- `js/settings.js`, `js/i18n.js` — налаштування і переклади (uk, en, pl)
- `js/main.js` — меню, керування, головний цикл
- `tools/store_art.py` — іконка і банер для Google Play → `store/`
- `fonts/` — Press Start 2P (ліцензія OFL, `fonts/OFL.txt`)
