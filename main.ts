// Entry point: draw the front page for Thursday 3 December 2026 and write it
// to /output/entry.png (or $MAKEFUN_OUTPUT_DIR when set). Pure standard
// library, no network, no clock, no randomness: every run writes the same
// bytes. It only creates the output directory; it never deletes anything.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { encodePng } from './src/png.ts';
import { drawFrontPage } from './src/scene.ts';

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });

const page = drawFrontPage();
const png = encodePng(page.width, page.height, page.pixels);
writeFileSync(join(outDir, 'entry.png'), png);
