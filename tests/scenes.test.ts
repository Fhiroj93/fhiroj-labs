import { describe, expect, test } from "vitest";
import { guess, plates } from "@/lib/guess";
import { distanceFor, lensPath, sharedPart } from "@/lib/lens";
import { growWood, months, readRing, ringAt, TURNS } from "@/lib/wood";

describe("Pegboard's guess", () => {
  test.each(plates)("$name knows its own example", ({ id, sample }) => {
    expect(guess(sample)).toBe(id);
    expect(guess(`  ${sample}\n`)).toBe(id);
  });

  test("ordinary words are text, and nothing is nothing", () => {
    for (const text of ["hello", "password", "helloWorld", "I am here", "2024"]) expect(guess(text)).toBe("cases");
    expect(guess("   ")).toBeNull();
  });

  test("broken JSON is not taken for JSON", () => {
    expect(guess('{ "name": ')).toBe("cases");
  });
});

describe("the shared part of two discs", () => {
  test("goes from everything to nothing", () => {
    expect(sharedPart(0)).toBeCloseTo(1);
    expect(sharedPart(2)).toBe(0);
    expect(sharedPart(5)).toBe(0);
  });

  test("the distance for a part gives back that part", () => {
    for (const part of [0.05, 0.25, 0.5, 0.64, 0.95]) expect(sharedPart(distanceFor(part))).toBeCloseTo(part, 4);
  });

  test("the outline is empty when the discs do not touch", () => {
    expect(lensPath({ x: 0, y: 0 }, { x: 21, y: 0 }, 10)).toBe("");
    expect(lensPath({ x: 0, y: 0 }, { x: 10, y: 0 }, 10)).toMatch(/^M5 -8\.66.*A10 10 0 0 1 5 8\.66/);
  });
});

describe("the slice of wood", () => {
  const edges = growWood(months);

  test("every ring lies around the one before it", () => {
    for (let ring = 1; ring < edges.length; ring++) for (let turn = 0; turn < TURNS; turn += 7) expect(edges[ring][turn]).toBeGreaterThan(edges[ring - 1][turn]);
  });

  test("the ring under the pointer is found in every direction", () => {
    for (const angle of [-3, 0, 0.8, 2.4, 9]) {
      const turn = ((Math.round((angle / (Math.PI * 2)) * TURNS) % TURNS) + TURNS) % TURNS;
      expect(ringAt(edges, angle, (edges[20][turn] + edges[21][turn]) / 2)).toBe(20);
      expect(ringAt(edges, angle, 1.2)).toBeLessThan(0);
    }
  });

  test("one commit is not called commits", () => {
    expect(readRing(0, [1])).toMatch(/^1 commit\./);
    expect(readRing(0, [40])).toMatch(/^40 commits\. A wide ring/);
  });
});
