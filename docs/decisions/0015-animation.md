# 0015: SVG and CSS first, a spring of our own on the start page, Motion only in lessons

Accepted, 2026-12-20. Replaces [0006](0006-animation.md).

## Context

[0006](0006-animation.md) chose Motion for springs and for objects that appear and leave. In version 0.1 the start page loaded Motion for one driving car, and its scripts used 194 of the 200 KiB that the specification allows. Two defects appeared later. When the file with the features of Motion did not arrive, a new car stayed invisible. An object that left the stage made the browser report a violation of the content security policy.

## Decision

| Movement | Tool |
| --- | --- |
| Drawing, assembling, fades, the steps of a transaction | CSS keyframes, started by the recorded step |
| The car on the start page: speed, and the nose dipping when it brakes | `Spring` in [`spring.ts`](../../apps/web/src/features/visualizer/spring.ts) and one frame loop in [`useDrive.ts`](../../apps/web/src/features/cars/useDrive.ts) |
| Objects that appear and leave inside a lesson | Motion (`LazyMotion` with `domAnimation`), in the file of the lesson |
| Pictures | SVG, drawn for this project |

- The features of Motion arrive with the lesson that needs them, not as a file of their own. A lesson either works completely or shows its error page with a button to reload it.
- The content security policy allows one inline style element: an empty one. Motion adds an empty `<style>` while an object leaves and fills it through the CSSOM, which the policy does not restrict. Every other inline style stays blocked.
- One element is moved by one tool. Three.js and React Flow come with the phases that need them. GSAP is not planned.

## Alternatives

- **Motion on the start page, as before.** About 37 KiB of scripts for one spring.
- **No Motion at all.** Objects that leave would need a presence component of our own. Motion does that well, and inside a lesson the budget has room for it.
- **`'unsafe-inline'` for styles.** Would allow every injected style, not one empty element.

## Consequences

- Scripts of the start page went from 194.1 to about 158 KiB, measured by `pnpm budget` ([results](../performance/budgets-and-results.md)).
- The file of the car lesson is larger, because the features of Motion are in it, and the total is the same as before.
- Our spring needs its own tests. Before the switch, the movement of the car was sampled with both implementations on the same commands, and the curves were the same.
