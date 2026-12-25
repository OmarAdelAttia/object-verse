# 0021: Arrows between the parts of a picture are measured from the page

Accepted, 2026-12-25.

## Context

The research laboratory of lesson 8.1 draws an arrow from every name to the object that it refers to. The names hang on boards and the objects stand on a shelf. Both columns stand side by side when they fit, and one above the other otherwise, by a container query in `rem`, so that they stack when the text grows. Arabic mirrors the picture, and _Developer_ uses other words than _Real life_. Where a name and an object stand therefore depends on the language, the direction, the text size, the font and the view.

The engine records which name refers to which object, and nothing about places. The lessons of module 8 that follow and the programming laboratory of phase 3 will draw such arrows too.

## Decision

- **A shared layer draws the arrows,** [`ArrowLayer`](../../apps/web/src/features/visualizer/ArrowLayer.tsx) in `features/visualizer`. A picture marks the parts that arrows connect with `data-anchor` and names each arrow by the anchors of its start and its end. The layer is an SVG that covers its positioned parent. After each layout it measures the anchors relative to the parent and draws a curve with a head for each arrow. It adds up the offsets of the layout (`offsetLeft`, `offsetTop`, `offsetWidth` and `offsetHeight`), which leave transforms out, so that an arrow points to where a part comes to rest while it still arrives. Until December 25, 2026 the layer read `getBoundingClientRect`, which includes them: a new jar arrives from half a rem above and a new board from three quarters of a rem, so their arrows stayed 8 and 12 pixels too high after the movement (N19 of the [review](../reviews/phase-2-names-and-objects-review.md)).
- **The arrows follow the layout.** Side by side, an arrow crosses the gap from the end of a name to the start of its object. One above the other, it leaves at the end of the line, runs along it and comes back to its object: on the right in English, on the left in Arabic. The picture keeps that strip free.
- **Several arrows into one object end at different heights,** in the order of their starts, so that none hides another.
- **It measures again** when the parent or an anchor changes its size (`ResizeObserver`), when the web fonts have arrived, and when the picture says that the words beside the anchors changed.
- **Screen readers do not get the arrows.** The words of the picture say where each name points, such as _Today → Jar 2_, and so do the state table, the caption and the transcript.
- **Movement follows the beats.** A new arrow is drawn from its start in one beat, with reduced movement it fades in, and without movement it is there at once. In the colors of the system its lines take `CanvasText`.

## Alternatives

- **Places computed from a fixed geometry of the picture.** They are wrong as soon as a name wraps, the text grows, or the language or the view changes, and the layout would be written down twice.
- **A library for diagrams or connectors.** React Flow lays out its nodes itself and is put off until phase 3, when diagrams are edited ([backlog](../product/backlog.md#put-off-on-purpose)). A smaller library would be a dependency for what is 200 lines of code and 61 lines of styles here.
- **Lines drawn with CSS alone,** with borders and pseudo-elements. They cannot bend from any box to any other across a grid.
- **A canvas.** It cannot be styled or animated by CSS, and it ignores the colors of the system.

## Consequences

- jsdom lays nothing out, so the tests of a stage find no arrows. [`arrowLayer.test.tsx`](../../apps/web/test/arrowLayer.test.tsx) gives the places of the layout by hand and checks both directions side by side and stacked, the heights of several arrows into one object, an arrow whose end is missing, the beat of a new one, a part that a transform still moves, the offsets through another positioned part and its border, and a part whose layout lies outside the picture. The reference pictures check the arrows in real layouts.
- A picture that uses the layer needs a positioned parent, and free room at the end of the line where its parts stack.
- Each change and each change of size costs one read of the layout.
- The offsets are whole pixels, so an arrow can end up to half a pixel beside the edge that it points to.
