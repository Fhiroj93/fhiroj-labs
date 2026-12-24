import { Spring } from "@/lib/motion/spring";
import { onFrame, prefersCalm } from "@/lib/motion/ticker";
import type { StartAct } from "./stage-act";

/** Weight and width of a letter are drawn in this many steps, so only a few letters change in one frame. */
const STEPS = 10;
/** Seconds that the eye rests on one word. */
const REST = 0.34;
/** What was looked at stays this heavy. */
const KEPT = 0.62;

interface Letter {
  cell: HTMLElement;
  x: number;
  y: number;
  heat: number;
  step: number;
}

const settings = (part: number) => `"wght" ${Math.round(230 + 640 * part)}, "wdth" ${Math.round(100 + 14 * part)}`;

/** Splits a line into letters that can change without moving their neighbours. Screen readers keep the whole line. */
function split(line: HTMLElement) {
  const text = line.textContent!;
  const whole = document.createElement("span");
  whole.className = "sr-only";
  whole.textContent = text;
  const shown = document.createElement("span");
  shown.ariaHidden = "true";
  const words = text.split(" ").map((word, i) => {
    if (i) shown.append(" ");
    const box = shown.appendChild(document.createElement("span"));
    box.className = "word";
    return [...word].map((letter) => {
      const cell = box.appendChild(document.createElement("span"));
      cell.className = "cell";
      cell.textContent = letter;
      return cell;
    });
  });
  line.replaceChildren(whole, shown);
  return words;
}

/** An eye that jumps from word to word and leaves weight where it rested. */
export const start: StartAct = (root) => {
  const gaze = root.querySelector<HTMLElement>("[data-gaze]")!;
  const lines = [...root.querySelectorAll<HTMLElement>("[data-read]")];
  const listeners = new AbortController();
  const { signal } = listeners;
  const texts = lines.map((line) => line.textContent!);
  const words = lines.map(split);
  const rows = words.map((line) => line.flat().map((cell): Letter => ({ cell, x: 0, y: 0, heat: 0, step: -1 })));
  const letters = rows.flat();
  const stops = lines.flatMap((line, i) => line.dataset.looks!.split(" ").map((word) => words[i][Number(word)]));
  const [x, y] = [new Spring(0, 520, 0.95, 0.1), new Spring(0, 520, 0.95, 0.1)];
  const reach = { x: 1, y: 1 };
  let [time, next, isOwn, isShown] = [0, 0, false, false];
  let stop = () => {};

  /** Fixes the width of every letter to that of a rather heavy one, then writes down where the letters are. */
  function measure() {
    for (const { cell } of letters) cell.style.cssText = `font-variation-settings: ${settings(0.6)}`;
    const widths = letters.map(({ cell }) => cell.getBoundingClientRect().width / Number.parseFloat(getComputedStyle(cell).fontSize));
    letters.forEach(({ cell }, i) => (cell.style.width = `${widths[i].toFixed(4)}em`));
    const home = root.getBoundingClientRect();
    for (const letter of letters) {
      const { left, top, width, height } = letter.cell.getBoundingClientRect();
      Object.assign(letter, { x: left - home.left + width / 2, y: top - home.top + height / 2, step: -1 });
    }
    Object.assign(reach, { x: gaze.offsetWidth * 0.56, y: gaze.offsetHeight * 0.62 });
  }
  function weigh(letter: Letter, step: number) {
    if (step === letter.step) return;
    letter.step = step;
    letter.cell.style.fontVariationSettings = settings(step / STEPS);
  }
  function draw() {
    gaze.style.transform = `translate(${x.at.toFixed(1)}px, ${y.at.toFixed(1)}px) translate(-50%, -50%)`;
    for (const letter of letters) {
      const far = Math.hypot((letter.x - x.at) / reach.x, (letter.y - y.at) / reach.y);
      const near = Math.max(0, 1 - far * far * 0.8);
      letter.heat = Math.max(letter.heat, near);
      weigh(letter, Math.round(Math.max(near, letter.heat * KEPT) * STEPS));
    }
  }
  /**
   * For the browser every weight in every size is a typeface of its own, and making one takes a moment. So the lines
   * try them on, one in each frame, while the scene is still below the window.
   */
  function warmUp() {
    const tries = rows.flatMap((row) => Array.from({ length: STEPS + 1 }, (_, step) => ({ row, step })));
    stop = onFrame(() => {
      const next = tries.shift();
      if (next) for (const letter of next.row) weigh(letter, next.step);
      else draw();
      return Boolean(next);
    });
  }
  function lookAt(word: readonly HTMLElement[]) {
    const [first, last] = [word[0], word.at(-1)!].map((cell) => letters.find((letter) => letter.cell === cell)!);
    [x.goal, y.goal] = [(first.x + last.x) / 2, first.y];
  }
  const frame = (seconds: number) => {
    time += seconds;
    if (!isOwn && time > REST && next < stops.length) {
      lookAt(stops[next++]);
      time = 0;
    }
    x.step(seconds);
    y.step(seconds);
    draw();
    return !x.resting || !y.resting || (!isOwn && next < stops.length);
  };
  function wake() {
    stop();
    stop = onFrame(frame);
  }
  function forget() {
    for (const letter of letters) letter.heat = 0;
  }

  const look = ({ clientX, clientY }: PointerEvent) => {
    const { left, top } = root.getBoundingClientRect();
    if (!isOwn) forget();
    isOwn = true;
    [x.goal, y.goal] = [clientX - left, clientY - top];
    if (prefersCalm()) {
      x.jump(x.goal);
      y.jump(y.goal);
    }
    wake();
  };
  root.addEventListener("pointermove", look, { signal });
  root.addEventListener("pointerdown", look, { signal });
  addEventListener(
    "resize",
    () => {
      measure();
      draw();
    },
    { signal },
  );
  // The letters have to be measured in their own typeface.
  void document.fonts.ready.then(() => {
    if (signal.aborted) return;
    measure();
    lookAt(stops[0]);
    x.jump(x.goal);
    y.jump(y.goal);
    draw();
    if (!isShown && !prefersCalm()) warmUp();
  });

  return {
    show() {
      isShown = true;
      if (isOwn) return;
      forget();
      if (prefersCalm()) {
        // Without the journey, show what it would have left.
        for (const word of stops) for (const cell of word) letters.find((letter) => letter.cell === cell)!.heat = 1;
        return draw();
      }
      [time, next] = [0, 0];
      wake();
    },
    hide: () => stop(),
    destroy() {
      stop();
      listeners.abort();
      lines.forEach((line, i) => line.replaceChildren(texts[i]));
    },
  };
};
