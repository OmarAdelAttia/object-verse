# 0003: A simulation without React that every view reads

Accepted, 2026-12-19

## Context

The same event has to appear as an animation, as a still picture, as a table, as code and as a sentence. If each of them kept its own state, they would contradict each other sooner or later. In a lesson about state, that would be the worst possible mistake.

## Decision

`packages/simulation-engine` holds the rules. An engine is a pure function: state and command in, new state and outcome out.

```ts
interface SimulationEngine<State, Command, Outcome> {
  readonly initialState: State;
  execute(state: State, command: Command): { state: State; outcome: Outcome };
}
```

- The car is a class with private fields. It checks its own rules and returns a reason when it refuses.
- The outcome lists exactly which fields of which car changed. All views are drawn from state and outcome.
- The sentence about an event is also made here, as a message id with values. The app only translates it.
- No random numbers, no clock, no browser. The same commands always give the same result.

## Alternatives

- **State inside React components.** Quick to write, but not testable without a browser and not reusable for 3D.
- **A state machine library.** Cars with speed and fuel have a few rules and many values. Plain classes read better, and here they are also the subject of the lesson.

## Consequences

- The rules are tested in milliseconds, including long sequences of pseudo-random commands.
- Screen reader users get the same facts as everybody else, because the sentence comes from the simulation and not from the picture.
- Object City can draw the same cars in 3D without new rules.
- Animations never decide anything. They always follow a state that already exists.
