/**
 * Where the strips of the fan lie. No browser in here, so all of it can be tested.
 *
 * Strip 0 is the cover. It lies on top, at the angle `from`. Every further strip is turned a little more and lies
 * under the one before it, so what you see of a strip is the wedge between its own edge and the edge before it.
 * Angles are degrees: at 0 a strip points to the left, at 90 straight up.
 */

/** How narrow the attention is, in strips. A small number means that only one strip opens up. */
const REACH = 0.55;

/** Collects the pull of the pointer from the left up to a place `x` strips away from it. Runs from 0 to 1. */
const gathered = (x: number) => (1 + Math.tanh(x / REACH)) / 2;

export interface Spread {
  from: number;
  to: number;
  /** How much room each strip gets before anybody touches the fan. One number per strip, without the cover. */
  weights: readonly number[];
  /** How much extra room there is around the pointer, in ordinary strips. */
  pull: number;
}

/** Room used by everything up to the place `u`, when the attention is at `focus`. Whole numbers are edges of strips. */
function room({ weights, pull }: Spread, u: number, focus: number | null): number {
  let sum = 0;
  weights.forEach((weight, i) => (sum += weight * Math.max(0, Math.min(1, u - i))));
  return focus === null ? sum : sum + pull * (gathered(u - focus) - gathered(-focus));
}

/** The angle of the cover and of every strip after it. */
export function anglesFor(spread: Spread, focus: number | null = null): number[] {
  const { from, to, weights } = spread;
  const all = room(spread, weights.length, focus);
  return [from, ...weights.map((_, i) => from + ((to - from) * room(spread, i + 1, focus)) / all)];
}

/**
 * Turns the angle of the pointer into the place that gets the attention. The fan opens around that place in a way
 * that keeps it under the pointer, so the strip that rises is always the one you point at.
 */
export function focusAt(spread: Spread, angle: number): number | null {
  const { from, to, weights } = spread;
  const wanted = (angle - from) / (to - from);
  if (wanted < 0 || wanted > 1) return null;
  let low = 0;
  let high = weights.length;
  for (let step = 0; step < 24; step++) {
    const middle = (low + high) / 2;
    if (room(spread, middle, middle) / room(spread, weights.length, middle) < wanted) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

/** The strip at a place: 1 for the first one under the cover. */
export const stripAt = (focus: number, count: number) => Math.max(1, Math.min(count, Math.ceil(focus)));

/** The place that shows one strip as well as possible. Used for the keyboard. */
export const middleOf = (strip: number) => strip - 0.5;

/** When somebody asked for a few strips, these get a lot of room and the others fold up. */
export const weightsFor = (count: number, wanted: readonly number[]) => Array.from({ length: count }, (_, i) => (!wanted.length ? 1 : wanted.includes(i + 1) ? 3.2 : 0.32));
