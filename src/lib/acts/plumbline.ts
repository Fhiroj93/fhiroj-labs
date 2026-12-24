import { onDrag } from "@/lib/motion/drag";
import { Spring } from "@/lib/motion/spring";
import { onFrame, prefersCalm } from "@/lib/motion/ticker";
import type { StartAct } from "./stage-act";

const GRAVITY = 2600;
const DRAG = 0.55;
const FURTHEST = 0.3;
const LEAN = 3.8;
const limit = (value: number, most: number) => Math.max(-most, Math.min(most, value));

/** A weight on a string shows what is straight. The wall changes its colour at the string, wherever it swings. */
export const start: StartAct = (root) => {
  const string = root.querySelector<HTMLElement>("[data-string]")!;
  const [reading, verdict] = ["lean", "verdict"].map((name) => root.querySelector<HTMLElement>(`[data-${name}]`)!);
  const turning = [...root.querySelectorAll<HTMLElement>("[data-turn]")];
  const pages = [...root.querySelectorAll<SVGElement>("[data-page]")];
  const fixes = [...root.querySelectorAll<HTMLButtonElement>("[data-fix]")];
  const listeners = new AbortController();
  const { signal } = listeners;
  const lean = new Spring(LEAN, 90, 0.42, 0.004);
  let [angle, speed, isHeld, isShown] = [0, 0, false, false];
  let stop = () => {};
  let lastScroll = scrollY;

  function draw() {
    // `data-turn` is -1 for what must stay upright inside of the turning wall.
    for (const element of turning) element.style.rotate = `${(angle * Number(element.dataset.turn)).toFixed(5)}rad`;
    for (const page of pages) page.style.rotate = `${lean.at.toFixed(3)}deg`;
    reading.textContent = `${Math.abs(lean.at).toFixed(1)}°`;
  }
  const frame = (seconds: number) => {
    lean.step(seconds);
    if (!isHeld) {
      speed += (-(GRAVITY / string.offsetHeight) * Math.sin(angle) - DRAG * speed) * seconds;
      angle = limit(angle + speed * seconds, FURTHEST);
    }
    const isStill = !isHeld && Math.abs(angle) < 0.0008 && Math.abs(speed) < 0.004;
    if (isStill) angle = speed = 0;
    draw();
    return !isStill || !lean.resting;
  };
  function wake() {
    if (prefersCalm()) {
      lean.jump(lean.goal);
      return draw();
    }
    stop();
    stop = onFrame(frame);
  }

  onDrag(
    string,
    {
      start: () => void (isHeld = true),
      move(_x, _y, { clientX, clientY }) {
        const { left, top } = root.getBoundingClientRect();
        const next = limit(-Math.atan2(clientX - left - string.offsetLeft, clientY - top - string.offsetTop), FURTHEST);
        speed = limit((next - angle) * 40, 3);
        angle = next;
        wake();
      },
      end() {
        isHeld = false;
        wake();
      },
    },
    signal,
  );
  addEventListener(
    "scroll",
    () => {
      const way = scrollY - lastScroll;
      lastScroll = scrollY;
      if (!isShown || prefersCalm() || Math.abs(way) > innerHeight) return;
      speed = limit(speed + way * 0.0011, 1.1);
      wake();
    },
    { signal, passive: true },
  );
  for (const fix of fixes) {
    fix.addEventListener(
      "click",
      () => {
        fix.setAttribute("aria-pressed", String(fix.getAttribute("aria-pressed") !== "true"));
        const open = fixes.filter((one) => one.getAttribute("aria-pressed") !== "true").length;
        lean.goal = (LEAN * open) / fixes.length;
        verdict.textContent = open ? "off the line" : "Straight.";
        wake();
      },
      { signal },
    );
  }
  draw();

  return {
    show() {
      isShown = true;
      lastScroll = scrollY;
      speed += 0.75;
      wake();
    },
    hide() {
      isShown = false;
      stop();
    },
    destroy() {
      stop();
      listeners.abort();
    },
  };
};
