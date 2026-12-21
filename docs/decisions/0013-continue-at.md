# 0013: Focus and view continue where the action had its effect

Accepted, 2026-12-20

## Context

Several buttons disappear when they are pressed, for example "Start Car A and see". The focus then fell back to the top of the document. Keyboard users had to start again, and screen readers went silent. On a phone, the explanation appeared while the cars were still below the edge of the screen. The learner read about something they could not see.

## Decision

If a control is replaced by its result, the focus moves to that result. In layouts with one column, the result also moves to the top, so that the workshop below it is visible. A small hook, `useContinueAt`, does both.

Three limits keep this predictable:

- It happens only as a direct consequence of an action, and never when a page opens.
- Controls that stay on the screen keep the focus. Pressing "Accelerate" five times works.
- The announcement of an event never moves the focus.

## Alternatives

- **Leaving the button there, disabled.** A dead button still has to be explained, and the explanation would still be out of sight on a phone.
- **Scrolling only.** Helps people who see the screen and nobody else.

## Consequences

- One rule for prediction, quiz, example run, removed cars and dismissed notices.
- Every new control that disappears needs this rule. The keyboard test notices if it is missing in the main journey.
