# Design system

The look of ObjectVerse: ideas, tokens, components and states. The values live in the code and are not repeated here, so that this page cannot become wrong. Links lead to them.

## The idea

**What is drawn does not exist yet. What is painted exists.**

A class appears as a technical drawing: thin lines on dark blue drafting paper, with names but without values. An object appears as a painted car with a color, light and a road. The logo says the same with a dashed and a solid square. So do the roadmap, where planned modules are dashed and the open one is solid, and the stages on the start page, which fill up step by step.

Everything else stays quiet, because the drawing and the cars have to be the loudest things on the page.

| We use | We avoid |
| --- | --- |
| One accent color, for things that can be pressed | Gradients and glow as decoration |
| Lines and spacing to separate areas | Cards inside cards, glass effects |
| Crisp corners, like drafting tools | Large empty areas without a purpose |
| Pictures that answer a question | Stock pictures, invented numbers, placeholder text |
| Movement that shows a change | Movement that only looks nice |

## Tokens

The source is [`packages/design-tokens`](../../packages/design-tokens/src). `pnpm tokens:build` writes `tokens.generated.css`, and components use only its variables. Stylelint refuses a color that is written directly in a style.

### Colors

A theme gives a value to each of 36 roles ([`theme.ts`](../../packages/design-tokens/src/theme.ts)). Names describe the purpose and never the color.

| Group | Roles | Used for |
| --- | --- | --- |
| Page | `bg`, `surface`, `surfaceSunken`, `text`, `textMuted`, `border`, `borderStrong` | Background, areas, text, decorative lines, edges of controls |
| Interaction | `primary`, `primaryHover`, `onPrimary`, `primarySoft`, `secondary`, `focus` | Buttons, links, selection, focus |
| Feedback | `success`, `warning`, `danger`, each with a `Soft` background | Right answers, refused actions, errors |
| Drawn things | `blueprint`, `blueprintGrid`, `blueprintLine`, `blueprintText` | The class |
| Built things | `stageWall`, `stageFloor`, `stageRoad`, `stageRoadLine` | The surroundings of the objects |
| Code | `codeBg`, `codeText`, `codeHighlight` and seven kinds of words | Source code |

The paint of a car belongs to the car and not to the theme. Red stays red in the dark.

**Contrast:** [`contrast.ts`](../../packages/design-tokens/src/contrast.ts) lists the 60 combinations that the interface uses, with 4.5:1 for text and 3:1 for edges of controls and the focus. A test checks every theme. The lowest values today are 5.0:1 for text (comments in highlighted code, light theme) and 3.4:1 for edges.

### Typography

| Purpose | Typeface | Reason |
| --- | --- | --- |
| Text, headings | IBM Plex Sans | Technical character without looking cold. Clear difference between I, l and 1 |
| Arabic | IBM Plex Sans Arabic | Drawn to match the Latin letters |
| Code | JetBrains Mono, without ligatures | Beginners have to see the characters they type |

Seven sizes from 13 to 58 pixels. The two largest grow with the window. All sizes use `rem`, so they follow the browser and the text size in our settings (100, 115, 135 percent).

Arabic lines are higher, Arabic headings are a little smaller, and letters are never spaced apart, because they are connected.

### Space, shape, depth, time

The values are in [`scale.ts`](../../packages/design-tokens/src/scale.ts).

| Token | Rule |
| --- | --- |
| `space-1` to `space-9` | From 4 to 112 pixels. Distances always come from this list |
| `radius-sm`, `md`, `lg` | 3, 6 and 10 pixels. `full` only for round things: the buttons for the paint and the loading message |
| `shadow-floating` | Only for things that really float: the dialog and the loading message |
| `duration-fast`, `base`, `slow` | 120, 220 and 420 milliseconds. Longer movements belong to a [storyboard](../animations/storyboards.md) |

## Layout

| Width | Lesson | Start page, roadmap |
| --- | --- | --- |
| Below 736 px | One column: steps, text, workshop, details | One column, navigation in a second row |
| From 736 px | One column with more space | Columns where they fit |
| From 1152 px | Three columns: steps, text, workshop. The workshop stays visible while the text scrolls | Two columns at the top |

The smallest supported width is 320 pixels. Components adapt to the space they get and not to the device: a car is drawn in units of its container.

## Components

| Component | Purpose | States |
| --- | --- | --- |
| [`Button`, `ButtonLink`](../../apps/web/src/components/Button.tsx) | Actions and links that look like actions. `primary` at most once in an area | Normal, hover, pressed, focus |
| [`IconButton`](../../apps/web/src/components/IconButton.tsx) | Known symbols of media players. The name is the tooltip and the text for screen readers | Also unavailable, but still reachable with the keyboard |
| [`SegmentedControl`](../../apps/web/src/components/SegmentedControl.tsx) | Two to five choices that exclude each other, such as the five ways to pay in lesson 6.1. When larger text makes them wrap, every line fills the control. A choice that may grow beyond five is a `Select` | Selected, hover, focus |
| [`Select`](../../apps/web/src/components/Select.tsx) | One choice from a list that may grow, such as the programming languages, of which the brief names 28, and the speed of the timeline. The browser draws the list, so keyboards, screen readers and phones handle it as everywhere else. Its name is read to screen readers only: the chosen value and its place say what it is for ([ADR 0022](../decisions/0022-programming-languages.md)) | Normal, focus, open |
| [`Tabs`](../../apps/web/src/components/Tabs.tsx) | Views of the same thing | Selected, hover, focus |
| [`Dialog`](../../apps/web/src/components/Dialog.tsx) | Settings, questions before something is deleted | Open, closed |
| [`RichText`](../../apps/web/src/components/RichText.tsx) | Emphasis and code inside lesson texts | – |
| [`BreakableCode`](../../apps/web/src/components/BreakableCode.tsx) | Code that may wrap where a reader expects it: after an opening parenthesis and before the dot of a member, and only when it does not fit. A short argument of up to four characters stays with its call, as in `withdraw(50)`. `InlineCode` uses it, and so does the highlighted `Statement` of [`CodeLine.tsx`](../../apps/web/src/features/code/CodeLine.tsx) across its colored tokens | – |
| [`InlineCode`](../../apps/web/src/components/InlineCode.tsx) | Code in a sentence, on a button or in a card, from left to right also in Arabic. It wraps at brackets and dots first, and a name that alone is longer than its line breaks anywhere. On a button its lines get similar lengths, `account` above `.withdraw(50)`. `RichText` and every button whose label is code use it | – |
| [`Late`](../../apps/web/src/components/Late.tsx) | Content that appears only when somebody has waited | – |
| [`AnswerChoices`](../../apps/web/src/features/learning/AnswerChoices.tsx) | Questions in prediction, transfer and quiz, in every lesson. Questions and answers are rich text, so code in them looks like code | Open, chosen, right, wrong, missing |
| [`CodeView`](../../apps/web/src/features/code/CodeView.tsx) | Code with a highlighted part and a copy button | Normal, highlighted, copied |
| [`CodeArrival`](../../apps/web/src/features/code/CodeArrival.tsx) | What became of the code of a newly chosen programming language. In a lesson it stands under the list of languages, and in the place of the code while no language has arrived. A lesson has one status region that tells screen readers, however many lists it shows | On its way, said after 0.4 seconds only. Not arrived, with the language that the lesson still shows and a button that tries again. Not arrived, with nothing to show |
| [`StateTable`](../../apps/web/src/features/visualizer/StateTable.tsx) | Attributes of several objects side by side. Each lesson gives its own rows. When the columns do not fit, each object gets a table of its own ([ADR 0020](../decisions/0020-state-table-layout.md)) | Changed, unchanged, a field that the object does not have. Columns or one table per object |
| [`ArrowLayer`](../../apps/web/src/features/visualizer/ArrowLayer.tsx) | Arrows from one part of a picture to another, measured on the page ([ADR 0021](../decisions/0021-arrows-measured-from-the-page.md)). Side by side an arrow crosses the gap, one above the other it runs along the end of the line, in both directions of writing. It is hidden from screen readers, so the picture says the same in words | A new arrow drawn from its start, several arrows into one part at different heights, no arrow when an end is missing |
| `Blueprint`, `CarScene`, `CarReadout` in [`features/cars`](../../apps/web/src/features/cars) | The views of the car simulation, on the start page and in the first lesson | Each state of a car |
| `CashBox`, `CashMachine`, `RequestSlip`, `MeterLab` in [`features/lessons/encapsulation`](../../apps/web/src/features/lessons/encapsulation) | The views of the bank and the meter in the second lesson. They move with CSS only | Rules kept or broken. A check that passed, failed or was not asked. Paid out or refused |
| `CoffeeStage`, `CoffeeMachine`, `CoffeeControls`, `SwitchLab` in [`features/lessons/abstraction`](../../apps/web/src/features/lessons/abstraction) | The views of the coffee machines and the light switch in the third lesson. They move with CSS only | Housing closed or transparent. A step done, failed or not reached. A step that does not exist. Cup, empty tank, full tank. A bulb lit, dark or breaking the promise of the switch |
| `VehicleStage`, `VehicleBay`, `VehiclePicture`, `VehicleControls`, `TicketLab` in [`features/lessons/inheritance`](../../apps/web/src/features/lessons/inheritance) | The views of the vehicle family and the bus tickets in the fourth lesson. They move with CSS only | A blueprint that a call searched in vain, a method that ran first or second, a method that did not run because a subclass replaced it. An object not built yet, an object without change, a full cargo bed, a sound with the class that made it |
| `CheckoutStage`, `CheckoutControls`, `PaymentState`, `PlayerLab` in [`features/lessons/polymorphism`](../../apps/web/src/features/lessons/polymorphism) | The views of the checkout and the media player in the fifth lesson. One row for each way to pay, as on the checkout page of a shop: on a wide stage the parts of the rows line up in columns under headings, on a narrow one they stack. They move with CSS only | A way to pay that was asked to pay, its own `pay` that ran, an inherited `pay` that did not run, a way to pay without change, one that says no, a place that waits for the instant transfer. A receipt that says yes or no in the words of the class. An item of the playlist that uses the play of `Media` or its own, a new item |
| `AssemblyStage`, `AssemblyControls`, `AssemblyState`, `LibraryLab` in [`features/lessons/object-relationships`](../../apps/web/src/features/lessons/object-relationships) | The views of the assembly laboratory and the library in the sixth lesson: a plot with the house and its rooms, and beside it, when the picture is wide enough, a team with its frame and the bench. Both parts of the library show one library. One button for each whole builds it and removes it again, so the focus stays. They move with CSS only | A house made with its rooms, a room kept by the house, a whole that fades with what nothing else reaches, a team that holds players, a player still here after a team or a place in it went. A closed library and books that stand on their own |
| `MemoryStage`, `MemoryControls`, `MemoryState`, `DocumentLab` in [`features/lessons/names-and-objects`](../../apps/web/src/features/lessons/names-and-objects) | The views of the research laboratory and the shared document in the seventh lesson: the boards with their labels as the call stack, the shelf with its jars as the heap, and an `ArrowLayer` from each label to its jar. Each label has its own buttons, which stay where they are. They move with CSS only | A label that points to a jar or to no jar, a label that noticed a reading, a label or a board that refused. A new jar, a jar that no label reaches, which turns dashed and fades, an empty shelf. The board of a measurement on top, the board of the lab that waits. A document corrected through its link, and a copy of its own |

Small buttons are 38 pixels high and normal ones 44. That is more than the 24 pixels that WCAG 2.2 AA asks for.

**Information never depends on color alone.** A wrong answer has a symbol and the words "Your answer, not correct", a changed value has a mark and the text "changed", and the active lines of code have a bar at the side. A check of the cash machine shows a tick, a cross or a dash, and a broken rule of the cash box has a warning symbol and a sentence. A step of a coffee machine shows the same three symbols, a step that does not exist is crossed out and marked with a cross, and the gauge of a tank says its water in words. A lit bulb also says so in a sentence, and in the colors of the system it is filled. In the vehicle family, a blueprint that a call searched in vain is dashed and says _Not here_ beside a cross, a method that ran carries its number, and a method that did not run is crossed out and says so. A vehicle that is not built yet is drawn dashed and says _Not built yet_, and a cell of the state table names a field that an object does not have in words, such as _No cargo bed_. At the checkout, the way to pay that was asked says _Asked to pay_ on the edge of its row, the `pay` that ran has a play symbol, and a `pay` that did not run is crossed out and says _Did not run_. The receipt says its answer in words beside a sign: a tick for an approval or a payment, coins for change, a clock for a pending transfer, a flash for one that arrived at once, and a cross for every refusal. A way to pay that says no also has a cross beside its money. The tails of the speech bubbles of the checkout and the vehicles are triangles drawn with borders, which keep their shape in the colors of the system. In the assembly laboratory, each room says _Made by the house_, each player says _In the team_ or _Still here_, a whole that nothing reaches any more is dashed and says _Nothing reaches it_, and the kitchen that the house keeps says _Kept by the house_. In the research laboratory, every label says in words which jar it points to, a jar that no label reaches is dashed and says _No label points here_, the board of the lab says _Waits for the measurement_, and the caption says why a request was refused. In the colors of the system, the label or the board that refused and the labels that noticed a reading get an outline in the color of the selection, because those colors have no amber and no green.

## States

| State | Design | Reference picture |
| --- | --- | --- |
| Loading, first page | The logo on an empty page, after 0.4 seconds | [`loading-first`](../../tests/visual/baselines/darwin-arm64/loading-first.png) |
| Loading, next page | The old page stays, and a short message appears at the bottom | [`loading-next`](../../tests/visual/baselines/darwin-arm64/loading-next.png) |
| Empty | The workshop shows the blueprint. Table and code say what will appear there | [`blueprint-desktop`](../../tests/visual/baselines/darwin-arm64/blueprint-desktop.png) |
| Refused action | Yellow caption with the reason. Buttons are never switched off, because the refusal teaches something | [`refused`](../../tests/visual/baselines/darwin-arm64/refused.png) |
| Refused request | The failed check shakes, the slip turns red, and the screen of the cash machine says _Refused_ and why | [`cash-machine-1500ms`](../../tests/visual/baselines/darwin-arm64/cash-machine-1500ms.png) |
| Broken rule | The cash box names each rule that it breaks, with a warning symbol | [`bank-desktop`](../../tests/visual/baselines/darwin-arm64/bank-desktop.png) |
| Missing step | A program calls a step that the machine does not have: the crossed key shakes, and the screen says which step does not exist | [`coffee-desktop`](../../tests/visual/baselines/darwin-arm64/coffee-desktop.png) |
| Broken promise | The switch is on, but the smart bulb stays dark, with a warning symbol and a sentence | [`switch`](../../tests/visual/baselines/darwin-arm64/switch.png) |
| Not here | A call searches a class in vain: its blueprint turns dashed and says _Not here_ beside a cross, and the call climbs on | [`car-honk-500ms`](../../tests/visual/baselines/darwin-arm64/car-honk-500ms.png) |
| Missing method | No class of the object writes the method: every searched blueprint says _Not here_, the vehicle names the method crossed out, and the caption says how the program stops | [`vehicles-ar-dark-phone`](../../tests/visual/baselines/darwin-arm64/vehicles-ar-dark-phone.png) |
| Replaced method | The class of the object writes a method of its own: it runs with a play symbol and says what it replaces, while the method of the class above is crossed out and says _Did not run_ | [`instant-pays-1050ms`](../../tests/visual/baselines/darwin-arm64/instant-pays-1050ms.png) |
| Says no in its own way | A way to pay whose money is less than the bill: a cross beside its money shakes once, and the receipt turns red and says no in the words of its class. Nothing changes | [`payments-ar-dark-desktop`](../../tests/visual/baselines/darwin-arm64/payments-ar-dark-desktop.png) |
| Error | Red edge, what happened, one button that helps | [`page-error`](../../tests/visual/baselines/darwin-arm64/page-error.png) |
| Focus | Three pixels in the focus color with a gap | [`focus-button`](../../tests/visual/baselines/darwin-arm64/focus-button.png), [`paint`](../../tests/visual/baselines/darwin-arm64/focus-paint.png), [`car`](../../tests/visual/baselines/darwin-arm64/focus-car.png), [`mode`](../../tests/visual/baselines/darwin-arm64/focus-mode.png) |
| Finished | Steps with a check mark, result with concepts to review, recap | [`quiz-feedback`](../../tests/visual/baselines/darwin-arm64/quiz-feedback.png) |
| Colors of the system | Only system colors, with the same shapes | [`forced-colors`](../../tests/visual/baselines/darwin-arm64/forced-colors.png) |

Arabic, dark and narrow versions of the pages are in the [same folder](../../tests/visual/baselines/darwin-arm64).

## Themes

Version 0.1 has _Light_ and _Dark_. _Match device_ follows the setting of the operating system. The page is never shown in the wrong colors first: a small script applies the saved theme before anything is drawn, and a test proves it without the rest of the app.

### Adding a theme

1. Copy `packages/design-tokens/src/themes/dark.ts` and change the 36 values. The compiler complains if one is missing.
2. Add the theme at the end of `THEMES` in [`registry.ts`](../../packages/design-tokens/src/registry.ts).
3. Give it a name under `display.themes` in every dictionary.
4. Run `pnpm tokens:build` and `pnpm test`. The test names every pair of colors that is too weak.
5. Look at the workshop, the code and the quiz in the new theme, and add a reference picture.

Nine more appearances are planned for phase 2 ([backlog](../product/backlog.md#phase-2-core-concepts), B-23).

## Differences from the first design

The app is compared with the Figma file in [Figma and handoff](figma-handoff.md).
