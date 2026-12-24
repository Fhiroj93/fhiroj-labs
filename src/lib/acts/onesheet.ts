import { prefersCalm } from "@/lib/motion/ticker";
import type { StartAct } from "./stage-act";

/** How long the press waits after the last key before it prints by itself. */
const PATIENCE = 900;

/** Type a name and it is set in type. The sheet folds down on it and comes up printed. */
export const start: StartAct = (root) => {
  const find = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const [bed, type, paper, print, form] = [find("bed"), find("type"), find("paper"), find("print"), find<HTMLFormElement>("form")];
  const input = form.querySelector("input")!;
  const first = input.defaultValue;
  const listeners = new AbortController();
  const { signal } = listeners;
  const ruler = document.createElement("canvas").getContext("2d")!;
  const { fontFamily } = getComputedStyle(type);
  let timer = 0;
  let isBusy = false;
  let wasShown = false;

  /** Writes a name. The style sheet makes it as large as its width allows, so it has to know that width in letters. */
  function set(element: HTMLElement, text: string) {
    ruler.font = `100px ${fontFamily}`;
    element.textContent = text;
    element.style.setProperty("--em", (Math.max(180, ruler.measureText(text).width) / 100).toFixed(3));
  }

  async function press() {
    clearTimeout(timer);
    if (isBusy) return;
    isBusy = true;
    const text = type.textContent!;
    if (prefersCalm()) set(print, text);
    else {
      await paper.animate({ transform: ["rotateX(0deg)", "rotateX(-180deg)"] }, { duration: 460, easing: "cubic-bezier(0.5, 0, 0.85, 0.55)", fill: "forwards" }).finished;
      set(print, text);
      bed.animate({ translate: ["0 0", "0 5px", "0 0"] }, { duration: 150 });
      const lifting = paper.animate([{ transform: "rotateX(-180deg)" }, { transform: "rotateX(-180deg)", offset: 0.14, easing: "cubic-bezier(0.3, 0, 0.12, 1)" }, { transform: "rotateX(0deg)" }], { duration: 860 });
      for (const animation of paper.getAnimations()) if (animation !== lifting) animation.cancel();
      await lifting.finished;
    }
    isBusy = false;
    if (type.textContent !== print.textContent) void press();
  }

  input.addEventListener(
    "input",
    () => {
      set(type, input.value.trim() || first);
      clearTimeout(timer);
      timer = window.setTimeout(press, PATIENCE);
    },
    { signal },
  );
  form.addEventListener(
    "submit",
    (event) => {
      event.preventDefault();
      void press();
    },
    { signal },
  );
  // The width can only be measured once the typeface has arrived.
  document.fonts.load(`100px ${fontFamily}`, first).then(
    () => {
      set(type, type.textContent!);
      set(print, print.textContent!);
    },
    () => {},
  );

  return {
    show() {
      if (wasShown) return;
      wasShown = true;
      if (!prefersCalm()) timer = window.setTimeout(press, 600);
    },
    destroy() {
      clearTimeout(timer);
      listeners.abort();
    },
  };
};
