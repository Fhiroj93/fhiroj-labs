interface Drag {
  /** Return false to leave this press alone. */
  start?(event: PointerEvent): boolean | void;
  /** The way since the last call, in pixels. */
  move(x: number, y: number, event: PointerEvent): void;
  end?(): void;
}

/** Follows the mouse or one finger from the press to the release, also when it leaves the element. */
export function onDrag(element: HTMLElement | SVGElement, { start, move, end }: Drag, signal: AbortSignal) {
  let finger: number | null = null;
  let [x, y] = [0, 0];
  const listen = (type: string, act: (event: PointerEvent) => void) => element.addEventListener(type, (event) => act(event as PointerEvent), { signal });

  listen("pointerdown", (event) => {
    if (finger !== null || event.button !== 0 || start?.(event) === false) return;
    finger = event.pointerId;
    [x, y] = [event.clientX, event.clientY];
    element.setPointerCapture(finger);
  });
  listen("pointermove", (event) => {
    if (event.pointerId !== finger) return;
    move(event.clientX - x, event.clientY - y, event);
    [x, y] = [event.clientX, event.clientY];
  });
  for (const type of ["pointerup", "pointercancel"]) {
    listen(type, (event) => {
      if (event.pointerId !== finger) return;
      finger = null;
      end?.();
    });
  }
}
