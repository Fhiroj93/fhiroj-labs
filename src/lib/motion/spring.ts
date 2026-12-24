const STEP = 1 / 120;

/** A number that is pulled towards a goal like a weight on a spring. */
export class Spring {
  speed = 0;
  goal: number;

  /**
   * @param at where it starts
   * @param pull how hard the spring pulls: 60 is slow and heavy, 400 is quick
   * @param calm 1 stops without swinging back, 0.5 swings a few times
   * @param fine differences smaller than this cannot be seen
   */
  constructor(
    public at: number,
    public pull = 200,
    public calm = 0.8,
    private readonly fine = 0.01,
  ) {
    this.goal = at;
  }

  step(seconds: number) {
    const friction = 2 * this.calm * Math.sqrt(this.pull);
    // Small steps keep it stable when a frame comes late.
    for (let left = seconds; left > 1e-6; left -= STEP) {
      const time = Math.min(left, STEP);
      this.speed += ((this.goal - this.at) * this.pull - this.speed * friction) * time;
      this.at += this.speed * time;
    }
    if (this.resting) this.jump(this.goal);
  }

  get resting() {
    return Math.abs(this.goal - this.at) < this.fine && Math.abs(this.speed) < this.fine * 12;
  }

  jump(to: number) {
    this.at = this.goal = to;
    this.speed = 0;
  }
}
