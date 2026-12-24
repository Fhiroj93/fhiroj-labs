import { describe, expect, test } from "vitest";
import { luminance } from "@/components/paint";
import { people } from "@/data/finder";
import { weighed } from "@/data/tokens";
import { codeAddress, lessonAddress, liveAddress, tools } from "@/data/tools";

function contrast(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

describe("the ten tools", () => {
  test("there are ten, and each has its own address on the page", () => {
    expect(tools).toHaveLength(10);
    expect(new Set(tools.map(({ slug }) => slug)).size).toBe(10);
  });

  test.each(tools)("$name can be read and fits its place", (tool) => {
    // The headline is as large as the space beside the fan allows for 16 characters.
    for (const row of tool.says) expect(row.length).toBeLessThanOrEqual(16);
    for (const palette of [tool.light, tool.dark]) {
      expect(contrast(palette.field, palette.ink)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(palette.second, palette.onSecond)).toBeGreaterThanOrEqual(4.5);
    }
    expect(liveAddress(tool)).toBe(`https://${tool.repo}.vercel.app`);
    expect(lessonAddress(tool)).toContain(codeAddress(tool));
  });

  test("a lesson that is a file and one that is a folder get the right kind of link", () => {
    expect(lessonAddress({ repo: "overlap-jobmatch", where: "src/lib/overlap/geometry.ts" })).toBe("https://github.com/Fhiroj93/overlap-jobmatch/blob/main/src/lib/overlap/geometry.ts");
    expect(lessonAddress({ repo: "redpen-resume", where: "src/lib/documents" })).toBe("https://github.com/Fhiroj93/redpen-resume/tree/main/src/lib/documents");
  });
});

describe("the finder", () => {
  test("a student who wants a first job starts with the résumé", () => {
    const [student] = people;
    expect(student.goals[0].goal).toBe("get my first job");
    expect(student.goals[0].steps.map(({ tool }) => tool)).toEqual(["redpen", "overlap", "eyeline", "understudy"]);
  });

  test("every goal fits beside the fan and every answer is short", () => {
    for (const { goals } of people) {
      expect(goals.length).toBeLessThanOrEqual(4);
      for (const { goal, steps } of goals) {
        expect(goal.length).toBeLessThanOrEqual(26);
        expect(steps.length).toBeGreaterThan(0);
        expect(steps.length).toBeLessThanOrEqual(4);
      }
    }
  });

  test("every tool is an answer to something", () => {
    const answers = new Set(people.flatMap(({ goals }) => goals.flatMap(({ steps }) => steps.map(({ tool }) => tool))));
    expect(answers.size).toBe(tools.length);
  });
});

test("the tokens of a word are that word again", () => {
  for (const { word, tokens } of weighed) expect(tokens.join("")).toBe(word);
});
