/** Short enough that a stiff spring stays stable on a slow screen too. */
const LONGEST_STEP = 1 / 240;
/** Below this distance and speed nobody sees a difference. */
const STILL = 0.005;

/**
 * A weight of 1 on a damped spring, pulled towards `target`.
 *
 * Pure arithmetic: it knows no clock and no page. Whoever draws says how much time has passed.
 */
export class Spring {
  target: number;
  #position: number;
  #velocity = 0;
  readonly #stiffness: number;
  readonly #damping: number;

  constructor(stiffness: number, damping: number, position = 0) {
    this.#stiffness = stiffness;
    this.#damping = damping;
    this.#position = position;
    this.target = position;
  }

  get position(): number {
    return this.#position;
  }

  get isStill(): boolean {
    return Math.abs(this.target - this.#position) < STILL && Math.abs(this.#velocity) < STILL;
  }

  advance(seconds: number): void {
    // A pause between two frames is cut into equal small steps, so the movement looks the same at
    // 30 and at 120 frames per second.
    const steps = Math.ceil(seconds / LONGEST_STEP);
    const step = seconds / steps;
    for (let count = 0; count < steps; count++) {
      const pull = this.#stiffness * (this.target - this.#position);
      this.#velocity += (pull - this.#damping * this.#velocity) * step;
      this.#position += this.#velocity * step;
    }
  }

  jumpTo(position: number): void {
    this.target = position;
    this.#position = position;
    this.#velocity = 0;
  }
}
