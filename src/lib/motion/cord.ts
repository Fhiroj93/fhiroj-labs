interface Point {
  x: number;
  y: number;
}

const STEP = 1 / 120;
const GRAVITY = 2600;
const ROUNDS = 14;
const DRAG = Math.exp(-2.2 * STEP);

/** A cord as a chain of points that remember where they were (Verlet integration). Both ends are held. */
export class Cord {
  private readonly x: Float64Array;
  private readonly y: Float64Array;
  private readonly oldX: Float64Array;
  private readonly oldY: Float64Array;
  private left = 0;
  length = 400;
  /** It cannot hang lower than this. */
  floor = 1000;
  /** The fastest point, in pixels per second. */
  speed = 0;

  constructor(private readonly count = 24) {
    [this.x, this.y, this.oldX, this.oldY] = Array.from({ length: 4 }, () => new Float64Array(count));
  }

  /** Lays the cord down between two points and lets it settle before anybody sees it. */
  lay(from: Point, to: Point) {
    for (let i = 0; i < this.count; i++) {
      const way = i / (this.count - 1);
      this.x[i] = this.oldX[i] = from.x + (to.x - from.x) * way;
      this.y[i] = this.oldY[i] = from.y + (to.y - from.y) * way + Math.sin(way * Math.PI) * 60;
    }
    this.step(3, from, to);
  }

  step(seconds: number, from: Point, to: Point) {
    const { x, y, oldX, oldY, count } = this;
    const rest = this.length / (count - 1);
    this.left += seconds;
    for (; this.left >= STEP; this.left -= STEP) {
      let fastest = 0;
      for (let i = 1; i < count - 1; i++) {
        const [moveX, moveY] = [(x[i] - oldX[i]) * DRAG, (y[i] - oldY[i]) * DRAG];
        [oldX[i], oldY[i]] = [x[i], y[i]];
        x[i] += moveX;
        y[i] += moveY + GRAVITY * STEP * STEP;
      }
      for (let round = 0; round < ROUNDS; round++) {
        [x[0], y[0], x[count - 1], y[count - 1]] = [from.x, from.y, to.x, to.y];
        for (let i = 0; i < count - 1; i++) this.link(i, i + 1, rest, 0.5);
        // A thick cord does not bend sharply: points two apart keep some distance.
        for (let i = 0; i < count - 2; i++) if (Math.hypot(x[i + 2] - x[i], y[i + 2] - y[i]) < rest * 1.86) this.link(i, i + 2, rest * 1.86, 0.2);
      }
      [x[0], y[0], x[count - 1], y[count - 1]] = [from.x, from.y, to.x, to.y];
      for (let i = 1; i < count - 1; i++) {
        if (y[i] > this.floor) {
          y[i] = this.floor;
          oldX[i] = x[i] - (x[i] - oldX[i]) * 0.4;
        }
        fastest = Math.max(fastest, Math.hypot(x[i] - oldX[i], y[i] - oldY[i]));
      }
      this.speed = fastest / STEP;
    }
  }

  private link(a: number, b: number, rest: number, strength: number) {
    const { x, y } = this;
    const [dx, dy] = [x[b] - x[a], y[b] - y[a]];
    const distance = Math.hypot(dx, dy) || 0.001;
    const pull = ((distance - rest) / distance) * strength;
    x[a] += dx * pull;
    y[a] += dy * pull;
    x[b] -= dx * pull;
    y[b] -= dy * pull;
  }

  /** A smooth SVG path through the points (Catmull-Rom curves written as Bézier curves). */
  path(): string {
    const { x, y, count } = this;
    const near = (value: number) => Math.round(value * 10) / 10;
    let path = `M${near(x[0])} ${near(y[0])}`;
    for (let i = 0; i < count - 1; i++) {
      const [before, after] = [Math.max(0, i - 1), Math.min(count - 1, i + 2)];
      path += `C${near(x[i] + (x[i + 1] - x[before]) / 6)} ${near(y[i] + (y[i + 1] - y[before]) / 6)} ${near(x[i + 1] - (x[after] - x[i]) / 6)} ${near(y[i + 1] - (y[after] - y[i]) / 6)} ${near(x[i + 1])} ${near(y[i + 1])}`;
    }
    return path;
  }
}
