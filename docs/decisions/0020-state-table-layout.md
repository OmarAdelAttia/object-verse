# 0020: The state table measures whether its columns fit

Accepted, 2026-12-25.

## Context

The state table shows one column per object, so that equal and different values sit side by side. With three vehicles it needed 419 pixels on a phone 390 pixels wide, and the column of the truck was cut off (finding I14 of [lesson 5.1](../reviews/phase-2-inheritance-review.md)). The checkout of lesson 6.1 will show four payment methods. WCAG 1.4.10 lets a data table scroll sideways, but a cut column does not show that more follows, and a learner on a phone should not have to scroll to compare values.

How wide the columns are depends on the language, the names, the values, the text size and the font. The same three vehicles fit 390 pixels in Arabic. The cash box and the cash machine fit 390 pixels, but not 360.

## Decision

- **The columns stay as long as they fit.** The table measures them before the browser shows them, and again whenever the room or the table changes size (`ResizeObserver`).
- **When they do not fit, every object gets a small table of its own,** one below the other: the name of the object as the caption, one row per field, and values that may wrap. Each one is a real table for screen readers, and together they keep the name of the state table as a region.
- **Only the empty space after the last value may be cut off,** because no value hides there. Two pixels of that space kept the cash box and the cash machine from fitting a phone 390 pixels wide.
- **The width that the columns needed is kept,** so that they get another try once there is that much room. Another object, field, language or view tries them again at once.

## Alternatives

- **A fixed breakpoint or a container query,** by the width of the window or the number of objects. It cannot know how wide the content is, so it would separate the Arabic vehicles that fit, or keep columns that do not. A container query would also need both layouts in the page, every value twice.
- **One row per object,** the table turned around. The fields would then stand side by side, so more fields or longer values would run out of room again.
- **CSS that arranges the cells of one table as one card per object.** The page reads a table row by row, by field, so the order of reading would differ from the order that is seen.

## Consequences

- jsdom measures nothing. The unit tests give the widths themselves and replace the observer.
- Browser tests at 320 pixels and with extra large text measure the area of the state table itself, because content in an area that can be scrolled counts as fine elsewhere.
- The columns are never too wide for longer than a moment, so the test that scrolled four cars with the keyboard became a test that nothing has to be scrolled. The columns keep their stop for the keyboard for that moment.
