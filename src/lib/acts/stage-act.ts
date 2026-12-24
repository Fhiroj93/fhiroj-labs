/** A running drawing. `show` is called when it comes on the screen, `hide` when it leaves. */
export interface Act {
  show?(): void;
  hide?(): void;
  destroy(): void;
}

export type StartAct = (root: HTMLElement) => Act;
export type LoadAct = () => Promise<{ start: StartAct }>;

/** Loads the code of a drawing one screen before it is needed, and pauses it when nobody can see it. */
export function stageAct(root: HTMLElement, load: LoadAct): () => void {
  let act: Act | null = null;
  let isGone = false;
  let isVisible = false;

  const near = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      load().then(
        ({ start }) => {
          if (isGone) return;
          act = start(root);
          root.dataset.live = "";
          if (isVisible) act.show?.();
        },
        // Without its code the drawing stays a drawing. The page is complete without it.
        () => {},
      );
    },
    { rootMargin: "100% 0%" },
  );
  const seen = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting === isVisible) return;
      isVisible = entry.isIntersecting;
      if (isVisible) act?.show?.();
      else act?.hide?.();
    },
    { threshold: 0.3 },
  );
  near.observe(root);
  seen.observe(root);
  return () => {
    isGone = true;
    near.disconnect();
    seen.disconnect();
    act?.destroy();
  };
}
