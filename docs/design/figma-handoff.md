# Figma and handoff

Where the designs are, how they relate to the code, and what differs on purpose.

## Which source to use

| Question | Source |
| --- | --- |
| Which color, size or distance is right? | [`packages/design-tokens`](../../packages/design-tokens/src). Code leads |
| How does a screen look today? | The [reference pictures](../../tests/visual/baselines/linux-arm64), checked by a test after every change. The same screens drawn on a Mac are in [`darwin-arm64`](../../tests/visual/baselines/darwin-arm64) |
| How can I try a change without code? | The Figma file. Texts, colors, distances and drawings are separate layers |
| What was the first idea? | The [prototype](prototype) below |

Figma shows the result and does not decide it. A change that is accepted there has to be made in the tokens or components, and the screen is then exported again.

## The Figma file

[ObjectVerse Design](https://www.figma.com/design/J6ZONOHIQ3rdsaYXEnPNpr) belongs to the owner and is private. Ten screens were exported from the running app on December 19, 2026:

| Screen | Size | Language, theme | Frame |
| --- | --- | --- | --- |
| Start page | 1440 | English, light | [3:2](https://www.figma.com/design/J6ZONOHIQ3rdsaYXEnPNpr?node-id=3-2) |
| Start page | 1440 | Arabic, dark | [3:932](https://www.figma.com/design/J6ZONOHIQ3rdsaYXEnPNpr?node-id=3-932) |
| Start page | 390 | English, light | [3:1862](https://www.figma.com/design/J6ZONOHIQ3rdsaYXEnPNpr?node-id=3-1862) |
| Roadmap | 1440 | English, light | [3:2787](https://www.figma.com/design/J6ZONOHIQ3rdsaYXEnPNpr?node-id=3-2787) |
| Step 1, blueprint | 1440 | English, light | [3:3127](https://www.figma.com/design/J6ZONOHIQ3rdsaYXEnPNpr?node-id=3-3127) |
| Step 4, experiment | 1440 | English, light | [3:3491](https://www.figma.com/design/J6ZONOHIQ3rdsaYXEnPNpr?node-id=3-3491) |
| Step 4, experiment | 1440 | Arabic, dark | [3:4149](https://www.figma.com/design/J6ZONOHIQ3rdsaYXEnPNpr?node-id=3-4149) |
| Step 4, refused action, Developer mode | 1440 | English, dark | [3:5437](https://www.figma.com/design/J6ZONOHIQ3rdsaYXEnPNpr?node-id=3-5437) |
| Step 4, experiment | 390 | English, light | [3:4806](https://www.figma.com/design/J6ZONOHIQ3rdsaYXEnPNpr?node-id=3-4806) |
| Step 9, answers of the quiz | 390 | English, light | [3:6232](https://www.figma.com/design/J6ZONOHIQ3rdsaYXEnPNpr?node-id=3-6232) |

Compared with the real screens, 1.3 to 3.7 percent of the pixels differ clearly. Almost all of that comes from text that is drawn a little differently.

### Still to do by hand

The free Figma plan limits automatic changes, and the limit was reached before the file was tidy. A second attempt on December 21, 2026 was refused for the same reason. Figma allows 20 calls of its tools a month on the Starter plan, and the tool that edits a file counts. A Full seat on a Professional or Education plan allows up to 5,000 a day ([Figma](https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/)). The owner decides whether that is worth it. Until then these four steps take a few minutes by hand:

- Delete the five old frames `1:2`, `1:361`, `1:715`, `1:1245` and `1:1766`. They show the prototype.
- Rename the ten frames. They are all called "Container (ObjectVerse)". The table above has the names.
- In `3:932`, add the missing space in the headline after "واحدة."
- In `3:4149`, make the first paragraph and the caption narrower. They run a little too far.

### What the file does not contain

| Missing | Where it is instead |
| --- | --- |
| Tablet screens, loading, empty, error, focus and finished states, frames of the animations | [Reference pictures](design-system.md#states) and [storyboards](../animations/storyboards.md) |
| The lesson _Encapsulation_: cash box, cash machine, request slip and meter | [Reference pictures](../../tests/visual/baselines/darwin-arm64/bank-desktop.png) of the bank, the meter and five frames of the cash machine, and [storyboards 7 to 9](../animations/storyboards.md#storyboards-of-version-02). The bank was built after the call limit of the Figma plan was reached |
| The lesson _Abstraction_: coffee machines and light switch | [Reference pictures](../../tests/visual/baselines/darwin-arm64/coffee-desktop.png) of the coffee machines and the light switch, five frames of the bean machine and two more with reduced movement, and [storyboards 10 to 12](../animations/storyboards.md#storyboards-of-version-03). Designed in the code, like the bank, without a Figma frame |
| The lesson _Inheritance_: vehicle family and bus tickets | [Reference pictures](../../tests/visual/baselines/darwin-arm64/vehicles-desktop.png) of the family and the tickets, five frames of a truck that is built, five of a call that climbs from Car to Vehicle and two more with reduced movement, and [storyboards 13 to 15](../animations/storyboards.md#storyboards-of-version-04). Designed in the code, like the bank and the coffee machines, without a Figma frame |
| The lesson _Polymorphism_: checkout and media player | [Reference pictures](../../tests/visual/baselines/darwin-arm64/payments-desktop.png) of the checkout at three sizes, in Arabic and dark, in developer mode, with five ways to pay on a phone 320 pixels wide and with replaced colors, the media player, five frames of an instant transfer that pays and two more with reduced movement, and [storyboards 16 to 19](../animations/storyboards.md#storyboards-of-version-05). Designed in the code, like the bank, the coffee machines and the vehicles, without a Figma frame |
| Figma variables and components | Tokens and [components](design-system.md#components) in the code. A Figma library pays off as soon as somebody designs there first ([backlog](../product/backlog.md), B-34) |
| IBM Plex Sans Arabic | Figma does not offer it. Noto Sans Arabic stands in and is slightly wider |

## From design to code

1. Describe the change with roles and not with values: "the caption of a refused action uses `warningSoft`", not "yellow".
2. Check the four versions that usually break: narrow window, Arabic, dark theme, extra-large text.
3. Draw every state in the [list](design-system.md#states) that the change touches.
4. New movement needs a [storyboard](../animations/storyboards.md#template) first.
5. Change tokens or components, run `pnpm test:visual` and look at every picture that differs.
6. Accept intended differences with `pnpm test:visual:update` and describe them in the pull request.

## The prototype

Five screens were designed as HTML before the app existed: [start page](prototype/landing-desktop-light.html), [start page in Arabic](prototype/landing-desktop-dark-ar.html), [experiment](prototype/lesson-desktop-light.html), [experiment in Arabic](prototype/lesson-desktop-dark-ar.html) and [experiment on a phone](prototype/lesson-mobile-light.html). They need no server and load nothing from outside. They are a record and are not updated.

### What we changed on purpose

| Prototype | App | Reason |
| --- | --- | --- |
| Only a colored bar marks the selected car | A radio button as well | A car can be chosen with the keyboard, and everybody sees that it can be chosen |
| Only possible actions are offered | All five actions are always there | A refusal explains a rule, and the buttons never change their place |
| `class Car` above the cars in both modes | "One blueprint" in Real life mode | The word "class" comes after the experience |
| Label "engine" | "engine on or off" | An engine is a part. The attribute is whether it runs |
| "Describes a car. Is not a car." | "You cannot drive a drawing." | Shorter and concrete |
| The timeline is mirrored in Arabic | It runs from left to right in every language | Media players do the same, and the code beside it reads that way too |
| Back, play, forward | Also _Back to the start_ and speed | The brief asks for both |
| Changed cells have a color | Color, mark and the hidden word "changed" | Nothing may depend on color alone |
| The corner of the state table is empty | It says "Attribute" | Screen readers read it with every row |
| The caption leaves out the fuel | It names every change | The sentence has to be complete without the picture |
| _Next_ is always the strongest button | It becomes the strongest once the tasks are done | It should not invite anybody to skip the experiment |
| On phones, _Next_ stands above the workshop | Below it | Same reason |
| On phones, the steps of the lesson are missing | One row under the header opens them | Learners see where they are and can go back |
| On phones, both languages are shown | Only the other language is offered | There was no room for the display settings |
| The cars stand before an empty background | The skyline of Object City | Movement is visible, and the place has a name that returns later |
| The start page ends after the experiment | Four views, how a lesson works, the curriculum | The brief asks for them |
| No pause, no full screen | Both, beside the details | Accessibility and use in class |
