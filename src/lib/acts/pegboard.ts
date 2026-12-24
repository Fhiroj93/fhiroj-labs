import { guess, plates } from "@/lib/guess";
import { onFrame, prefersCalm } from "@/lib/motion/ticker";
import type { StartAct } from "./stage-act";

const GRAVITY = 2400;
const DRAG = 1.7;
const limit = (value: number, most: number) => Math.max(-most, Math.min(most, value));

/** Plates that swing on their nails when something brushes past, and one that steps forward because it fits. */
export const start: StartAct = (root) => {
  const input = root.querySelector<HTMLInputElement>("[data-paste]")!;
  const verdict = root.querySelector<HTMLElement>("[data-verdict]")!;
  const hung = [...root.querySelectorAll<HTMLElement>("[data-plate]")].map((element) => ({ element, id: element.dataset.plate!, angle: 0, speed: 0, isTouching: false }));
  const listeners = new AbortController();
  const { signal } = listeners;
  let stop = () => {};

  const swing = (seconds: number) => {
    let isMoving = false;
    for (const plate of hung) {
      const { element } = plate;
      // Long things swing slowly.
      plate.speed += (-(GRAVITY / element.offsetHeight) * Math.sin(plate.angle) - DRAG * plate.speed) * seconds;
      plate.angle += plate.speed * seconds;
      const isStill = Math.abs(plate.angle) < 0.002 && Math.abs(plate.speed) < 0.02;
      if (isStill) plate.angle = plate.speed = 0;
      else isMoving = true;
      element.style.rotate = isStill ? "" : `${plate.angle.toFixed(4)}rad`;
    }
    return isMoving;
  };
  function wake() {
    if (prefersCalm()) return;
    stop();
    stop = onFrame(swing);
  }

  function pick(text: string) {
    const id = guess(text);
    verdict.textContent = plates.find((plate) => plate.id === id)?.verdict ?? "Nothing there yet.";
    for (const plate of hung) {
      const isChosen = plate.id === id;
      if (isChosen && plate.element.getAttribute("aria-pressed") !== "true") plate.speed += plate.angle > 0 ? -2.6 : 2.6;
      plate.element.setAttribute("aria-pressed", String(isChosen));
    }
    wake();
  }

  input.addEventListener("input", () => pick(input.value), { signal });
  for (const { element } of hung) {
    element.addEventListener("click", () => pick((input.value = element.dataset.sample!)), { signal });
  }
  root.addEventListener(
    "pointermove",
    ({ clientX, clientY, movementX, pointerType }) => {
      if (pointerType === "touch") return;
      for (const plate of hung) {
        const { left, right, top, bottom } = plate.element.getBoundingClientRect();
        const isInside = clientX > left && clientX < right && clientY > top && clientY < bottom;
        if (isInside && !plate.isTouching) {
          plate.speed -= limit(movementX * 0.14, 3.2);
          wake();
        }
        plate.isTouching = isInside;
      }
    },
    { signal },
  );

  return {
    // They still swing a little when you arrive, as if somebody had just put them back.
    show() {
      hung.forEach((plate, i) => (plate.speed += (i % 2 ? -1 : 1) * (0.7 + (i % 3) * 0.4)));
      wake();
    },
    hide: () => stop(),
    destroy() {
      stop();
      listeners.abort();
    },
  };
};
