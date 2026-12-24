import type { Wordmark } from "@/data/wordmarks";

/**
 * What is printed where on a strip. Everything is a part of the length between the rivet and the tip, because the
 * whole fan grows and shrinks with the window.
 */
export interface FanShape {
  from: number;
  to: number;
  /** Width of a strip. */
  width: number;
  /** Free space before the name, and between the name and the long edge. */
  tip: number;
  edge: number;
  /** Space between the name and the strip that lies on top. */
  clear: number;
}

export const wideFan: FanShape = { from: 0, to: 88, width: 0.235, tip: 0.032, edge: 0.024, clear: 0.012 };
export const tallFan: FanShape = { from: 50, to: 90, width: 0.205, tip: 0.028, edge: 0.013, clear: 0.005 };

/** The fields of colour, measured from the tip: the large one, the small one and the last bit. */
export const fields = { large: 0.62, small: 0.83, last: 0.925 };

/**
 * The largest height for a name so that all of it can be seen while the fan is at rest. The strip on top crosses
 * the name at a slant: at a distance r from the rivet, r * tan(step) of the strip below it is visible.
 */
export function nameHeight({ corners, width }: Pick<Wordmark, "corners" | "width">, shape: FanShape, strips: number): number {
  const slope = Math.tan((((shape.to - shape.from) / strips) * Math.PI) / 180);
  const free = (1 - shape.tip) * slope - shape.edge - shape.clear;
  const byStrip = Math.min(...corners.map(([x, y]) => free / ((y + x * slope) / 1000)));
  const byField = (fields.large - shape.tip - 0.02) / (width / 1000);
  return Math.min(byStrip, byField);
}
