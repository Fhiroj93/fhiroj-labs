import { distanceFor, lensPath, sharedPart } from "@/lib/lens";
import { onDrag } from "@/lib/motion/drag";
import { Spring } from "@/lib/motion/spring";
import { onFrame, prefersCalm } from "@/lib/motion/ticker";
import type { StartAct } from "./stage-act";

const FIRST = 0.64;
const between = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));

/** What the number means, from the top down. */
const advice: [least: number, text: string][] = [
  [95, "That job is you."],
  [70, "A good match. Apply."],
  [40, "Close. Show what you have and learn the rest."],
  [10, "A start. See what is missing."],
  [1, "Hardly anything in common."],
  [0, "Nothing in common yet."],
];

/** Two discs on springs. They follow the hand a little late, and the shape they share follows them. */
export const start: StartAct = (root) => {
  const find = <T extends Element>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const [lens, shared, words, slider] = [find<SVGPathElement>("lens"), find<HTMLElement>("shared"), find<HTMLElement>("advice"), find<HTMLElement>("slider")];
  const discs = [...root.querySelectorAll<HTMLElement>("[data-disc]")].map((element) => ({ element, x: new Spring(0, 190, 0.62, 0.05), y: new Spring(0, 190, 0.62, 0.05) }));
  const [you, job] = discs;
  const names = [...root.querySelectorAll<HTMLElement>("[data-word]")];
  const listeners = new AbortController();
  const { signal } = listeners;
  let [width, height, radius] = [0, 0, 0];
  let percent = -1;
  let stop = () => {};
  let wasShown = false;

  function draw() {
    discs.forEach(({ element, x, y }, i) => {
      element.style.transform = names[i].style.transform = `translate(${(x.at - radius).toFixed(1)}px, ${(y.at - radius).toFixed(1)}px)`;
    });
    const [a, b] = discs.map(({ x, y }) => ({ x: x.at, y: y.at }));
    const distance = Math.hypot(b.x - a.x, b.y - a.y) / radius;
    lens.setAttribute("d", lensPath(a, b, radius));
    shared.style.transform = `translate(${((a.x + b.x) / 2).toFixed(1)}px, ${((a.y + b.y) / 2).toFixed(1)}px) translate(-50%, -50%)`;
    // Between two separate discs the number stands on the bare ground.
    shared.toggleAttribute("data-bare", distance > 1.9);
    const now = Math.round(sharedPart(distance) * 100);
    if (now === percent) return;
    percent = now;
    shared.textContent = `${now}%`;
    const text = advice.find(([least]) => now >= least)![1];
    slider.ariaValueNow = String(now);
    slider.ariaValueText = `${now} percent. ${text}`;
    if (wasShown) words.textContent = text;
  }
  const frame = (seconds: number) => {
    let isMoving = false;
    for (const { x, y } of discs) {
      for (const spring of [x, y]) {
        spring.step(seconds);
        if (!spring.resting) isMoving = true;
      }
    }
    draw();
    return isMoving;
  };
  function wake() {
    if (prefersCalm()) for (const { x, y } of discs) [x, y].forEach((spring) => spring.jump(spring.goal));
    stop();
    stop = onFrame(frame);
  }

  /** Puts the discs next to each other in the middle, so that they share this part. */
  function share(part: number) {
    const apart = distanceFor(part) * radius;
    [you.x.goal, job.x.goal] = [(width - apart) / 2, (width + apart) / 2];
    you.y.goal = job.y.goal = height * 0.46;
  }
  function measure() {
    [width, height, radius] = [root.clientWidth, root.clientHeight, you.element.offsetWidth / 2];
    share(percent < 0 ? FIRST : percent / 100);
    for (const { x, y } of discs) [x, y].forEach((spring) => spring.jump(spring.goal));
    draw();
  }

  for (const { element, x, y } of discs) {
    onDrag(
      element,
      {
        start: () => void element.setAttribute("data-held", ""),
        move(dx, dy) {
          x.goal = between(x.goal + dx, radius * 0.3, width - radius * 0.3);
          y.goal = between(y.goal + dy, radius * 0.7, height - radius * 0.7);
          wake();
        },
        end: () => element.removeAttribute("data-held"),
      },
      signal,
    );
  }
  slider.addEventListener(
    "keydown",
    (event) => {
      const next = { ArrowRight: percent + 5, ArrowUp: percent + 5, ArrowLeft: percent - 5, ArrowDown: percent - 5, Home: 0, End: 100 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      share(between(next, 0, 100) / 100);
      wake();
    },
    { signal },
  );
  addEventListener("resize", measure, { signal });
  measure();

  return {
    // They come together when you arrive.
    show() {
      if (wasShown) return;
      wasShown = true;
      if (prefersCalm()) return;
      const apart = distanceFor(0) * radius;
      you.x.jump((width - apart) / 2 - radius * 0.2);
      job.x.jump((width + apart) / 2 + radius * 0.2);
      share(FIRST);
      wake();
    },
    hide: () => stop(),
    destroy() {
      stop();
      listeners.abort();
    },
  };
};
