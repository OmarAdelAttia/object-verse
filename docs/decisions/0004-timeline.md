# 0004: Complete snapshots for time travel, commands for saving

Accepted, 2026-12-19

## Context

Learners move back and forth through what they did. Moving must never create a state that did not exist, however often they do it. The recording also has to survive a reload.

## Decision

**In memory:** `Timeline` stores the complete state after every command (Memento). Moving only changes the position. A timeline is never modified. Each operation returns a new one.

**On the device:** Only the commands and the position are saved. When the page opens, the engine runs the commands again.

A new action in the past replaces the future, as in every editor with undo.

## Alternatives

- **Undo functions for each command.** Every command would need an exact opposite. One mistake, and the states drift apart.
- **Saving the snapshots.** Larger, and old snapshots would freeze old rules. A damaged snapshot could also contain an impossible car.

## Consequences

- Going back is exact by construction. A test visits the same positions many times and compares the objects.
- Memory grows with every step. With four small cars that does not matter. A simulation with large states would need a different plan.
- Saved commands are checked one by one when they are read. If one is invalid, the recording is dropped and the answers are kept.
- If the rules of the car ever change, an old recording may end differently. Raise `VERSION` in `progressRepository.ts` in that case.
