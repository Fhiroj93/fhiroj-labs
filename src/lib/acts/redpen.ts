import { prefersCalm } from "@/lib/motion/ticker";
import type { StartAct } from "./stage-act";

/** In how many pieces the way of the pencil along a stroke is cut. */
const PIECES = 14;
/** How the hand holds the pencil while it writes. At rest it lies on the paper. */
const HELD = "-52deg";

const isMarked = (word: Element) => word.getAttribute("aria-pressed") === "true";

/** A red pencil that strikes out weak words and writes above them what is wrong. */
export const start: StartAct = (root) => {
  const pencil = root.querySelector<HTMLElement>("[data-pencil]")!;
  const why = root.querySelector<HTMLElement>("[data-why]")!;
  const words = [...root.querySelectorAll<HTMLButtonElement>("[data-weak]")];
  const listeners = new AbortController();
  const lying = getComputedStyle(pencil).rotate;
  let work = Promise.resolve();
  let timer = 0;
  let wasShown = false;

  /** Every place on the paper as a way from where the pencil lies. */
  const reach = (x: number, y: number) => `${x - pencil.offsetLeft}px ${y - pencil.offsetTop - pencil.offsetHeight / 2}px`;

  async function draw(word: HTMLButtonElement) {
    const line = word.querySelector("path")!;
    const { width, height } = line.ownerSVGElement!.viewBox.baseVal;
    const [wide, high] = [word.offsetWidth / width, word.offsetHeight / height];
    const note = word.querySelector<SVGElement>("[data-note]")!;
    const box = getComputedStyle(note);
    const [noteLeft, noteTop, noteWidth, noteHeight] = [box.left, box.top, box.width, box.height].map(Number.parseFloat);

    const whole = line.getTotalLength();
    const along = Array.from({ length: PIECES + 1 }, (_, i) => {
      const { x, y } = line.getPointAtLength((whole * i) / PIECES);
      return reach(word.offsetLeft + x * wide, word.offsetTop + y * high);
    });
    // Handwriting: up and down while the hand travels to the right.
    const writing = Array.from({ length: PIECES + 1 }, (_, i) => reach(word.offsetLeft + noteLeft + (noteWidth * i) / PIECES, word.offsetTop + noteTop + noteHeight * (i % 2 ? 0.3 : 0.8)));

    const time = 1050 + word.offsetWidth * 0.9;
    const [strike, write, leave] = [0.2, 0.5, 0.84];
    const spread = (places: string[], from: number, to: number) => places.map((translate, i) => ({ translate, rotate: HELD, offset: from + ((to - from) * i) / PIECES, easing: i === PIECES ? "ease-in-out" : "linear" }));
    pencil.animate([{ translate: "0px 0px", rotate: lying, easing: "ease-in-out" }, ...spread(along, strike, 0.45), ...spread(writing, write, 0.78), { translate: "0px 0px", rotate: lying, offset: leave + 0.16 }], time);
    line.animate({ strokeDashoffset: [1, 0] }, { delay: time * strike, duration: time * (0.45 - strike), fill: "backwards" });
    note.animate({ clipPath: ["inset(-20% 100% -20% 0)", "inset(-20% -5% -20% 0)"] }, { delay: time * write, duration: time * (0.78 - write), fill: "backwards" });
    // Whoever presses the next word does not wait for the pencil to lie down.
    await new Promise((resolve) => setTimeout(resolve, time * leave));
  }

  async function toggle(word: HTMLButtonElement) {
    const isNew = !isMarked(word);
    word.setAttribute("aria-pressed", String(isNew));
    why.textContent = isNew ? word.dataset.weak! : "Rubbed out.";
    if (isNew && !prefersCalm()) await draw(word);
    if (words.every(isMarked)) why.textContent = why.dataset.better!;
  }
  const press = (word: HTMLButtonElement) => void (work = work.then(() => toggle(word)));

  for (const word of words) {
    word.addEventListener(
      "click",
      () => {
        clearTimeout(timer);
        press(word);
      },
      { signal: listeners.signal },
    );
  }

  return {
    show() {
      if (wasShown) return;
      wasShown = true;
      timer = window.setTimeout(() => press(words[0]), 650);
    },
    destroy() {
      clearTimeout(timer);
      listeners.abort();
    },
  };
};
