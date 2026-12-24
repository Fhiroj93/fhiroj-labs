import { Spring } from "@/lib/motion/spring";

const DEGREES = 180 / Math.PI;

/** One strip of the fan with its two springs: how far it is turned, and how far it has come up. */
export interface Strip {
  item: HTMLElement;
  link: HTMLAnchorElement;
  badge: HTMLElement | null;
  turn: Spring;
  lift: Spring;
}

export const stripsOf = (fan: HTMLElement): Strip[] =>
  [...fan.querySelectorAll<HTMLElement>("[data-strip]")].map((item) => ({
    item,
    link: item.querySelector("a")!,
    badge: item.querySelector("[data-badge]"),
    turn: new Spring(0, 200, 0.74),
    lift: new Spring(0, 260, 0.66, 0.002),
  }));

/** The angle an element has on the screen right now, also in the middle of an animation. */
function angleOf(element: Element) {
  const { a, b } = new DOMMatrixReadOnly(getComputedStyle(element).transform);
  return Math.atan2(b, a) * DEGREES;
}

/** Takes the strips over from the style sheet: reads where its animation has brought them, and how fast they are. */
export function takeOver(strips: readonly Strip[]) {
  const moving = strips.map(({ item, turn }) => {
    turn.jump(angleOf(item));
    return item.getAnimations().find((animation) => animation.playState === "running");
  });
  for (const animation of moving) if (animation) animation.currentTime = Math.max(0, Number(animation.currentTime) - 16);
  strips.forEach(({ item, turn }, i) => {
    if (moving[i]) turn.speed = (turn.at - angleOf(item)) / 0.016;
  });
  for (const { item } of strips) item.style.animation = "none";
}
