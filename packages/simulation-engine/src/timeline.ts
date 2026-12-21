import type { SimulationEngine } from './engine.ts';

export interface TimelineStep<State, Command, Outcome> {
  readonly index: number;
  /** `null` only for step 0, the state before anything has happened. */
  readonly command: Command | null;
  readonly outcome: Outcome | null;
  readonly state: State;
}

/**
 * An immutable recording of a simulation, with a cursor for time travel.
 *
 * Every step keeps the complete state it produced (the Memento pattern), so moving through
 * history only moves the cursor. Nothing is ever undone by running an inverse operation, which is
 * why stepping back and forth any number of times cannot accumulate incorrect state.
 */
export class Timeline<State, Command, Outcome> {
  readonly #engine: SimulationEngine<State, Command, Outcome>;
  readonly steps: readonly TimelineStep<State, Command, Outcome>[];
  readonly cursor: number;

  private constructor(
    engine: SimulationEngine<State, Command, Outcome>,
    steps: readonly TimelineStep<State, Command, Outcome>[],
    cursor: number,
  ) {
    this.#engine = engine;
    this.steps = steps;
    this.cursor = cursor;
  }

  static begin<State, Command, Outcome>(
    engine: SimulationEngine<State, Command, Outcome>,
  ): Timeline<State, Command, Outcome> {
    const origin = { index: 0, command: null, outcome: null, state: engine.initialState };
    return new Timeline<State, Command, Outcome>(engine, [origin], 0);
  }

  /** Rebuilds a timeline from its commands. This is how saved sessions are restored. */
  static replay<State, Command, Outcome>(
    engine: SimulationEngine<State, Command, Outcome>,
    commands: readonly Command[],
    cursor: number = commands.length,
  ): Timeline<State, Command, Outcome> {
    const timeline = commands.reduce(
      (recording, command) => recording.dispatch(command),
      Timeline.begin(engine),
    );
    return timeline.seek(cursor);
  }

  get current(): TimelineStep<State, Command, Outcome> {
    const step = this.steps[this.cursor];
    if (!step) throw new RangeError(`Timeline cursor ${this.cursor} is out of range`);
    return step;
  }

  get lastIndex(): number {
    return this.steps.length - 1;
  }

  get isAtStart(): boolean {
    return this.cursor === 0;
  }

  get isAtEnd(): boolean {
    return this.cursor === this.lastIndex;
  }

  get commands(): readonly Command[] {
    return this.steps.flatMap((step) => (step.command === null ? [] : [step.command]));
  }

  /**
   * Executes a command from the current position. If the cursor is in the past, the steps after it
   * are replaced, exactly as typing after an undo replaces what could have been redone.
   */
  dispatch(command: Command): Timeline<State, Command, Outcome> {
    const { state, outcome } = this.#engine.execute(this.current.state, command);
    const kept = this.steps.slice(0, this.cursor + 1);
    const step = { index: kept.length, command, outcome, state };
    return new Timeline(this.#engine, [...kept, step], step.index);
  }

  /** Moves the cursor, clamping to the recorded range. */
  seek(index: number): Timeline<State, Command, Outcome> {
    const target = Number.isFinite(index) ? Math.trunc(index) : 0;
    const cursor = Math.min(Math.max(target, 0), this.lastIndex);
    return cursor === this.cursor ? this : new Timeline(this.#engine, this.steps, cursor);
  }

  next(): Timeline<State, Command, Outcome> {
    return this.seek(this.cursor + 1);
  }

  previous(): Timeline<State, Command, Outcome> {
    return this.seek(this.cursor - 1);
  }

  rewind(): Timeline<State, Command, Outcome> {
    return this.seek(0);
  }
}
