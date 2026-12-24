import { onFrame, prefersCalm } from "@/lib/motion/ticker";
import { flood } from "./flood";
import { watchHand } from "./hand";
import { anglesFor, focusAt, middleOf, stripAt, weightsFor, type Spread } from "./spread";
import { stripsOf, takeOver, type Strip } from "./strips";

const DEGREES = 180 / Math.PI;
/** How much a raised strip grows. Seen from the rivet, it comes towards you. */
const RISE = 0.045;
/** Paper has a thickness: strips of a closed fan never lie exactly on each other. */
const SHEET = 0.22;
/** Seconds a thumb needs from the first strip to the last. */
const RIFFLE = 1.3;
/** Pixels that a number from the finder needs above its strip. */
const BADGE = 24;

const between = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));
const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * The fan in the hand of the visitor. The style sheet opens the fan and holds it open, so the page works without
 * this class. It takes over at the first touch and gives every strip a spring of its own.
 */
export class FanStage {
  private readonly fan: HTMLElement;
  private readonly rivet: HTMLElement | null;
  private readonly strips: Strip[];
  private readonly says: HTMLElement[];
  private readonly listeners = new AbortController();
  private stopFrames = () => {};
  private stopRiffle = () => {};
  private spread!: Spread;
  private length = 0;
  private width = 0;
  private wanted: readonly number[] = [];
  private focus: number | null = null;
  /** The strip that is up. 0 is nobody. */
  private active = 0;
  /** 1 is open, 0 is folded up. */
  private open = 1;
  /** On a phone the fan steps back when the finder needs the space above it. 1 is its full size. */
  private size = 1;
  private hasTakenOver = false;
  private isBusy = false;

  constructor(private readonly hero: HTMLElement) {
    this.fan = hero.querySelector<HTMLElement>("[data-fan]")!;
    this.rivet = this.fan.querySelector("[data-rivet]");
    this.says = [...hero.querySelectorAll<HTMLElement>("[data-says]")];
    this.strips = stripsOf(this.fan);
    this.measure();
    this.listen();
    if (scrollY > 0) this.fold();
    else void this.riffle();
  }

  destroy() {
    this.listeners.abort();
    this.stopRiffle();
    this.stopFrames();
  }

  /** Raises the strips that answer a question, in the order to use them. An empty list puts all of them back. */
  show(wanted: readonly number[]) {
    this.wanted = wanted;
    this.spread = { ...this.spread, weights: weightsFor(this.strips.length - 1, wanted) };
    this.hero.toggleAttribute("data-answer", wanted.length > 0);
    this.strips.forEach(({ item, badge }, i) => {
      const place = wanted.indexOf(i);
      item.toggleAttribute("data-wanted", place >= 0);
      if (badge && place >= 0) badge.textContent = String(place + 1);
    });
    this.point(null);
    // The list of answers is on the page one frame later.
    requestAnimationFrame(this.makeRoom);
  }

  private readonly makeRoom = () => {
    const list = this.hero.querySelector("[data-list] ol");
    const isTall = this.spread.from > 0;
    const room = this.fan.getBoundingClientRect().top - (list?.getBoundingClientRect().bottom ?? 0) - BADGE;
    this.size = list && isTall ? Math.min(1, room / (this.length * (1 + RISE))) : 1;
    this.fan.style.scale = this.size.toFixed(3);
  };

  private listen() {
    const { signal } = this.listeners;
    const { hero, fan } = this;
    const hand = watchHand(hero, fan, { aim: this.aim, leave: () => this.point(null) }, signal);
    fan.addEventListener("focusin", ({ target }) => (target as Element).matches(":focus-visible") && this.point(middleOf(this.indexOf(target))), { signal });
    fan.addEventListener("focusout", () => hand.isPressing() || this.point(null), { signal });
    fan.addEventListener("keydown", this.onKey, { signal });
    fan.addEventListener("click", this.onClick, { signal });
    addEventListener("scroll", this.fold, { signal, passive: true });
    addEventListener(
      "resize",
      () => {
        this.measure();
        this.makeRoom();
        if (this.hasTakenOver) this.settle(true);
      },
      { signal },
    );
  }

  private indexOf(target: EventTarget | null) {
    return this.strips.findIndex(({ link }) => link.contains(target as Node));
  }

  private measure() {
    const style = getComputedStyle(this.fan);
    const read = (name: string) => Number.parseFloat(style.getPropertyValue(name));
    const [cover] = this.strips;
    this.width = cover.item.offsetHeight;
    this.length = Number.parseFloat(getComputedStyle(cover.item).transformOrigin);
    this.spread = { from: read("--from"), to: read("--to"), pull: read("--pull"), weights: weightsFor(this.strips.length - 1, this.wanted) };
  }

  /** Finds the strip under the pointer. */
  private readonly aim = ({ clientX, clientY }: PointerEvent, isFinger: boolean) => {
    const { left, top } = this.fan.getBoundingClientRect();
    const [x, y] = [left - clientX, top - clientY];
    const reach = Math.hypot(x, y) / this.size;
    if (!isFinger && (reach > this.length * 1.05 || reach < this.length * 0.09)) return this.point(null);
    // A strip has a width, so its edge is ahead of the line through its middle.
    const ahead = Math.asin(Math.min(1, this.width / 2 / reach)) * DEGREES;
    const angle = Math.atan2(y, x) * DEGREES - ahead;
    const { from, to } = this.spread;
    this.point(focusAt(this.spread, isFinger ? between(angle, from + 0.5, to - 0.5) : angle));
  };

  private point(focus: number | null) {
    this.stopRiffle();
    if (this.isBusy || this.open < 0.9) focus = null;
    if (focus === null && this.focus === null && !this.active && !this.wanted.length && !this.hasTakenOver) return;
    this.focus = focus;
    const active = focus === null || focus < 0 ? 0 : stripAt(focus, this.strips.length - 1);
    if (active !== this.active) {
      this.active = active;
      this.strips.forEach(({ item }, i) => item.toggleAttribute("data-up", i > 0 && i === active));
      this.says.forEach((line, i) => line.toggleAttribute("data-on", i + 1 === active));
      this.hero.toggleAttribute("data-up", active > 0);
    }
    this.settle();
  }

  /** Once, after the fan has opened, a thumb runs along the strips. So everybody sees that they move. */
  private async riffle() {
    const [opening] = this.strips.at(-1)!.item.getAnimations();
    await opening?.finished.catch(() => {});
    if (this.hasTakenOver || this.listeners.signal.aborted || prefersCalm()) return;
    let time = 0;
    this.stopRiffle = onFrame((seconds) => {
      time += seconds;
      const way = time / RIFFLE;
      this.focus = way < 1 ? smooth(way) * (this.strips.length - 1) : null;
      this.settle();
      return way < 1;
    });
  }

  /** The page scrolls away: the fan folds up under its cover. It opens again when you come back. */
  private readonly fold = () => {
    const open = 1 - smooth(between((scrollY / this.hero.offsetHeight - 0.1) / 0.62, 0, 1));
    if (open === this.open) return;
    this.open = open;
    this.point(open < 0.9 ? null : this.focus);
  };

  /** Gives every strip its new goal. The nearer to the pointer, the quicker it follows. */
  private settle(atOnce = false) {
    if (!this.hasTakenOver) takeOver(this.strips);
    this.hasTakenOver = true;
    const { from } = this.spread;
    const angles = anglesFor(this.spread, this.focus);
    this.strips.forEach(({ turn, lift }, i) => {
      turn.goal = from + Math.max((angles[i] - from) * this.open, i * SHEET);
      turn.pull = 250 - 15 * Math.abs(i - (this.active || 0));
      lift.goal = !i || this.open < 0.9 ? 0 : i === this.active ? 1 : this.wanted.includes(i) ? (this.active ? 0.5 : 1) : 0;
      if (atOnce || prefersCalm()) {
        turn.jump(turn.goal);
        lift.jump(lift.goal);
      }
    });
    this.stopFrames();
    this.stopFrames = onFrame(this.frame);
  }

  private readonly frame = (seconds: number) => {
    let isMoving = false;
    this.strips.forEach(({ item, badge, turn, lift }, i) => {
      turn.step(seconds);
      lift.step(seconds);
      const before = this.strips[i - 1]?.turn;
      // Strips push each other. They never pass through.
      if (before && turn.at < before.at + SHEET * 0.8) {
        turn.at = before.at + SHEET * 0.8;
        turn.speed = Math.max(turn.speed, before.speed);
      }
      if (!turn.resting || !lift.resting) isMoving = true;
      item.style.transform = `rotate(${turn.at.toFixed(3)}deg) scale(${(1 + RISE * lift.at).toFixed(4)})`;
      if (badge && this.wanted.includes(i)) badge.style.rotate = `${(-turn.at).toFixed(2)}deg`;
    });
    if (this.rivet) this.rivet.style.rotate = `${(this.strips[5].turn.at * 1.6).toFixed(1)}deg`;
    return isMoving;
  };

  private readonly onKey = (event: KeyboardEvent) => {
    const at = this.indexOf(event.target);
    const last = this.strips.length - 1;
    const next = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: last }[event.key];
    if (next === undefined || at < 0) return;
    event.preventDefault();
    this.strips[between(next, 0, last)].link.focus();
  };

  private readonly onClick = (event: MouseEvent) => {
    const own = this.indexOf(event.target);
    if (own < 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    // The strip that stands up is the one people mean, also when their finger is a little beside it.
    // A click made with the keyboard has no detail and belongs to the focused link.
    const chosen = event.detail ? this.active || own : own;
    const slug = this.strips[chosen].link.hash.slice(1);
    const scene = document.getElementById(slug);
    if (!chosen || !scene || prefersCalm()) return;
    event.preventDefault();
    void this.choose(chosen, scene, slug);
  };

  /** Swings the strip upright and lets it grow until it is the page. */
  private async choose(chosen: number, scene: HTMLElement, slug: string) {
    if (this.isBusy) return;
    this.settle();
    this.isBusy = true;
    const { item, turn, lift } = this.strips[chosen];
    const { left, top } = this.fan.getBoundingClientRect();
    const isTall = this.spread.from > 0;
    const landing = flood(item, { x: left, y: top, length: this.length, width: this.width, angle: turn.at, scale: (1 + RISE * lift.at) * this.size }, scene, isTall ? 90 : 0);
    item.style.visibility = "hidden";
    // The others fold up behind it. The words about the chosen one stay until the page has changed.
    this.open = 0;
    this.focus = null;
    this.settle();
    await landing;
    history.pushState(null, "", `#${slug}`);
    item.style.visibility = "";
    this.isBusy = false;
    this.open = 1;
    this.fold();
  }
}

/** There is one fan on the page. The finder does not need to know who owns it. */
let stage: FanStage | null = null;
export const setFan = (next: FanStage | null) => void (stage = next);
export const askFan = (strips: readonly number[]) => stage?.show(strips);
