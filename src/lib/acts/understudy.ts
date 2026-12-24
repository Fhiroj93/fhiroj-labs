import { onDrag } from "@/lib/motion/drag";
import { Spring } from "@/lib/motion/spring";
import { onFrame, prefersCalm } from "@/lib/motion/ticker";
import type { StartAct } from "./stage-act";

/** How narrow a fold is when the curtain is open. 1 is flat. */
const GATHERED = 0.17;
const cues = {
  closed: ["Open the curtain", "The question is behind it."],
  ready: ["Start 30 seconds", "Answer out loud. One bulb is one second."],
  running: ["Stop", "You are on. Nobody is listening yet."],
  done: ["Try again", "Time. Say it once more, and make it shorter."],
} as const;

/** A curtain of folds that follow each other, a question behind it, and bulbs that count down. */
export const start: StartAct = (root) => {
  const find = <T extends Element>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const [opening, button, label, cue] = [find<HTMLElement>("opening"), find<HTMLElement>("go"), find<HTMLElement>("label"), find<HTMLElement>("cue")];
  const bulbs = [...root.querySelectorAll<HTMLElement>("[data-bulb]")];
  const listeners = new AbortController();
  const { signal } = listeners;
  // The seams between the folds, from the wall to the edge that you pull. Far from the hand they follow later.
  const curtains = [...root.querySelectorAll<HTMLElement>("[data-curtain]")].map((element) => {
    const folds = [...element.querySelectorAll<HTMLElement>("[data-fold]")];
    return { element, folds, seams: folds.map((_, i) => new Spring(0, 34 + 190 * ((i + 1) / folds.length) ** 2, 0.62, 0.03)) };
  });
  let open = 1;
  let state: keyof typeof cues = "ready";
  let left = bulbs.length;
  let clock = 0;
  let stop = () => {};
  let wasShown = false;

  function say(next: keyof typeof cues) {
    state = next;
    [label.textContent, cue.textContent] = cues[next];
  }

  const frame = (seconds: number) => {
    let isMoving = false;
    for (const { element, folds, seams } of curtains) {
      const wide = element.offsetWidth / folds.length;
      let edge = 0;
      folds.forEach((fold, i) => {
        const seam = seams[i];
        seam.step(seconds);
        if (!seam.resting) isMoving = true;
        // Cloth can be pushed together, but not through itself.
        const end = Math.max(edge + wide * 0.07, seam.at);
        fold.style.transform = `translateX(${(edge - i * wide).toFixed(2)}px) scaleX(${((end - edge) / wide).toFixed(4)})`;
        edge = end;
      });
      // The hem comes after the rail.
      const lag = Math.max(-7, Math.min(7, seams.at(-1)!.speed * 0.006));
      element.style.transform = `${element.dataset.curtain === "right" ? "scaleX(-1) " : ""}skewX(${lag.toFixed(2)}deg)`;
    }
    root.toggleAttribute("data-moving", isMoving);
    return isMoving;
  };
  function hang(at: number, atOnce = false) {
    open = Math.max(0, Math.min(1, at));
    for (const { element, folds, seams } of curtains) {
      const wide = element.offsetWidth / folds.length;
      seams.forEach((seam, i) => {
        seam.goal = (i + 1) * wide * (1 - open * (1 - GATHERED));
        if (atOnce || prefersCalm()) seam.jump(seam.goal);
      });
    }
    stop();
    stop = onFrame(frame);
  }

  function light(count: number) {
    left = count;
    bulbs.forEach((bulb, i) => bulb.toggleAttribute("data-out", i >= count));
  }
  function rest() {
    clearInterval(clock);
    clock = 0;
    light(bulbs.length);
  }
  function countDown() {
    rest();
    say("running");
    clock = window.setInterval(() => {
      light(left - 1);
      if (left === 10) cue.textContent = "Ten seconds. Come to the point.";
      if (left > 0) return;
      clearInterval(clock);
      say("done");
    }, 1000);
  }

  button.addEventListener(
    "click",
    () => {
      if (state === "closed") {
        hang(1);
        say("ready");
      } else if (state === "running") {
        rest();
        say("ready");
      } else countDown();
    },
    { signal },
  );
  let side = 1;
  onDrag(
    opening,
    {
      start({ clientX }) {
        const { left: from, width } = opening.getBoundingClientRect();
        side = clientX < from + width / 2 ? -1 : 1;
      },
      move: (dx) => hang(open + (side * dx) / (opening.offsetWidth * 0.4)),
      end() {
        const isOpen = open > 0.5;
        hang(isOpen ? 1 : 0);
        if (isOpen === (state !== "closed")) return;
        rest();
        say(isOpen ? "ready" : "closed");
      },
    },
    signal,
  );
  addEventListener("resize", () => hang(open, true), { signal });
  // It is closed before anybody sees it, and opens when somebody comes.
  if (!prefersCalm()) hang(0, true);

  return {
    show() {
      if (!wasShown) window.setTimeout(() => hang(1), prefersCalm() ? 0 : 350);
      wasShown = true;
    },
    hide() {
      if (state !== "running" && state !== "done") return;
      rest();
      say("ready");
    },
    destroy() {
      stop();
      clearInterval(clock);
      listeners.abort();
    },
  };
};
