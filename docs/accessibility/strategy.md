# Accessibility strategy

**Goal:** Everybody can finish a lesson and understand it, with whatever they see, hear, touch or press. The measure is WCAG 2.2, Level AA.

**Claim:** None yet. Automated checks find only part of the barriers, and no person has tested version 0.1 with a screen reader. We call WCAG 2.2 AA the target until the [manual checklists](manual-checklists.md) are filled in.

## How we design for it

1. **Four views of one event.** Every change is a picture, a row in a table, a line of code and a sentence. Nobody depends on the picture.
2. **Nothing depends on one sense or one way of input.** Not on color, movement, sound, a mouse or a drag.
3. **Standard elements first.** Buttons are buttons, choices are radio buttons, the settings are a `<dialog>`. ARIA is used only where HTML has no word for something, for example for tabs.
4. **The focus follows the action.** When a control disappears, the focus goes to the result that took its place ([ADR 0013](../decisions/0013-continue-at.md)).
5. **Refusals talk.** A button is never switched off without a word. It answers with the reason.
6. **The learner's settings win.** The device decides first, the setting in the app has the last word.

## What is built

| Need | Solution |
| --- | --- |
| Screen reader | Landmarks, one `h1` for a page, focus on the heading after navigation, names for all controls, a caption that announces each change, a transcript, pictures described by their state |
| Keyboard only | Skip link, visible focus, logical order, arrow keys for radio buttons, tabs and timeline, code that can be scrolled |
| Low vision | Contrast checked for every theme, three text sizes, pages that adapt to 320 pixels and to text twice as large, support for system colors |
| Color vision | A mark and a word beside every color. Paints have names |
| Sensitivity to movement | Reduced and no movement, from the device or chosen here. _Pause movement_ wherever a car drives. Nothing flashes |
| Motor impairment | Targets of at least 24 pixels, usually 38 to 44. No dragging is needed, because the timeline has buttons |
| Learning difficulties | Short sentences, one action at a time, no time limits, the same place for the same things, progress that is saved |
| Other languages | Language and direction of every page and of code inside it, numbers and plural forms of the language |

## Criteria and evidence

WCAG 2.2 has 55 criteria at Levels A and AA.

- **Test:** checked in every build
- **Script:** checked once with a script, on December 20, 2026
- **Code:** we read the code
- **Open:** a person has to judge it

| WCAG 2.2 | What we did | Evidence |
| --- | --- | --- |
| 1.1.1 Text alternatives | Pictures describe the state they show. Decoration is hidden | Test (axe). **Open:** Are the descriptions helpful? |
| 1.3.1, 1.3.2 Structure and order | Headings, lists, tables with headers, groups with names. The order in the code is the order on the screen | Test (axe, roles used in all journeys) |
| 1.3.3 Instructions | Texts name a button by its label, not by its place or color | Code |
| 1.3.4 Orientation | Works upright and sideways | Script (axe) |
| 1.4.1 Color | Changed values have a mark and a word, answers have a symbol and a word | Script (pictures with simulated color blindness) |
| 1.4.3, 1.4.11 Contrast | 60 pairs of colors in each theme | Test (calculation and axe) |
| 1.4.4 Text size | Text twice as large on a 390 pixel phone, nothing is cut off, in _Real life_ and _Developer_. Code on buttons wraps at its brackets and dots | Test, three browsers |
| 1.4.5 Images of text | There are none | Code |
| 1.4.10 Reflow | 320 pixels without scrolling sideways. Only code scrolls in its own area. A state table whose columns do not fit gives each object a table of its own ([ADR 0020](../decisions/0020-state-table-layout.md)). In both modes | Test, three browsers |
| 1.4.12 Text spacing | With the values of the criterion and extra-large text, in both modes | Test, three browsers |
| 1.4.13 Content on hover | Only tooltips of the browser. They repeat the name of an icon button | Code |
| 2.1.1, 2.1.2 Keyboard, no trap | The whole lesson without a pointer | Test, three browsers |
| 2.1.4 Shortcuts | There are no shortcuts with single keys | Code |
| 2.2.2 Pause, stop, hide | Cars can be paused on the start page and in the lesson. Other movement ends within five seconds | Test, three browsers |
| 2.3.1 Flashes | Nothing flashes | Code |
| 2.4.1, 2.4.2, 2.4.5 Skip, titles, several ways | Skip link, a title for each step, navigation and roadmap | Test |
| 2.4.4, 2.4.6 Links, headings, labels | Links name their target, headings name their content. A source names its section too, so that two links of the list never share a name | Test for the sources. **Open:** Are they clear to a newcomer? |
| 2.4.3, 2.4.7 Focus order and visibility | The focus follows the action. Every stop shows an outline of 3 pixels | Test, three browsers |
| 2.4.11 Focus not covered | 2,274 stops in four widths and two languages. None was covered or out of view | Script |
| 2.5.1, 2.5.2, 2.5.4 Gestures, cancelling, motion | One finger is enough, buttons act on release, the device never has to be moved | Code |
| 2.5.3 Label in name | The visible text is part of the name | Test (axe) |
| 2.5.7 Dragging | The timeline also has buttons and arrow keys | Test |
| 2.5.8 Target size | The same 2,274 stops. None was smaller than 24 by 24 pixels, except links inside a sentence | Test (axe) and script |
| 3.1.1, 3.1.2 Language | `lang` and `dir` on the page, on names of languages and on English terms in headings | Test. **Open:** Do Arabic voices cope with English terms inside a sentence? |
| 3.2.1 to 3.2.4 Predictable | Nothing navigates on focus or while somebody chooses. Navigation and names are the same on all pages | Code |
| 3.3.1, 3.3.2, 3.3.3 Errors and labels | Before the quiz is checked, it says which questions are still open. Every group of answers has its question as a label | Test |
| 4.1.2, 4.1.3 Names, status | Roles and states of standard elements. Changes are announced without moving the focus | Test (axe). **Open:** Real screen readers |

The other 12 criteria have nothing to apply to yet:

- **Audio and video:** 1.2.1 to 1.2.5, 1.4.2
- **Time limits:** 2.2.1
- **Personal data, orders, login:** 1.3.5, 3.3.4, 3.3.7, 3.3.8
- **Help that appears on several pages:** 3.2.6

## What the automated checks do

| Check | Where |
| --- | --- |
| axe-core with the rules for WCAG 2.0 to 2.2, A and AA, and its good practices, on 12 pages in both languages and themes, and after the actions that reveal something new | [`accessibility.spec.ts`](../../tests/e2e/accessibility.spec.ts) |
| The complete lesson by keyboard, with a visible focus at each stop | [`keyboard.spec.ts`](../../tests/e2e/keyboard.spec.ts) |
| Animation reduced, off and paused | [`preferences.spec.ts`](../../tests/e2e/preferences.spec.ts) |
| Contrast of every theme, colors of the system | [`themes.test.ts`](../../packages/design-tokens/test/themes.test.ts), [`forced-colors.spec.ts`](../../tests/visual/forced-colors.spec.ts) |
| Accessibility rules for JSX while writing | [`eslint.config.js`](../../eslint.config.js) |

Component tests find controls only by their role and name. If a control loses its name, the test fails.

## What nobody has checked yet

- NVDA, VoiceOver and TalkBack with a person who uses them
- High contrast on Windows. System colors were checked in Firefox with a light palette on macOS
- Voice control and switch control
- Whether the explanations are easy enough for people with learning difficulties

## Rules for later parts

| Part | Rule |
| --- | --- |
| 3D scenes, canvas | Everything in them also exists as HTML: a list of objects, their state and the same actions |
| Diagrams | Each diagram has a text version with the same relationships and can be edited without dragging |
| Code editor | A plain text field can replace it. The Tab key must always be able to leave it |
| Drag and drop | Every drag has a pair of buttons |
| Sound, narration | Off by default, with captions and a transcript |
| Time limits in exams | The learner can extend them |

## When something is reported

A barrier that stops somebody from finishing a lesson counts as a critical defect. It is repaired before new features, gets a test where that is possible, and is listed in the [changelog](../../CHANGELOG.md).
