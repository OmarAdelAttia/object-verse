/**
 * The contract every educational simulation fulfils.
 *
 * An engine is a pure, deterministic transition function: the same state and command always
 * produce the same transition. It knows nothing about React, the DOM, time or language, which
 * is what lets one simulation drive the animated, static, text and test representations alike.
 */
export interface SimulationEngine<State, Command, Outcome> {
  readonly initialState: State;
  execute(state: State, command: Command): Transition<State, Outcome>;
}

export interface Transition<State, Outcome> {
  readonly state: State;
  readonly outcome: Outcome;
}
