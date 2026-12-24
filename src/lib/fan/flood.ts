import { fields } from "./print";

const DEGREES = 180 / Math.PI;
const SWING = "linear(0, 0.013, 0.05, 0.106, 0.178, 0.262, 0.353, 0.448, 0.543, 0.634, 0.718, 0.793, 0.858, 0.912, 0.956, 0.989, 1.013, 1.028, 1.036, 1.039, 1.037, 1.032, 1.026, 1.019, 1.013, 1.008, 1.004, 1.001, 1)";
const GROW = "cubic-bezier(0.68, 0, 0.12, 1)";
const TIME = 780;

/** Where the strip is: the rivet on the screen, and the size and angle of the strip. */
export interface Pose {
  x: number;
  y: number;
  length: number;
  width: number;
  angle: number;
  scale: number;
}

interface Box {
  x: number;
  y: number;
  along: number;
  across: number;
}

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

/**
 * Turns a strip into a page without a cut. The three colours and the name of the strip fly, as one piece, to the
 * three fields and the name of the scene. Then the page jumps there, which nobody can see, and the pieces go away.
 *
 * `upright` is the angle at the end: 0 on wide screens, where the bands stand at the right, 90 on tall ones, where
 * they lie at the bottom.
 */
export async function flood(strip: HTMLElement, pose: Pose, scene: HTMLElement, upright: 0 | 90) {
  const { length, width, scale } = pose;
  const turned = pose.angle / DEGREES;
  const sceneTop = scene.getBoundingClientRect().top;

  // On the strip, measured from its tip.
  const from = {
    field: { x: (fields.large * length) / 2, y: width / 2, along: fields.large * length, across: width },
    second: { x: ((fields.large + fields.small) * length) / 2, y: width / 2, along: (fields.small - fields.large) * length, across: width },
    third: { x: ((fields.small + fields.last) * length) / 2, y: width / 2, along: (fields.last - fields.small) * length, across: width },
  } satisfies Record<string, Box>;
  const name = strip.querySelector<SVGElement>("[data-name]")!;
  const nameStyle = getComputedStyle(name);
  const [nameWidth, nameHeight] = [Number.parseFloat(nameStyle.width), Number.parseFloat(nameStyle.height)];
  const nameBox: Box = { x: Number.parseFloat(nameStyle.left) + nameWidth / 2, y: Number.parseFloat(nameStyle.top) + nameHeight / 2, along: nameWidth, across: nameHeight };

  /** The place of a part of the scene once the page has jumped to it. */
  const target = (part: string) => {
    const box = scene.querySelector(`[data-part="${part}"]`)!.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top - sceneTop + box.height / 2, wide: box.width, high: box.height };
  };

  // Everything hangs on one frame that turns and travels with the middle of the large field.
  const layer = document.createElement("div");
  layer.className = "flood";
  const frame = layer.appendChild(document.createElement("div"));
  document.body.append(layer);
  const home = target("field");
  const [localX, localY] = [(from.field.x - length) * scale, (from.field.y - width / 2) * scale];
  const start = { x: pose.x + localX * Math.cos(turned) - localY * Math.sin(turned), y: pose.y + localX * Math.sin(turned) + localY * Math.cos(turned) };
  frame.style.translate = `${home.x}px ${home.y}px`;
  frame.style.rotate = `${upright}deg`;

  const playing = [
    frame.animate({ translate: [`${start.x}px ${start.y}px`, `${home.x}px ${home.y}px`] }, { duration: TIME, easing: GROW, fill: "backwards" }),
    frame.animate({ rotate: [`${pose.angle}deg`, `${upright}deg`] }, { duration: TIME * 0.86, easing: SWING, fill: "backwards" }),
  ];

  const add = (element: Element & ElementCSSInlineStyle, box: Box, part: string, staysLevel: boolean) => {
    const end = target(part);
    const [dx, dy] = [end.x - home.x, end.y - home.y];
    // In a frame that ends upright, "along the strip" is down the page.
    const [x, y] = upright ? [dy, -dx] : [dx, dy];
    const [along, across] = upright && !staysLevel ? [end.high, end.wide] : [end.wide, end.high];
    Object.assign(element.style, { position: "absolute", width: `${along}px`, height: `${across}px`, left: `${-along / 2}px`, top: `${-across / 2}px`, translate: `${x}px ${y}px`, rotate: staysLevel ? `${-upright}deg` : "0deg" });
    frame.append(element);
    playing.push(
      element.animate(
        {
          translate: [`${(box.x - from.field.x) * scale}px ${(box.y - from.field.y) * scale}px`, `${x}px ${y}px`],
          scale: [`${(box.along * scale) / along} ${(box.across * scale) / across}`, "1 1"],
          rotate: ["0deg", staysLevel ? `${-upright}deg` : "0deg"],
        },
        { duration: TIME, easing: GROW, fill: "backwards" },
      ),
    );
  };

  for (const part of ["third", "second", "field"] as const) {
    const quad = document.createElement("i");
    const paint = getComputedStyle(scene.querySelector(`[data-part="${part}"]`)!).backgroundColor;
    quad.style.background = paint;
    add(quad, from[part], part, false);
    // Most scenes have the colour of their strip. Where the ground is another one, it changes on the way.
    if (part === "field") playing.push(quad.animate({ backgroundColor: [getComputedStyle(strip).getPropertyValue("--field"), paint] }, { duration: TIME, easing: "ease-in", fill: "backwards" }));
  }
  const word = name.cloneNode(true) as SVGElement;
  word.style.color = getComputedStyle(name).color;
  add(word, nameBox, "mark", true);

  await Promise.all(playing.map((animation) => animation.finished));
  scene.dataset.arrive = "";
  scene.scrollIntoView({ behavior: "instant", block: "start" });
  scene.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
  await nextFrame();
  await nextFrame();
  layer.remove();
}
