import { describe, expect, test } from "vitest";
import { anglesFor, focusAt, middleOf, stripAt, weightsFor } from "@/lib/fan/spread";

const strips = 10;
const spread = (wanted: number[] = []) => ({ from: 0, to: 88, pull: 5, weights: weightsFor(strips, wanted) });

describe("the fan", () => {
  test("at rest the strips are spread evenly, with the cover first", () => {
    const angles = anglesFor(spread(), null);
    expect(angles).toHaveLength(strips + 1);
    expect(angles[0]).toBeCloseTo(0);
    expect(angles.at(-1)).toBeCloseTo(88);
    const steps = angles.slice(1).map((angle, i) => angle - angles[i]);
    for (const step of steps) expect(step).toBeCloseTo(8.8);
  });

  test("strips never cross, wherever the pointer is", () => {
    for (let angle = 0; angle <= 88; angle += 0.5) {
      const angles = anglesFor(spread(), focusAt(spread(), angle));
      angles.slice(1).forEach((next, i) => expect(next).toBeGreaterThan(angles[i]));
    }
  });

  test("the strip that rises is the one under the pointer", () => {
    for (const wanted of [[], [1, 3, 9, 10]]) {
      for (let angle = 1; angle < 88; angle += 0.7) {
        const focus = focusAt(spread(wanted), angle) ?? 0;
        const angles = anglesFor(spread(wanted), focus);
        const strip = stripAt(focus, strips);
        expect(angle).toBeGreaterThanOrEqual(angles[strip - 1] - 0.05);
        expect(angle).toBeLessThanOrEqual(angles[strip] + 0.05);
      }
    }
  });

  test("a strip that answers a question gets more room than the others", () => {
    const angles = anglesFor(spread([4]), null);
    expect(angles[4] - angles[3]).toBeGreaterThan(5 * (angles[2] - angles[1]));
    expect(stripAt(middleOf(4), strips)).toBe(4);
  });
});
