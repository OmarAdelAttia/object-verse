# 0006: SVG and CSS first, Motion for springs, no 3D yet

Replaced by [0015](0015-animation.md) on 2026-12-20. Accepted, 2026-12-19

## Context

The brief names Motion, GSAP, Three.js and React Flow, and asks to load expensive libraries only when they are needed. The first lesson has a budget of 150 KiB of scripts. Several libraries must never control the same element.

## Decision

| Movement | Tool |
| --- | --- |
| Drawing the blueprint, assembling a car, fades | CSS keyframes |
| Springs, nose of the car dipping, appearing and leaving | Motion, loaded in its small form (`LazyMotion`) |
| Driving: road, wheels, skyline | One frame loop that writes CSS variables and runs only while a car moves |
| Pictures | SVG, drawn for this project |

One element is moved by one tool. Three.js comes with Object City in phase 5 and React Flow with the diagrams in phase 3. GSAP is not planned, because nothing so far needs it.

## Alternatives

- **3D from the start.** Impressive, but several hundred KiB before the first lesson, and no gain for the question "what happens to the other car?".
- **Video or Lottie.** Cannot react to the learner and cannot be translated.

## Consequences

- The pictures scale to any size, follow the theme and can be read by a screen reader.
- A parked or paused car needs no processor time. A test counts the frames.
- The car is seen from the side only. A view from all sides has to wait for phase 5.
