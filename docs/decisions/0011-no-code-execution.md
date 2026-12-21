# 0011: Simulated code, proven against real programs

Accepted, 2026-12-19

## Context

The lesson shows code that "runs" when a learner presses a button. Really running Python would need a server with isolation or a large download. The brief forbids running untrusted code in the main server and forbids presenting a simulation as real execution.

## Decision

- The buttons drive the simulation. A `LanguageAdapter` writes the statement that corresponds to each command.
- The _Code_ tab says that this is a simulation.
- Complete programs are shown with the output that they printed when they were really run.
- Two kinds of tests keep the promise. One runs every example program with Python and Node and compares the output. The other feeds the same sequences of calls to the Python class, to the TypeScript class and to the engine and compares every state.

## Alternatives

- **Pyodide (Python in the browser).** Genuine execution, but many megabytes for a lesson in which nobody writes code.
- **A server that runs code.** Needs a security design first. Planned for phase 8.

## Consequences

- The code on the screen and the picture cannot drift apart without a failing test.
- Learners cannot change the code yet.
- The syntax colors come from a small tokenizer of our own, about 60 lines. It knows only what the examples use. An editor replaces it in phase 3.
