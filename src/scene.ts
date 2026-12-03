// The front page itself: a newspaper layout for Thursday 3 December 2026.
// All news facts are baked into the drawing calls below, so the program is
// deterministic and needs no network. Colours: warm newsprint paper, ink,
// headline red, gold rules and a navy ticker.

import { Canvas, type RGB } from './canvas.ts';

export const PAGE_W = 1024;
export const PAGE_H = 1024;

const PAPER: RGB = [246, 241, 229];
const INK: RGB = [26, 26, 26];
const RED: RGB = [163, 22, 33];
const GOLD: RGB = [212, 175, 55];
const NAVY: RGB = [31, 42, 68];
const CREAM: RGB = [250, 247, 238];
const GREY: RGB = [88, 84, 76];
const WHITE: RGB = [255, 255, 255];

const SKY_TOP: RGB = [35, 44, 71];
const SKY_LOW: RGB = [232, 162, 92];
const SILHOUETTE: RGB = [26, 28, 42];
const WINDOW_GOLD: RGB = [238, 184, 96];
const TRAIN_GREEN: RGB = [28, 88, 58];
const TRAIN_DARK: RGB = [18, 62, 40];
const LAMP_WARM: RGB = [245, 200, 110];

// ---- small story icons, each drawn in a 56x56 cell -----------------------

function iconParliament(c: Canvas, x: number, y: number): void {
  c.rect(x, y, 56, 56, [233, 227, 206]);
  c.circle(x + 28, y + 26, 15, NAVY);
  c.rect(x + 13, y + 26, 30, 16, NAVY);
  c.rect(x + 8, y + 42, 40, 6, NAVY);
  c.rect(x + 8, y + 48, 40, 3, GOLD);
  c.vline(x + 28, y + 6, 6, GOLD);
  c.circle(x + 28, y + 6, 2, GOLD);
  c.vline(x + 20, y + 30, 10, GOLD);
  c.vline(x + 28, y + 30, 10, GOLD);
  c.vline(x + 36, y + 30, 10, GOLD);
}

function iconSpeech(c: Canvas, x: number, y: number): void {
  c.rect(x, y, 56, 56, [233, 227, 206]);
  c.rect(x + 9, y + 11, 38, 24, NAVY);
  c.polygon(
    [
      [x + 19, y + 35],
      [x + 25, y + 46],
      [x + 30, y + 35],
    ],
    NAVY,
  );
  c.circle(x + 19, y + 23, 3, GOLD);
  c.circle(x + 28, y + 23, 3, GOLD);
  c.circle(x + 37, y + 23, 3, GOLD);
}

function iconThermometer(c: Canvas, x: number, y: number): void {
  c.rect(x, y, 56, 56, [233, 227, 206]);
  c.rect(x + 23, y + 8, 10, 34, WHITE);
  c.rect(x + 23, y + 8, 10, 34, NAVY);
  c.rect(x + 25, y + 10, 6, 32, WHITE);
  c.rect(x + 25, y + 20, 6, 22, RED);
  c.circle(x + 28, y + 42, 9, RED);
  c.circle(x + 28, y + 42, 5, [214, 60, 60]);
  c.hline(x + 36, y + 16, 7, NAVY);
  c.hline(x + 36, y + 26, 7, NAVY);
  c.hline(x + 36, y + 36, 7, NAVY);
}

function iconCapitol(c: Canvas, x: number, y: number): void {
  c.rect(x, y, 56, 56, [233, 227, 206]);
  c.circle(x + 28, y + 22, 13, NAVY);
  c.rect(x + 15, y + 22, 26, 8, NAVY);
  c.rect(x + 10, y + 30, 36, 4, NAVY);
  c.vline(x + 14, y + 34, 10, NAVY);
  c.vline(x + 22, y + 34, 10, NAVY);
  c.vline(x + 30, y + 34, 10, NAVY);
  c.vline(x + 38, y + 34, 10, NAVY);
  c.rect(x + 8, y + 44, 40, 5, NAVY);
  c.vline(x + 28, y + 4, 6, GOLD);
  c.circle(x + 28, y + 4, 2, GOLD);
}

// ---- one of the four small story boxes ------------------------------------

interface Story {
  tag: string;
  title: [string, string];
  body: [string, string];
  icon: (c: Canvas, x: number, y: number) => void;
}

const STORIES: Story[] = [
  {
    tag: 'INDIA',
    title: ['DELIMITATION BILL', 'PASSES'],
    body: ['LOK SABHA VOTES 363 FOR 850 SEATS -', '33% RESERVED FOR WOMEN'],
    icon: iconParliament,
  },
  {
    tag: 'CULTURE',
    title: ['OXFORD PICKS', "'SLOPAGANDA'"],
    body: ['WORD OF THE YEAR 2026, AS AI', 'PROPAGANDA FLOODS THE WEB'],
    icon: iconSpeech,
  },
  {
    tag: 'CLIMATE',
    title: ['NOVEMBER PASSES', '2\u00b0C'],
    body: ['FIRST MONTH EVER MORE THAN 2\u00b0C', 'ABOVE PRE-INDUSTRIAL LEVELS'],
    icon: iconThermometer,
  },
  {
    tag: 'WASHINGTON',
    title: ['TRUMP SEEKS', '$1.5 TRILLION'],
    body: ['PRESIDENT ASKS CONGRESS FOR', 'RECORD MILITARY BUDGET'],
    icon: iconCapitol,
  },
];

function drawStoryBox(c: Canvas, bx: number, by: number, s: Story): void {
  c.rect(bx, by, 480, 108, CREAM);
  c.rect(bx, by, 480, 5, RED);
  // thin frame
  c.hline(bx, by + 107, 480, [150, 142, 122]);
  c.vline(bx, by, 108, [150, 142, 122]);
  c.vline(bx + 479, by, 108, [150, 142, 122]);
  s.icon(c, bx + 14, by + 12);
  // red tag, top right
  const tagW = s.tag.length * 6 + 12;
  c.rect(bx + 480 - 14 - tagW, by + 10, tagW, 16, RED);
  c.text(s.tag, bx + 480 - 14 - tagW + 6, by + 14, 1, WHITE);
  // title, two lines, scale 3
  c.text(s.title[0], bx + 82, by + 12, 3, INK);
  c.text(s.title[1], bx + 82, by + 37, 3, INK);
  // body, two lines, scale 2, full width under the icon row
  c.text(s.body[0], bx + 14, by + 74, 2, GREY);
  c.text(s.body[1], bx + 14, by + 92, 2, GREY);
}

// ---- the hero picture: Beijing at dusk, the train home --------------------

function drawHero(c: Canvas): void {
  const x0 = 24;
  const y0 = 132;
  const w = 976;
  const y1 = 512;
  c.vgradient(x0, y0, y1, w, SKY_TOP, SKY_LOW);

  // low sun, upper left
  c.circle(175, 208, 50, [238, 196, 128]);
  c.circle(175, 208, 34, [246, 216, 140]);

  // Great-Hall-style long building, left
  c.rect(44, 330, 276, 110, SILHOUETTE);
  c.polygon(
    [
      [160, 330],
      [212, 330],
      [186, 306],
    ],
    SILHOUETTE,
  );
  for (let i = 0; i < 11; i++) {
    c.rect(62 + i * 23, 352, 7, 30, WINDOW_GOLD);
    c.rect(62 + i * 23, 396, 7, 26, WINDOW_GOLD);
  }
  c.rect(44, 330, 276, 4, [44, 46, 64]);

  // two modern towers, centre
  c.rect(360, 268, 92, 172, [30, 34, 52]);
  c.rect(470, 232, 100, 208, [24, 28, 46]);
  c.vline(520, 208, 24, [24, 28, 46]);
  c.circle(520, 206, 3, [220, 60, 60]);
  for (let r = 0; r < 8; r++) {
    for (let col = 0; col < 4; col++) {
      if ((r * 4 + col * 3 + 1) % 5 === 0) {
        c.rect(372 + col * 21, 282 + r * 19, 9, 11, WINDOW_GOLD);
      }
    }
  }
  for (let r = 0; r < 9; r++) {
    for (let col = 0; col < 4; col++) {
      if ((r * 3 + col * 5 + 2) % 4 === 0) {
        c.rect(482 + col * 22, 248 + r * 20, 9, 11, WINDOW_GOLD);
      }
    }
  }

  // red-walled gate tower with two gold roofs, right
  c.rect(720, 360, 160, 80, [148, 38, 36]);
  c.polygon(
    [
      [700, 360],
      [900, 360],
      [880, 336],
      [720, 336],
    ],
    GOLD,
  );
  c.rect(760, 296, 80, 40, [130, 32, 32]);
  c.polygon(
    [
      [740, 296],
      [860, 296],
      [840, 272],
      [760, 272],
    ],
    GOLD,
  );
  c.circle(800, 264, 5, GOLD);
  c.rect(786, 400, 28, 40, SILHOUETTE);
  c.rect(730, 372, 18, 22, WINDOW_GOLD);
  c.rect(852, 372, 18, 22, WINDOW_GOLD);

  // two small flags on the right
  c.vline(918, 356, 84, INK);
  c.vline(966, 356, 84, INK);
  // China: red field, one big gold star and four small ones
  c.rect(921, 356, 36, 24, [222, 41, 36]);
  c.rect(926, 360, 7, 7, GOLD);
  c.rect(936, 359, 2, 2, GOLD);
  c.rect(940, 363, 2, 2, GOLD);
  c.rect(936, 368, 2, 2, GOLD);
  c.rect(941, 368, 2, 2, GOLD);
  // North Korea: blue-white-red-white-blue bands, white disc
  c.rect(969, 356, 31, 5, [36, 70, 160]);
  c.rect(969, 361, 31, 3, WHITE);
  c.rect(969, 364, 31, 8, [222, 41, 36]);
  c.rect(969, 372, 31, 3, WHITE);
  c.rect(969, 375, 31, 5, [36, 70, 160]);
  c.circle(984, 368, 4, WHITE);
  c.rect(983, 366, 2, 4, [222, 41, 36]);

  // bridge deck with a gold top edge
  c.rect(24, 438, 976, 3, GOLD);
  c.rect(24, 441, 976, 25, [20, 22, 32]);
  c.rect(200, 466, 14, 20, [20, 22, 32]);
  c.rect(520, 466, 14, 20, [20, 22, 32]);
  c.rect(840, 466, 14, 20, [20, 22, 32]);

  // the armoured train, four cars, heading right
  const carXs = [90, 246, 402, 558];
  for (let i = 0; i < carXs.length; i++) {
    const cx = carXs[i]!;
    c.rect(cx, 396, 150, 42, TRAIN_GREEN);
    c.rect(cx, 396, 150, 6, TRAIN_DARK);
    c.rect(cx, 424, 150, 6, GOLD);
    for (let win = 0; win < 4; win++) {
      c.rect(cx + 12 + win * 35, 406, 20, 14, LAMP_WARM);
    }
  }
  // headlamp and a short, thin beam (it must stay a streak of light, not a
  // solid block across the gate tower's red wall)
  c.polygon(
    [
      [714, 424],
      [806, 419],
      [806, 433],
      [714, 430],
    ],
    [240, 200, 120],
  );
  c.circle(712, 428, 6, [255, 240, 180]);

  // dark foreground with street lamps
  c.rect(24, 466, 976, 46, [18, 20, 30]);
  for (const lx of [120, 420, 700, 920]) {
    c.vline(lx, 478, 28, [60, 58, 52]);
    c.circle(lx, 476, 7, [120, 90, 40]);
    c.circle(lx, 476, 4, LAMP_WARM);
  }
}

// ---- the whole page --------------------------------------------------------

export function drawFrontPage(): Canvas {
  const c = new Canvas(PAGE_W, PAGE_H);
  c.fill(PAPER);

  // masthead: red bar, white nameplate, gold rule
  c.rect(0, 0, 1024, 92, RED);
  c.textCentred('THE WORLD TODAY', 512, 18, 8, WHITE);
  c.rect(0, 92, 1024, 3, GOLD);

  // date line and a black rule
  c.text('THURSDAY, 3 DECEMBER 2026', 24, 100, 3, INK);
  c.textRight('WORLD EDITION', 1000, 100, 3, INK);
  c.rect(24, 128, 976, 2, INK);

  drawHero(c);

  // headline and standfirst
  c.text('KIM HEADS HOME', 24, 524, 7, INK);
  c.text('NORTH KOREAN LEADER ENDS FIRST STATE VISIT TO CHINA -', 24, 584, 2, INK);
  c.text('TRAIN ROLLS OUT OF BEIJING AFTER THREE DAYS OF TALKS WITH XI', 24, 606, 2, INK);
  c.rect(24, 660, 976, 2, INK);

  // four stories, two by two
  drawStoryBox(c, 24, 684, STORIES[0]!);
  drawStoryBox(c, 520, 684, STORIES[1]!);
  drawStoryBox(c, 24, 800, STORIES[2]!);
  drawStoryBox(c, 520, 800, STORIES[3]!);

  // ticker
  c.rect(0, 920, 1024, 36, NAVY);
  c.textCentred(
    'LA BRACES FOR FLASH FLOODS \u2022 INDIA-NZ TEST DRAWN \u2022 BRENT ABOVE $96',
    512,
    931,
    2,
    WHITE,
  );

  // footer
  c.rect(24, 968, 976, 2, INK);
  c.text('SOURCES: REUTERS, BBC, AP, AFP', 24, 980, 2, INK);
  c.textRight('THE WORLD TODAY', 1000, 980, 2, INK);

  return c;
}
