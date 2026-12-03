// A plain RGB frame buffer with the small drawing kit the front page needs:
// filled rectangles, lines, circles, convex polygons, gradients and text.
// Coordinates are clipped to the canvas; nothing here reads time, randomness
// or the network, so the same calls always paint the same pixels.

import { FONT_H, FONT_W, glyphFor, textWidth } from './font.ts';

export type RGB = readonly [number, number, number];

export class Canvas {
  readonly width: number;
  readonly height: number;
  readonly pixels: Uint8Array;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.pixels = new Uint8Array(width * height * 3);
  }

  /** Fill the whole canvas with one colour. */
  fill(rgb: RGB): void {
    for (let i = 0; i < this.width * this.height; i++) {
      this.pixels[i * 3] = rgb[0];
      this.pixels[i * 3 + 1] = rgb[1];
      this.pixels[i * 3 + 2] = rgb[2];
    }
  }

  set(x: number, y: number, rgb: RGB): void {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    const i = (y * this.width + x) * 3;
    this.pixels[i] = rgb[0];
    this.pixels[i + 1] = rgb[1];
    this.pixels[i + 2] = rgb[2];
  }

  get(x: number, y: number): RGB {
    const i = (y * this.width + x) * 3;
    return [this.pixels[i]!, this.pixels[i + 1]!, this.pixels[i + 2]!];
  }

  /** Filled axis-aligned rectangle, clipped. */
  rect(x: number, y: number, w: number, h: number, rgb: RGB): void {
    const x0 = Math.max(0, x);
    const y0 = Math.max(0, y);
    const x1 = Math.min(this.width, x + w);
    const y1 = Math.min(this.height, y + h);
    for (let yy = y0; yy < y1; yy++) {
      let i = (yy * this.width + x0) * 3;
      for (let xx = x0; xx < x1; xx++) {
        this.pixels[i] = rgb[0];
        this.pixels[i + 1] = rgb[1];
        this.pixels[i + 2] = rgb[2];
        i += 3;
      }
    }
  }

  /** Horizontal line, `w` pixels long. */
  hline(x: number, y: number, w: number, rgb: RGB): void {
    this.rect(x, y, w, 1, rgb);
  }

  /** Vertical line, `h` pixels tall. */
  vline(x: number, y: number, h: number, rgb: RGB): void {
    this.rect(x, y, 1, h, rgb);
  }

  /** Bresenham line between two points. */
  line(x0: number, y0: number, x1: number, y1: number, rgb: RGB): void {
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    let x = x0;
    let y = y0;
    for (;;) {
      this.set(x, y, rgb);
      if (x === x1 && y === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y += sy;
      }
    }
  }

  /** Filled disc. */
  circle(cx: number, cy: number, r: number, rgb: RGB): void {
    for (let y = cy - r; y <= cy + r; y++) {
      const dy = y - cy;
      const half = Math.floor(Math.sqrt(r * r - dy * dy));
      this.hline(cx - half, y, half * 2 + 1, rgb);
    }
  }

  /** Filled convex polygon given as [x, y] vertices in order. */
  polygon(points: ReadonlyArray<readonly [number, number]>, rgb: RGB): void {
    let minY = Infinity;
    let maxY = -Infinity;
    for (const [, y] of points) {
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    for (let y = Math.ceil(minY); y <= Math.floor(maxY); y++) {
      const xs: number[] = [];
      for (let i = 0; i < points.length; i++) {
        const [x0, y0] = points[i]!;
        const [x1, y1] = points[(i + 1) % points.length]!;
        if (y0 === y1) continue;
        if ((y >= Math.min(y0, y1) && y < Math.max(y0, y1)) || y === maxY) {
          xs.push(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        this.hline(Math.ceil(xs[k]!), y, Math.floor(xs[k + 1]!) - Math.ceil(xs[k]!) + 1, rgb);
      }
    }
  }

  /** Vertical linear blend between two colours across rows y0..y1. */
  vgradient(x: number, y0: number, y1: number, w: number, top: RGB, bottom: RGB): void {
    for (let y = y0; y <= y1; y++) {
      const t = (y - y0) / Math.max(1, y1 - y0);
      const c: RGB = [
        Math.round(top[0] + (bottom[0] - top[0]) * t),
        Math.round(top[1] + (bottom[1] - top[1]) * t),
        Math.round(top[2] + (bottom[2] - top[2]) * t),
      ];
      this.hline(x, y, w, c);
    }
  }

  /** Draw one glyph of the 5x7 font at integer scale `s`. */
  drawChar(ch: string, x: number, y: number, s: number, rgb: RGB): void {
    const glyph = glyphFor(ch);
    for (let row = 0; row < FONT_H; row++) {
      const bits = glyph[row]!;
      for (let col = 0; col < FONT_W; col++) {
        if (bits[col] === '#') this.rect(x + col * s, y + row * s, s, s, rgb);
      }
    }
  }

  /** Draw a line of text, left edge at x, top at y. */
  text(str: string, x: number, y: number, s: number, rgb: RGB): void {
    const upper = str.toUpperCase();
    for (let i = 0; i < upper.length; i++) {
      this.drawChar(upper[i]!, x + i * (FONT_W + 1) * s, y, s, rgb);
    }
  }

  /** Draw a line of text centred on cx. */
  textCentred(str: string, cx: number, y: number, s: number, rgb: RGB): void {
    const w = textWidth(str.toUpperCase(), s);
    this.text(str, Math.round(cx - w / 2), y, s, rgb);
  }

  /** Draw a line of text right-aligned so its last pixel is at xRight. */
  textRight(str: string, xRight: number, y: number, s: number, rgb: RGB): void {
    const w = textWidth(str.toUpperCase(), s);
    this.text(str, xRight - w, y, s, rgb);
  }
}
