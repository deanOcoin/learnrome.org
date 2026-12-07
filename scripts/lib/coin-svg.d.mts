// types for coin-svg.mjs, so the test suite can import it under strict checking

import type { Coin } from '../../src/rulers/types';

/** Path2D as far as the coin drawer uses it, kept as svg path data */
export class Path {
  constructor(from?: Path);
  readonly d: string;
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  bezierCurveTo(a: number, b: number, c: number, d: number, x: number, y: number): void;
  quadraticCurveTo(a: number, b: number, x: number, y: number): void;
  closePath(): void;
  arc(x: number, y: number, r: number, a0: number, a1: number, ccw?: boolean): void;
  ellipse(x: number, y: number, rx: number, ry: number, rot: number, a0: number, a1: number, ccw?: boolean): void;
  addPath(p: Path): void;
}

/** a drawing the way drawCoinPortrait (src/stage/kit/figures/coin.ts) is one */
export type CoinDrawer = (ctx: CanvasRenderingContext2D, px: number, coin: Coin, o?: { readonly grey?: boolean }) => void;

/** the svg of a coin px pixels square, drawn by draw against a canvas that writes svg */
export function coinSvg(draw: CoinDrawer, coin: Coin, px: number, grey: boolean): string;
