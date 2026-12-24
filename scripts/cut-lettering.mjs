// Turns words into outlines, so the page shows ten typefaces without loading ten fonts.
//
//   pnpm lettering
//
// For a new tool, add one line to `names`: its folder name, the Google Fonts family (with the axes it needs)
// and the word. The script asks Google Fonts for just those letters, so nothing has to be installed.
// It writes src/data/wordmarks.ts and src/data/lettering.ts. Do not edit those two by hand.
import { writeFileSync } from "node:fs";
import path from "node:path";
import opentype from "opentype.js";

const names = {
  "redpen-resume": ["Schibsted Grotesk:wght@900", "Redpen"],
  "pegboard-devtools": ["Big Shoulders:opsz,wght@72,900", "Pegboard"],
  "overlap-jobmatch": ["Gabarito:wght@900", "Overlap"],
  "heartwood-repo": ["National Park:wght@800", "Heartwood"],
  "switchboard-apilab": ["Michroma", "Switchboard"],
  "tare-promptlab": ["Caprasimo", "Tare"],
  "plumbline-webcheck": ["Archivo:wdth,wght@118,800", "Plumbline"],
  "onesheet-portfolio": ["Rozha One", "Onesheet"],
  "eyeline-profile": ["Anek Latin:wdth,wght@125,800", "Eyeline"],
  "understudy-interview": ["Gloock", "Understudy"],
};

/** How far letters of one plate reach into each other, in thousandths of their size. */
const WELD = 16;

/** Words and signs that appear inside the scenes. A third entry welds the letters into one piece. */
const pieces = {
  // The next three are for the social image, which is drawn without any font.
  headline: ["Mona Sans:wdth,wght@125,900", "Ten free tools.\nOpen source.\nPick a colour."],
  cover: ["Mona Sans:wdth,wght@125,900", "Fhiroj Labs"],
  address: ["Mona Sans:wdth,wght@100,700", "fhiroj-labs.vercel.app"],
  built: ["Nanum Pen Script", "Built"],
  delete: ["Nanum Pen Script", "says nothing"],
  howMany: ["Nanum Pen Script", "how many?"],
  question: ["Gloock", "Tell me\nabout\nyourself."],
  braces: ["Big Shoulders:opsz,wght@72,900", "{}", WELD],
  jwt: ["Big Shoulders:opsz,wght@72,900", "JWT", WELD],
  percent: ["Big Shoulders:opsz,wght@72,900", "%20", WELD],
  hash: ["Big Shoulders:opsz,wght@72,900", "#"],
  sixtyFour: ["Big Shoulders:opsz,wght@72,900", "64", WELD],
  cases: ["Big Shoulders:opsz,wght@72,900", "Aa", WELD],
  sql: ["Big Shoulders:opsz,wght@72,900", "SQL", WELD],
  ...Object.fromEntries([..."01249"].map((digit) => [`flap${digit}`, ["Michroma", digit]])),
};

/** Every outline is scaled to this height, so whole numbers are finer than a pixel at any size on the page. */
const HEIGHT = 1000;

async function get(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, { headers: { "user-agent": "curl/8" }, signal: AbortSignal.timeout(15_000) });
      if (response.ok) return response;
      throw new Error(`${response.status} for ${url}`);
    } catch (error) {
      if (attempt === 5) throw error;
    }
  }
}

/** To a program without a known browser name, Google Fonts sends plain TrueType files that opentype.js can read. */
async function loadFont(family, text) {
  const css = await (await get(`https://fonts.googleapis.com/css2?family=${family.replaceAll(" ", "+")}&text=${encodeURIComponent(text)}`)).text();
  const address = css.match(/url\((https:[^)]+)\)/)?.[1];
  if (!address) throw new Error(`No font file for ${family}`);
  return opentype.parse(await (await get(address)).arrayBuffer());
}

const pointsOf = (c) => [[c.x1, c.y1], [c.x2, c.y2], [c.x, c.y]].filter(([x]) => x !== undefined);

/** Points along the outline, close enough together for measuring. */
function trace(commands) {
  const points = [];
  let [px, py] = [0, 0];
  for (const c of commands) {
    if (c.type === "Z") continue;
    for (let i = 1; i <= 12; i++) {
      const [t, u] = [i / 12, 1 - i / 12];
      if (c.type === "Q") points.push([u * u * px + 2 * t * u * c.x1 + t * t * c.x, u * u * py + 2 * t * u * c.y1 + t * t * c.y]);
      else if (c.type === "C") points.push([u ** 3 * px + 3 * t * u * u * c.x1 + 3 * t * t * u * c.x2 + t ** 3 * c.x, u ** 3 * py + 3 * t * u * u * c.y1 + 3 * t * t * u * c.y2 + t ** 3 * c.y]);
    }
    points.push([c.x, c.y]);
    [px, py] = [c.x, c.y];
  }
  return points;
}

/** Compact path data with relative whole numbers. */
function toPathData(commands) {
  let out = "";
  let at = [0, 0];
  let start = [0, 0];
  for (const c of commands) {
    if (c.type === "Z") {
      out += "z";
      at = start;
      continue;
    }
    const points = pointsOf(c).map((point) => point.map(Math.round));
    const steps = points.flatMap(([x, y]) => [x - at[0], y - at[1]]);
    out += (out ? c.type.toLowerCase() : c.type) + steps.map((n, i) => (i && n >= 0 ? ` ${n}` : `${n}`)).join("");
    at = points.at(-1);
    if (c.type === "M") start = at;
  }
  return out;
}

/**
 * The points of the word that come closest to the strip lying on top of it. That strip crosses the word at a
 * slant, so only the lower right corner of the outline matters. The page uses these points to make every name
 * as large as its place in the fan allows.
 */
function lowerRight(points) {
  const corners = [];
  for (let slope = 0.03; slope < 0.6; slope += 0.01) {
    const best = points.reduce((a, b) => (b[1] + b[0] * slope > a[1] + a[0] * slope ? b : a)).map(Math.round);
    if (!corners.some(([x, y]) => Math.hypot(x - best[0], y - best[1]) < 60)) corners.push(best);
  }
  return corners;
}

/** Sets every letter right against the one before it, so a word can be cut from one plate. */
function weld(font, text, overlap) {
  const size = 1000 / font.unitsPerEm;
  let at = 0;
  return font.stringToGlyphs(text).flatMap((glyph) => {
    const { x1, x2 } = glyph.getBoundingBox();
    const { commands } = glyph.getPath(at - x1 * size, 0, 1000);
    at += (x2 - x1) * size - overlap;
    return commands;
  });
}

async function cut([family, text, overlap]) {
  const font = await loadFont(family, text.replaceAll("\n", ""));
  const raw = overlap ? weld(font, text, overlap) : text.split("\n").flatMap((line, i) => font.getPath(line, 0, i * 960, 1000, { kerning: true }).commands);
  // Some fonts leave their contours open.
  const closed = raw.filter(({ type }) => type !== "Z").flatMap((c, i, all) => (i === all.length - 1 || all[i + 1].type === "M" ? [c, { type: "Z" }] : [c]));
  const traced = trace(closed);
  const [left, top] = [0, 1].map((axis) => Math.min(...traced.map((point) => point[axis])));
  const [right, bottom] = [0, 1].map((axis) => Math.max(...traced.map((point) => point[axis])));
  const size = HEIGHT / (bottom - top);
  const place = (x, y) => [(x - left) * size, (y - top) * size];
  const commands = closed.map((c) => {
    const next = { type: c.type };
    for (const [x, y] of [["x1", "y1"], ["x2", "y2"], ["x", "y"]]) if (c[x] !== undefined) [next[x], next[y]] = place(c[x], c[y]);
    return next;
  });
  return {
    width: Math.round((right - left) * size),
    /** Where the letters stand. Tails such as the one of a "p" reach below it. */
    base: Math.round(-top * size),
    corners: lowerRight(traced.map(([x, y]) => place(x, y))),
    path: toPathData(commands),
  };
}

const cutAll = async (list) => Object.fromEntries(await Promise.all(Object.entries(list).map(async ([key, entry]) => [key, { text: entry[1], ...(await cut(entry)) }])));
const write = (file, text) => writeFileSync(path.join(import.meta.dirname, "..", "src", "data", file), text);
const note = "// Made by scripts/cut-lettering.mjs. Run `pnpm lettering` instead of editing this file.\n";

const wordmarks = await cutAll(names);
write(
  "wordmarks.ts",
  `${note}
export interface Wordmark {
  text: string;
  /** All words are ${HEIGHT} units high. */
  width: number;
  /** The line the letters stand on, from the top. */
  base: number;
  /** The points of the word nearest to the strip that lies on top of it. */
  corners: [number, number][];
  path: string;
}

export const wordmarks = ${JSON.stringify(wordmarks, null, 1).replace(/\[\s+([\d,\s[\]-]+?)\s+\](?=[,\n])/g, (block) => block.replace(/\s+/g, " "))} satisfies Record<string, Wordmark>;
`,
);

const lettering = await cutAll(pieces);
write(
  "lettering.ts",
  `${note}
export interface Piece {
  text: string;
  width: number;
  base: number;
  path: string;
}

export const lettering = ${JSON.stringify(lettering, (key, value) => (key === "corners" ? undefined : value), 1)} satisfies Record<string, Piece>;
`,
);
console.log(`${Object.keys(wordmarks).length} names and ${Object.keys(lettering).length} pieces written.`);
