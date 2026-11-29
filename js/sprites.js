'use strict';
// Піксельні спрайти. Дід Мороз, олень і сани — ті самі, що в tools/pixel_art.py і tools/store_art.py.

const PAL = {
  K: '#1c1424', R: '#c3313a', r: '#86202b', H: '#e85a5f', M: '#8f1d2a',
  W: '#f4f6fb', w: '#bcc6dc', S: '#f1c29e', s: '#d4906c', N: '#e07272', E: '#2b1d1d',
  B: '#8a5630', b: '#5a3519', C: '#8fe3ff', c: '#3fa3dc',
  Y: '#e9b949', y: '#a8782a', O: '#fff1a8', g: '#8b93a7',
  D: '#8b5a35', d: '#5b3a22', L: '#b48352', U: '#eadcbf', A: '#d9c49a',
};

const GIFT_COLORS = ['#c3313a', '#3f7fd8', '#3aa85a', '#9b4fd1'];

const MOROZ = [
  '....C',
  '...CWC',
  '..CCWCc.........RRRR',
  '...cCc.........RRHRRr',
  '....c.........RRHHRRRr',
  '....Bb........RHRRRRrr',
  '....Bb.......wWWWWWWWWWw',
  '....Bb.......wWWWWWWWWww',
  '....Bb........WWWSSSWWW',
  '....Bb........WSESSSESW',
  '....Bb.....RRRWSSsNsSSWRRR',
  '....Bb....HRRwWWWWwWWWWwRRr',
  '....Bb...HRRRWWWWWWWWWWwRRrr',
  '...MMMWHRRRRRwWWWWWWWWWwRRrr',
  '...MMMWRRRRRrWWWWWWWWWWwRRrr',
  '....Bb....HRRWWWWWWWWWWwRRrr',
  '....Bb....HRRwWWWWWWWWWwRRrr',
  '....Bb....HRRRwWWWWWWWwRRRrr',
  '....Bb...HRRRRRWWWWWWwRRRRrr',
  '....Bb...YYYYYYYWWWWwYYYYRrr',
  '....Bb...HRRRRRRRWWwRRRRRrrr',
];

const DEER_BODY = [
  '.A..A....A..A',
  '.A..A....A..A',
  '.AA.A....A.AA',
  '..AAA....AAA',
  '...AA....AA',
  '....AA..AA',
  '.....A..A',
  '....LDDDDDDd',
  '...LDEDDDDd',
  '.KLLLDDDDD',
  '.KUULDDDDDd',
  '..UUDDDDDDDd',
  '......UDDDDDd',
  '......RRRRRRRLLLLLLLLLLLLLLdU',
  '......UYUDDDDDDDDDDDDDDDDDDDd',
  '.......UUDDDDDDDDDDDDDDDDDDDd',
  '.......UUDDDDDDDDDDDDDDDDDDDd',
  '.......UDDDDDDDDDDDDDDDDDDDDd',
  '........DDDDDDDDDDDDDDDDDDDd',
  '........dUUUUUUUUUUUUUUUUUDd',
];

// Два кадри галопу: ноги прямо і ноги витягнуті.
const LEGS_A = [
  '.........DD.Dd.......DDDDDd',
  '.........Dd.Dd........Dd.Dd',
  '.........Dd.Dd........Dd.Dd',
  '.........Dd.Dd........Dd.Dd',
  '.........Dd.Dd........Dd.Dd',
  '.........Dd.Dd........Dd.Dd',
  '.........Dd.Dd........Dd.Dd',
  '.........KK.KK........KK.KK',
];
const LEGS_B = [
  '.........DD.Dd.......DDDDDd',
  '........Dd.Dd.........Dd.Dd',
  '.......Dd.Dd...........Dd.Dd',
  '......Dd.Dd.............Dd.Dd',
  '.....Dd.Dd...............Dd.Dd',
  '....KK.KK.................KK.KK',
  '',
  '',
];

const SLEIGH = [
  'HR',
  'HRR',
  'HRRRYYYYYYYYYYYYYYYYYYYYYY',
  'HRRRRRRRRRRRRRRRRRRRRRRRRRRR',
  'HRRRRRRRRRRRRRRRRRRRRRRRRRRR',
  'HRRRRYYYRRRRRRRYYYRRRRRRRRRr',
  'rRRRRRRRRRRRRRRRRRRRRRRRRRrr',
  '.rrrrrrrrrrrrrrrrrrrrrrrrrr',
  '...Y........Y........Y.......YY',
  '...Y........Y........Y......Y..Y',
  'YYYYYYYYYYYYYYYYYYYYYYYYYYYY...Y',
  '.YYYYYYYYYYYYYYYYYYYYYYYYYYYYYY',
];

const BIRD_A = ['W.....W', '.W...W.', '..WWW..', 'YWWWWW.'];
const BIRD_B = ['.......', 'YWWWWW.', '..WWW..', '.W...W.'];

const MAGNET = [
  'WW....WW',
  'WW....WW',
  'RR....RR',
  'RR....RR',
  'RRR..RRR',
  '.RRRRRR.',
  '..RRRR..',
];

const BELL = [
  '...y...',
  '..YYY..',
  '.YOYYY.',
  '.YOYYY.',
  '.YYYYY.',
  'YYYYYYy',
  'yyyyyyy',
  '...y...',
];

// Зафарбоване піксельне коло (без згладжування).
function pixelCircle(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  for (let y = -r; y <= r; y++) {
    const half = Math.floor(Math.sqrt(r * r - y * y));
    ctx.fillRect(cx - half, cy + y, half * 2 + 1, 1);
  }
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

// Рядки символів → canvas з відступом 1 px і автоматичним темним контуром.
function makeSprite(rows, opts = {}) {
  const inner = Math.max(opts.width || 0, ...rows.map((r) => r.length));
  const w = inner + 2;
  const h = rows.length + 2;
  const grid = Array.from({ length: h }, () => new Array(w).fill('.'));
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) grid[y + 1][x + 1] = row[x];
  });
  const c = makeCanvas(w, h);
  const g = c.getContext('2d');
  const solid = (x, y) => grid[y] !== undefined && grid[y][x] !== undefined && grid[y][x] !== '.';
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let ch = grid[y][x];
      if (ch === '.') {
        if (!(solid(x + 1, y) || solid(x - 1, y) || solid(x, y + 1) || solid(x, y - 1))) continue;
        ch = 'K';
      }
      g.fillStyle = (opts.colors && opts.colors[ch]) || PAL[ch];
      g.fillRect(opts.flip ? w - 1 - x : x, y, 1, 1);
    }
  }
  return c;
}

function makeGift(color) {
  const c = makeCanvas(9, 9);
  const g = c.getContext('2d');
  g.fillStyle = PAL.K;
  g.fillRect(0, 2, 9, 7);
  g.fillRect(1, 0, 3, 3);
  g.fillRect(5, 0, 3, 3);
  g.fillStyle = color;
  g.fillRect(1, 3, 7, 5);
  g.fillStyle = PAL.Y;
  g.fillRect(4, 3, 1, 5);
  g.fillRect(1, 5, 7, 1);
  g.fillRect(2, 1, 1, 1);
  g.fillRect(6, 1, 1, 1);
  g.fillRect(4, 2, 1, 1);
  return c;
}

const ARROW = [
  '....WW....',
  '...WWWW...',
  '..WWWWWW..',
  '.WWWWWWWW.',
  'WWWWWWWWWW',
  '...WWWW...',
  '...WWWW...',
  '...WWWW...',
];
const GIFT_ICON = [
  '..YY..YY..',
  '.Y..YY..Y.',
  '..YYYYYY..',
  'RRRRYYRRRR',
  'RRRRYYRRRR',
  'YYYYYYYYYY',
  'RRRRYYRRRR',
  'RRRRYYRRRR',
  'RRRRYYRRRR',
  'rrrrYYrrrr',
];

const PAUSE_ICON = [
  'WWW.WWW',
  'WWW.WWW',
  'WWW.WWW',
  'WWW.WWW',
  'WWW.WWW',
  'WWW.WWW',
  'WWW.WWW',
];

// Піксельна кнопка 24×24 з об'ємом; натиснута — «втоплена» на 3 px.
function makeButton(icon, pressed) {
  const c = makeCanvas(24, 24);
  const g = c.getContext('2d');
  const box = (x, y, w, h, col) => {
    g.fillStyle = col;
    g.fillRect(x, y, w, h);
  };
  const rounded = (y0, y1, inset, col) => {
    const h = y1 - y0 + 1;
    box(inset + 1, y0, 22 - inset * 2, h, col);
    box(inset, y0 + 1, 24 - inset * 2, h - 2, col);
  };
  const top = pressed ? 3 : 0;
  const faceBottom = pressed ? 20 : 18;
  rounded(top, 23, 0, PAL.K);
  rounded(top + 1, 22, 1, '#1f2650');
  rounded(top + 1, faceBottom, 1, pressed ? '#4a5a9a' : '#3d4a80');
  box(3, top + 2, 18, 1, '#6a79c0');
  box(2, top + 3, 1, faceBottom - top - 5, '#6a79c0');
  const ix = Math.floor((24 - icon.width) / 2);
  const iy = Math.round((top + 1 + faceBottom) / 2 - icon.height / 2);
  g.drawImage(icon, ix, iy);
  return c;
}

// Іграшки для «Майстерні». T/t — основний колір і тінь, підставляються при створенні.
const TOY_ROWS = {
  ball: [
    '....TTTT....',
    '..TTTTTTTT..',
    '.TTWWTTTTTT.',
    '.TWWTTTTTTt.',
    'TTTTTTTTTTtt',
    'WWWWWWWWWWWW',
    'TTTTTTTTTTtt',
    'TTTTTTTTTttt',
    '.TTTTTTTttt.',
    '.tTTTTTtttt.',
    '..tttttttt..',
    '....tttt....',
  ],
  car: [
    '...TTTTTT.....',
    '..TCCTTCCT....',
    '.TTCCTTCCTTTT.',
    'TTTTTTTTTTTTTY',
    'TTTTTTTTTTTTTT',
    'tttttttttttttt',
    '.ggg......ggg.',
    '.ggg......ggg.',
  ],
  bear: [
    '.tt......tt.',
    'tTTt....tTTt',
    'tTTTTTTTTTTt',
    '.TTTTTTTTTT.',
    '.TTETTTTETT.',
    '.TTTTUUTTTT.',
    '..TTUEEUTT..',
    '...TTTTTT...',
    '.TTTTTTTTTT.',
    'TTTTUUUUTTTT',
    'TTTTUUUUTTTT',
    '.tTTttttTTt.',
  ],
  drum: [
    '.WWWWWWWWWW.',
    'WWWWWWWWWWWW',
    'TYTTTYTTTYTT',
    'TTYTYTYTYTYT',
    'TTTYTTTYTTTY',
    'TTTTTTTTTTTT',
    'tttttttttttt',
    '.WWWWWWWWWW.',
  ],
};
const TOY_COLORS = {
  red: ['#c3313a', '#86202b'],
  blue: ['#3f7fd8', '#24508f'],
  green: ['#3aa85a', '#23703a'],
};

const SACK = [
  '.......dYYd.......',
  '......dLLLLd......',
  '.......dYYd.......',
  '.....dLLLLLLd.....',
  '...dLLLLLLLLLLd...',
  '..dLLLLLLLLLLLLd..',
  '.dLLLLLLLLLLLLLLd.',
  'dLLLLLLLLLLLLLLLLd',
  'dLLLLLLLLLLLLLLLLd',
  'dLLLLLLLLLLLLLLLDd',
  'dLLLLLLLLLLLLLLDDd',
  'dLLLLLLLLLLLLLDDDd',
  'dDLLLLLLLLLLLDDDDd',
  '.dDDLLLLLLLLDDDDd.',
  '..ddDDDDDDDDDDdd..',
];

function makeToys() {
  const out = {};
  for (const [kind, rows] of Object.entries(TOY_ROWS)) {
    out[kind] = {};
    for (const [name, [main, shade]] of Object.entries(TOY_COLORS)) {
      out[kind][name] = makeSprite(rows, { colors: { T: main, t: shade } });
    }
    // нейтральний «силует» для таблички на мішку, коли сортуємо за видом
    out[kind].plain = makeSprite(rows, { colors: { T: '#e9dcc0', t: '#bba98a' } });
  }
  return out;
}

const SPR = {
  moroz: makeSprite(MOROZ),
  sleigh: makeSprite(SLEIGH),
  deerA: makeSprite(DEER_BODY.concat(LEGS_A), { flip: true, width: 31 }),
  deerB: makeSprite(DEER_BODY.concat(LEGS_B), { flip: true, width: 31 }),
  birdA: makeSprite(BIRD_A),
  birdB: makeSprite(BIRD_B),
  bell: makeSprite(BELL),
  magnet: makeSprite(MAGNET),
  sack: makeSprite(SACK),
  toys: makeToys(),
  gifts: GIFT_COLORS.map(makeGift),
};

// [звичайна, натиснута] — для екранних кнопок
const BUTTON_IMAGES = {
  up: [false, true].map((p) => makeButton(makeSprite(ARROW), p).toDataURL()),
  drop: [false, true].map((p) => makeButton(makeSprite(GIFT_ICON), p).toDataURL()),
  pause: [false, true].map((p) => makeButton(makeSprite(PAUSE_ICON), p).toDataURL()),
};
