/**
 * Two circles of the same size. Everything here is counted in radiuses, so it works for circles of any size:
 * a distance of 0 means they lie on each other, 2 means they only touch.
 */

/** Which part of one circle the other one covers, from 0 to 1. */
export function sharedPart(distance: number): number {
  if (distance >= 2) return 0;
  const half = distance / 2;
  return (2 * (Math.acos(half) - half * Math.sqrt(1 - half * half))) / Math.PI;
}

/** The other way round. There is no formula for it, so we halve the range until it is exact enough. */
export function distanceFor(part: number): number {
  let [near, far] = [0, 2];
  for (let i = 0; i < 24; i++) {
    const middle = (near + far) / 2;
    if (sharedPart(middle) > part) near = middle;
    else far = middle;
  }
  return (near + far) / 2;
}

interface Point {
  x: number;
  y: number;
}

/** The outline of what two circles share, as SVG path data. Empty when they do not touch. */
export function lensPath(a: Point, b: Point, radius: number): string {
  const distance = Math.hypot(b.x - a.x, b.y - a.y);
  if (distance >= radius * 2) return "";
  if (distance < 0.01) return `M${a.x - radius} ${a.y}a${radius} ${radius} 0 1 0 ${radius * 2} 0a${radius} ${radius} 0 1 0 ${-radius * 2} 0Z`;
  const high = Math.sqrt(radius * radius - (distance * distance) / 4);
  const [mx, my] = [(a.x + b.x) / 2, (a.y + b.y) / 2];
  const [ux, uy] = [(-(b.y - a.y) / distance) * high, ((b.x - a.x) / distance) * high];
  const arc = `A${radius} ${radius} 0 0 1 `;
  return `M${mx - ux} ${my - uy}${arc}${mx + ux} ${my + uy}${arc}${mx - ux} ${my - uy}Z`;
}
