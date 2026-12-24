import { Spring } from "@/lib/motion/spring";
import { onFrame, prefersCalm } from "@/lib/motion/ticker";
import type { StartAct } from "./stage-act";

/** More than this does not fit into the pan. */
const FULL = 20;
const GAP = 4;
const FALL = 360;

const count = (tokens: number) => `${tokens} ${tokens === 1 ? "token" : "tokens"}`;

/** A scale for words. Every token is one tile. The tiles fall into the pan, one after the other. */
export const start: StartAct = (root) => {
  const find = <T extends Element>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const [pan, tiles, needle, dial, weighs] = [find<HTMLElement>("pan"), find<HTMLElement>("tiles"), find<SVGGElement>("needle"), find<SVGTextElement>("count"), find<HTMLElement>("weighs")];
  const listeners = new AbortController();
  const { signal } = listeners;
  const dip = new Spring(0, 420, 0.3, 0.05);
  const turn = new Spring(-135, 120, 0.36, 0.03);
  const timers = new Set<number>();
  /** Tokens on their way and in the pan, and those that have landed. */
  let sent = 0;
  let landed = 0;
  let slot = { x: 0, row: 0 };
  let stop = () => {};
  let wasTouched = false;

  const frame = (seconds: number) => {
    dip.step(seconds);
    turn.step(seconds);
    pan.style.transform = `translateY(${dip.at.toFixed(2)}px)`;
    needle.setAttribute("transform", `rotate(${turn.at.toFixed(2)})`);
    return !dip.resting || !turn.resting;
  };
  /** The pan and the needle show what has landed. `push` is how hard the last tile hit. */
  function weigh(push: number) {
    dial.textContent = count(landed);
    dip.goal = landed * 0.7;
    turn.goal = -135 + landed * 9;
    dip.speed += push;
    if (prefersCalm()) {
      dip.jump(dip.goal);
      turn.jump(turn.goal);
    }
    stop();
    stop = onFrame(frame);
  }

  function empty() {
    timers.forEach(clearTimeout);
    timers.clear();
    tiles.replaceChildren();
    sent = landed = 0;
    slot = { x: 0, row: 0 };
    weigh(-160);
  }

  function drop(word: string, tokens: string[], lang: string) {
    if (sent + tokens.length > FULL) empty();
    sent += tokens.length;
    weighs.textContent = tokens.length === 1 ? `${word} is one token.` : `${word} is ${count(tokens.length)}: ${tokens.join(", ")}.`;
    const made = tokens.map((token) => {
      const tile = document.createElement("span");
      tile.className = "tile";
      tile.textContent = token;
      tile.lang = lang;
      tiles.append(tile);
      return tile;
    });
    const room = tiles.clientWidth;
    const high = made[0].offsetHeight;
    const widths = made.map((tile) => tile.offsetWidth);
    const whole = widths.reduce((sum, width) => sum + width, 0);
    let x = (room - whole) / 2;
    // A word stays together if it can, and the first one in a row lies in the middle.
    if (slot.x && slot.x + whole + GAP * tokens.length > room) slot = { x: 0, row: slot.row + 1 };
    slot.x ||= Math.max(0, x);
    made.forEach((tile, i) => {
      if (slot.x + widths[i] > room) slot = { x: 0, row: slot.row + 1 };
      const down = -slot.row * (high + GAP);
      const place = `translate(${slot.x}px, ${down}px)`;
      slot.x += widths[i] + GAP;
      tile.style.transform = place;
      if (prefersCalm()) {
        landed++;
        return;
      }
      // First the whole word hangs over the pan. Then it breaks, and the pieces fall.
      const up = -Math.max(root.clientHeight * 0.26, (slot.row + 2) * high);
      const hangs = `translate(${x}px, ${up}px)`;
      const broken = `translate(${x + (i - (tokens.length - 1) / 2) * 16}px, ${up}px)`;
      x += widths[i];
      const wait = 340 + i * 130;
      const time = wait + FALL;
      tile.animate([{ transform: hangs, easing: "ease-out" }, { transform: broken, offset: 260 / time }, { transform: broken, offset: wait / time, easing: "cubic-bezier(0.5, 0, 0.9, 0.5)" }, { transform: place }], time);
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        landed++;
        weigh(170);
      }, time);
      timers.add(timer);
    });
    if (prefersCalm()) weigh(0);
  }

  for (const chip of root.querySelectorAll<HTMLElement>("[data-tokens]")) {
    chip.addEventListener(
      "click",
      () => {
        wasTouched = true;
        drop(chip.textContent!, chip.dataset.tokens!.split("|"), chip.lang);
      },
      { signal },
    );
  }
  find("empty").addEventListener(
    "click",
    () => {
      empty();
      weighs.textContent = "The pan is empty.";
    },
    { signal },
  );

  return {
    show() {
      if (wasTouched || sent) return;
      const timer = window.setTimeout(() => wasTouched || drop("strawberry", ["st", "raw", "berry"], ""), 500);
      timers.add(timer);
    },
    destroy() {
      stop();
      timers.forEach(clearTimeout);
      listeners.abort();
    },
  };
};
