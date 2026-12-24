import { onFrame, prefersCalm } from "@/lib/motion/ticker";
import { dice, growWood, months, readRing, ringAt, TURNS } from "@/lib/wood";
import type { StartAct } from "./stage-act";

const TAU = Math.PI * 2;
const RINGS_A_SECOND = 24;
/** The colours of the wood from the heart to the living layer. */
const tones = [
  [0, 138, 61, 28],
  [0.38, 172, 92, 47],
  [0.58, 212, 160, 103],
  [0.82, 232, 200, 148],
  [1, 246, 224, 184],
];

function toneAt(part: number, dim: number) {
  const next = Math.max(1, tones.findIndex(([at]) => at >= part));
  const [a, b] = [tones[next - 1], tones[next]];
  const way = (part - a[0]) / (b[0] - a[0]);
  return `rgb(${[1, 2, 3].map((i) => Math.round((a[i] + (b[i] - a[i]) * way) * dim)).join(" ")})`;
}

/** Follows an edge all the way round. `more` moves it outwards, as a part of its own size. */
function trace(pen: CanvasRenderingContext2D, edge: Float32Array, size: number, more: (turn: number) => number = () => 1) {
  for (let turn = 0; turn <= TURNS; turn++) {
    const angle = (turn / TURNS) * TAU;
    const radius = edge[turn % TURNS] * more(turn % TURNS) * size;
    pen.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
  }
  pen.closePath();
}

/** An edge as SVG path data, in a square from -1 to 1. */
function outline(edge: Float32Array) {
  const points = Array.from({ length: TURNS / 3 }, (_, i) => {
    const angle = ((i * 3) / TURNS) * TAU;
    return `${(Math.cos(angle) * edge[i * 3]).toFixed(4)} ${(Math.sin(angle) * edge[i * 3]).toFixed(4)}`;
  });
  return `M${points.join("L")}Z`;
}

/** Paints one ring on top of the ones before: its wood, the darker late wood, the line where it ends, and fibres. */
function paintRing(pen: CanvasRenderingContext2D, edges: readonly Float32Array[], ring: number, size: number) {
  const [inner, outer] = [edges[ring], edges[ring + 1]];
  const random = dice(97 + ring);
  const between = (inside: Float32Array) => {
    pen.beginPath();
    trace(pen, outer, size);
    pen.moveTo(inside[0] * size, 0);
    trace(pen, inside, size);
  };
  between(inner);
  pen.fillStyle = toneAt(ring / (months.length - 1), months[ring] < 5 ? 0.84 : 1);
  pen.fill("evenodd");
  between(inner.map((radius, turn) => radius + (outer[turn] - radius) * 0.62));
  pen.fillStyle = "rgb(96 38 14 / 0.17)";
  pen.fill("evenodd");

  pen.beginPath();
  for (let i = 0; i < 26 + ring * 3; i++) {
    const turn = Math.floor(random() * TURNS);
    const angle = ((turn + random()) / TURNS) * TAU;
    pen.moveTo(Math.cos(angle) * inner[turn] * size, Math.sin(angle) * inner[turn] * size);
    pen.lineTo(Math.cos(angle) * outer[turn] * size, Math.sin(angle) * outer[turn] * size);
  }
  pen.strokeStyle = "rgb(96 38 14 / 0.13)";
  pen.lineWidth = size * 0.0016;
  pen.stroke();

  pen.beginPath();
  trace(pen, outer, size);
  pen.strokeStyle = "rgb(72 27 9 / 0.62)";
  pen.lineWidth = size * 0.0032;
  pen.stroke();
}

/** The living layer, the bark, and one crack where the wood has dried. */
function paintBark(pen: CanvasRenderingContext2D, rim: Float32Array, size: number) {
  const random = dice(5);
  const rough = Float32Array.from({ length: TURNS }, () => 1.045 + random() * 0.03);
  pen.beginPath();
  trace(pen, rim, size, (turn) => rough[turn]);
  pen.moveTo(rim[0] * size, 0);
  trace(pen, rim, size);
  pen.fillStyle = "#3b170b";
  pen.fill("evenodd");
  pen.beginPath();
  trace(pen, rim, size, () => 1.004);
  pen.strokeStyle = "#5e9270";
  pen.lineWidth = size * 0.011;
  pen.stroke();

  const crack = 2.1;
  const end = rim[Math.round((crack / TAU) * TURNS)] * size;
  pen.beginPath();
  pen.moveTo(Math.cos(crack) * end * 0.34, Math.sin(crack) * end * 0.34);
  pen.lineTo(Math.cos(crack - 0.012) * end * 0.7, Math.sin(crack - 0.012) * end * 0.7);
  pen.lineTo(Math.cos(crack - 0.02) * end * 1.03, Math.sin(crack - 0.02) * end * 1.03);
  pen.lineTo(Math.cos(crack + 0.018) * end * 1.03, Math.sin(crack + 0.018) * end * 1.03);
  pen.closePath();
  pen.fillStyle = "#3b170b";
  pen.fill();
}

/** A slice of wood that grows ring by ring when you arrive. Point at a ring to read it. */
export const start: StartAct = (root) => {
  const find = <T extends Element>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const [slice, canvas, mark, month, told] = [find<HTMLElement>("slice"), find<HTMLCanvasElement>("wood"), find<SVGPathElement>("ring"), find<HTMLElement>("month"), find<HTMLElement>("told")];
  const pen = canvas.getContext("2d")!;
  const edges = growWood(months);
  const listeners = new AbortController();
  const { signal } = listeners;
  const busiest = months.indexOf(Math.max(...months) as (typeof months)[number]);
  let grown = 0;
  let painted = 0;
  let read = -1;
  let stop = () => {};

  function paintUpTo(rings: number) {
    const size = canvas.width / 2;
    pen.setTransform(1, 0, 0, 1, size, size);
    for (; painted < rings; painted++) paintRing(pen, edges, painted, size);
    if (painted === months.length) paintBark(pen, edges[months.length], size);
  }
  function measure() {
    const size = Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio));
    if (size === canvas.width) return;
    canvas.width = canvas.height = size;
    painted = 0;
    paintUpTo(Math.floor(grown));
  }

  function choose(ring: number) {
    if (ring < 0 || ring === read || ring >= months.length) return;
    read = ring;
    mark.setAttribute("d", outline(edges[ring + 1]) + outline(edges[ring]));
    month.textContent = `Month ${ring + 1}`;
    told.textContent = readRing(ring);
    slice.ariaValueNow = String(ring + 1);
    slice.ariaValueText = `Month ${ring + 1}. ${readRing(ring)}`;
  }

  slice.addEventListener(
    "pointermove",
    ({ clientX, clientY }) => {
      if (grown < months.length) return;
      const { left, top, width, height } = slice.getBoundingClientRect();
      const [x, y] = [clientX - left - width / 2, clientY - top - height / 2];
      // The slice turns while the page scrolls.
      const { a, b } = new DOMMatrixReadOnly(getComputedStyle(slice).transform);
      choose(ringAt(edges, Math.atan2(y, x) - Math.atan2(b, a), Math.hypot(x, y) / (slice.offsetWidth / 2)));
    },
    { signal },
  );
  slice.addEventListener(
    "keydown",
    (event) => {
      const next = { ArrowRight: read + 1, ArrowUp: read + 1, ArrowLeft: read - 1, ArrowDown: read - 1, Home: 0, End: months.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      choose(next);
    },
    { signal },
  );
  addEventListener("resize", measure, { signal });
  measure();

  return {
    show() {
      if (grown >= months.length) return;
      const finish = () => {
        grown = months.length;
        paintUpTo(grown);
        choose(busiest);
      };
      if (prefersCalm()) return finish();
      stop = onFrame((seconds) => {
        grown += seconds * RINGS_A_SECOND;
        if (grown >= months.length) finish();
        else paintUpTo(Math.floor(grown));
        return grown < months.length;
      });
    },
    hide: () => stop(),
    destroy() {
      stop();
      listeners.abort();
    },
  };
};
