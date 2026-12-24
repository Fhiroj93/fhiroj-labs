interface Hand {
  /** The hand is somewhere over the fan. A finger may slide anywhere, a mouse has to be on a strip. */
  aim(event: PointerEvent, isFinger: boolean): void;
  leave(): void;
}

/**
 * Watches the hand of the visitor. A mouse only has to hover. A finger has to start on the fan, and it counts until
 * it lets go or the browser takes it away to scroll the page.
 */
export function watchHand(hero: HTMLElement, fan: HTMLElement, { aim, leave }: Hand, signal: AbortSignal) {
  let finger: number | null = null;
  const isTouch = ({ pointerType }: PointerEvent) => pointerType === "touch";
  hero.addEventListener(
    "pointermove",
    (event) => {
      if (!isTouch(event)) aim(event, false);
      else if (event.pointerId === finger) aim(event, true);
    },
    { signal },
  );
  hero.addEventListener("pointerleave", (event) => isTouch(event) || leave(), { signal });
  hero.addEventListener(
    "pointerdown",
    (event) => {
      if (!isTouch(event)) return;
      finger = fan.contains(event.target as Node) ? event.pointerId : null;
      if (finger === null) leave();
      else aim(event, true);
    },
    { signal },
  );
  hero.addEventListener(
    "pointercancel",
    () => {
      finger = null;
      leave();
    },
    { signal },
  );
  hero.addEventListener("pointerup", () => void (finger = null), { signal });
  return { isPressing: () => finger !== null };
}
