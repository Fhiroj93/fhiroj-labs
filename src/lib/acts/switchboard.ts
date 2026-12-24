import { Cord } from "@/lib/motion/cord";
import { onDrag } from "@/lib/motion/drag";
import { Spring } from "@/lib/motion/spring";
import { onFrame, prefersCalm } from "@/lib/motion/ticker";
import type { StartAct } from "./stage-act";

const DIGITS = "01249";

/** Shows a digit on one half of a flap. */
const print = (half: Element, digit: string) => half.querySelector("use")!.setAttribute("href", `#flap-${digit}`);

/** One place of the display. It turns leaf after leaf until the right digit is up. */
function flapOf(element: HTMLElement) {
  const [top, bottom, topLeaf, bottomLeaf] = element.children;
  let digit = element.dataset.flap!;
  let work = Promise.resolve();

  async function turn(next: string) {
    print(top, next);
    print(topLeaf, digit);
    print(bottomLeaf, next);
    await topLeaf.animate({ transform: ["rotateX(0deg)", "rotateX(-90deg)"] }, { duration: 75, easing: "ease-in" }).finished;
    await bottomLeaf.animate({ transform: ["rotateX(90deg)", "rotateX(0deg)"] }, { duration: 105, easing: "ease-out" }).finished;
    print(bottom, next);
    digit = next;
  }
  return {
    show(goal: string, wait: number) {
      if (prefersCalm()) {
        print(top, goal);
        print(bottom, goal);
        digit = goal;
        return;
      }
      work = work.then(async () => {
        await new Promise((resolve) => setTimeout(resolve, wait));
        if (digit === goal) return;
        const at = DIGITS.indexOf(digit);
        await turn(DIGITS[(at + 2) % DIGITS.length]);
        await turn(DIGITS[(at + 4) % DIGITS.length]);
        await turn(goal);
      });
    },
  };
}

/** A cord with a plug. Carry it to a line, or press the name of the line. */
export const start: StartAct = (root) => {
  const find = <T extends Element>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const [means, outlet, plug, pulse] = [find<HTMLElement>("means"), find<HTMLElement>("outlet"), find<HTMLElement>("plug"), find<SVGPathElement>("pulse")];
  const paths = [...root.querySelectorAll<SVGPathElement>("[data-cord]")];
  const jacks = [...root.querySelectorAll<HTMLButtonElement>("[data-jack]")].map((button) => ({ button, socket: button.querySelector<HTMLElement>("[data-socket]")!, x: 0, y: 0 }));
  const flaps = [...root.querySelectorAll<HTMLElement>("[data-flap]")].map(flapOf);
  const listeners = new AbortController();
  const { signal } = listeners;
  const cord = new Cord();
  const from = { x: 0, y: 0 };
  const [x, y] = [new Spring(0, 420, 0.78, 0.05), new Spring(0, 420, 0.78, 0.05)];
  let line = jacks[0];
  let isHeld = false;
  let stop = () => {};

  /** What is not needed runs back into the wall, so the cord hangs in a curve and never lies about. */
  const lengthTo = (toX: number, toY: number) => Math.max(140, Math.hypot(toX - from.x, toY - from.y) * 1.2);
  function draw() {
    const path = cord.path();
    for (const part of paths) part.setAttribute("d", path);
    plug.style.transform = `translate(${x.at.toFixed(1)}px, ${y.at.toFixed(1)}px) translate(-50%, -50%)`;
  }
  const frame = (seconds: number) => {
    x.step(seconds);
    y.step(seconds);
    cord.length = lengthTo(x.at, y.at);
    cord.step(seconds, from, { x: x.at, y: y.at });
    draw();
    return isHeld || !x.resting || !y.resting || cord.speed > 5;
  };
  function wake() {
    stop();
    stop = onFrame(frame);
  }

  function measure() {
    const home = root.getBoundingClientRect();
    const middle = (element: Element) => {
      const { left, top, width, height } = element.getBoundingClientRect();
      return { x: left - home.left + width / 2, y: top - home.top + height / 2 };
    };
    Object.assign(from, middle(outlet));
    for (const jack of jacks) Object.assign(jack, middle(jack.socket));
    cord.floor = home.height - 14;
    plugIn();
  }
  /** Without any motion: the plug is in, and the cord hangs. */
  function plugIn() {
    x.jump(line.x);
    y.jump(line.y);
    cord.length = lengthTo(line.x, line.y);
    cord.lay(from, line);
    draw();
  }

  /** Puts the plug into a line. The signal runs along the cord, then the answer comes. */
  function connect(next: (typeof jacks)[number]) {
    const isNew = next !== line;
    line = next;
    [x.goal, y.goal] = [line.x, line.y];
    if (prefersCalm()) plugIn();
    else wake();
    if (!isNew) return;
    for (const { button } of jacks) button.setAttribute("aria-pressed", String(button === line.button));
    if (!prefersCalm()) pulse.animate({ strokeDashoffset: [112, 0], opacity: [1, 1] }, { duration: 480, delay: 160, easing: "ease-in" });
    [...line.button.dataset.jack!].forEach((digit, i) => flaps[i].show(digit, 420 + i * 90));
    means.textContent = line.button.dataset.said!;
  }

  for (const jack of jacks) jack.button.addEventListener("click", () => connect(jack), { signal });
  onDrag(
    plug,
    {
      start() {
        isHeld = true;
        plug.dataset.held = "";
        wake();
      },
      move(dx, dy) {
        x.goal += dx;
        y.goal += dy;
      },
      end() {
        isHeld = false;
        delete plug.dataset.held;
        const away = (jack: (typeof jacks)[number]) => Math.hypot(jack.x - x.goal, jack.y - y.goal);
        const nearest = jacks.reduce((a, b) => (away(b) < away(a) ? b : a));
        connect(away(nearest) < 110 ? nearest : line);
      },
    },
    signal,
  );
  addEventListener("resize", measure, { signal });
  measure();

  return {
    show: measure,
    hide: () => stop(),
    destroy() {
      stop();
      listeners.abort();
    },
  };
};
