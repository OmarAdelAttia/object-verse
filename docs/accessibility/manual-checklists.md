# Manual accessibility checklists

Ten checks that need a person. Each takes 10 to 30 minutes.

**State:** None of them has been done yet. An AI wrote this page and tested with scripts, which is not the same. Please do not fill in a result that nobody has observed.

## Before you start

1. Run the production version: `pnpm build`, then `pnpm preview`. Open `http://localhost:4173/en`.
2. Delete the saved progress: _Start the lesson over_ in each of the seven lessons.
3. Note the version, device, browser and assistive technology in the [record](#record).
4. For each step, write **pass**, **problem** or **could not check**, and one sentence about what happened.

**How bad is a problem?** _Critical_: somebody cannot finish the lesson. _Serious_: possible, but only with a detour or with help. _Minor_: annoying.

### The main path

Several checklists use the same way through the lesson:

1. Open the start page, answer the question and start the first lesson.
2. Build two cars.
3. Predict, start Car A and read the explanation.
4. Accelerate Car A, paint it and try to refuel while it moves.
5. Find out what Car B looks like now.
6. Go back in time to the moment when both cars were parked.
7. Answer the quiz and find out which answers were wrong.

### The path through the bank

The lesson _Encapsulation_ has a path of its own:

1. Open _Encapsulation_ from the roadmap.
2. In _Write directly_, write 1000 into the cash box, then try the same with the cash machine.
3. In _Experiment_, ask the cash machine for 600 and find out which check refused it.
4. Take more out of the cash box than it holds, and find out which rule it breaks now.
5. In _Try a new example_, press _Set credit to 100_ on the meter, then _Start again_.
6. Answer the quiz.

### The path through the coffee machines

The lesson _Abstraction_ has a path of its own:

1. Open _Abstraction_ from the roadmap.
2. In _Meet the two_, press _Brew_ for both machines and compare what happens.
3. In _Look inside_, press _See inside_, then _By hand_ for the bean machine.
4. In _Predict_, choose an answer, then try _By hand_ on the capsule machine.
5. In _Experiment_, brew until a tank is empty, then fill it.
6. In _Try a new example_, change the bulb, then try the smart bulb.
7. Answer the quiz.

### The path through the vehicles

The lesson _Inheritance_ has a path of its own:

1. Open _Inheritance_ from the roadmap.
2. In _Meet the family_, build the car, the motorcycle and the truck, and find out which class set which part of the truck.
3. In _Shared behavior_, let the car accelerate and honk, and find out where each call ended.
4. In _Predict_, choose an answer, then try it with the motorcycle.
5. In _Experiment_, let the truck honk and load a crate, then try to load the car.
6. In _Try a new example_, change the fare, then ask the student ticket for its price.
7. Answer the quiz.

### The path through the checkout

The lesson _Polymorphism_ has a path of its own:

1. Open _Polymorphism_ from the roadmap.
2. In _Four ways to pay_, pay with the card, cash, the phone wallet and the bank transfer, and find out how each one answered.
3. In _When it says no_, pay with cash and with the phone wallet until each of them says no.
4. In _Predict_, choose an answer, then pay with the instant transfer.
5. In _Experiment_, pay with the ordinary bank transfer, then with the instant transfer until it says no.
6. In _Try a new example_, add a radio station, then press _Play_ on each item.
7. Answer the quiz.

### The path through the house and the team

The lesson _Object relationships_ has a path of its own:

1. Open _Object relationships_ from the roadmap.
2. In _Wholes and parts_, build the house and put the team together, and find out who made the rooms and where the players came from.
3. In _Remove the whole_, demolish the house and dissolve the team, and find out what is left of each.
4. In _Predict_, choose an answer, then press _Dissolve the team without Sam_.
5. In _Experiment_, try to take the kitchen out. Then put the team together again, let Sam leave it and join it again.
6. In _Try a new example_, recycle the novel, then close the library.
7. Answer the quiz.

### The path through the labels and the jars

The lesson _Names and objects_ has a path of its own:

1. Open _Names and objects_ from the roadmap.
2. In _Labels and jars_, press _New sample_ under Today, then _Same jar as Today_ under Backup, and count the jars on the shelf.
3. In _Predict_, choose an answer, then press _Add the reading through Today_.
4. In _Move a label_, add a reading through Backup and look at Today. Then press _New sample_ under Today, and find out where Backup points now.
5. In _Experiment_, press _Unhook_ under Backup. Then press _Measure it_ under Today, try a button of Backup while the measurement runs, and press _Finish the measurement_.
6. In _Try a new example_, correct the spelling through the link, then make a copy and change it.
7. Answer the quiz.

## 1. NVDA

Windows, Firefox and Chrome. Best done by somebody who uses NVDA every day.

| # | Step | Expected |
| --- | --- | --- |
| 1 | Open the start page | Title and language are announced. The voice matches the language |
| 2 | List headings and landmarks (`Insert+F7`) | The list makes sense without seeing the page |
| 3 | Follow _Next_ | The new heading is read |
| 4 | Press _Start engine_ | "The engine of Car A started. Car B did not change.", once, and the focus stays |
| 5 | Press _Refuel_ while the car moves | The reason for the refusal is read |
| 6 | Read the state table by cells | Row and column headers are read. "Changed" is read for changed cells. On a narrow screen each object has a table of its own, and its name is read as the caption |
| 7 | Move the timeline with the arrow keys | Position and caption are read |
| 8 | Read the code | Line by line, with punctuation if that is switched on |
| 9 | Follow the main path without looking | Possible without help |
| 10 | Switch to Arabic | The Arabic voice is used. English terms are understandable |
| 11 | In the bank, ask the cash machine for 600 | "Refused: the cash machine pays at most 500 at once, and 600 is more. Its balance stays 100." is read once, and the focus stays |
| 12 | Press _Set credit to 100_ on the meter | "The rule is broken: 100 ≠ 20 − 0" is read |
| 13 | Follow the path through the bank without looking | Possible without help |
| 14 | In the coffee lesson, press _See inside_ | "Pressed" is read, the focus stays, and the steps of both machines can be found by reading on |
| 15 | Press _By hand_ for the capsule machine | "The program stopped at its first line: the capsule machine has no step called grind. Nothing changed." is read once, and the focus stays |
| 16 | Press _Switch_ with the smart bulb | "The switch is on, but the smart bulb gives no light. It breaks the promise of the switch." is read |
| 17 | Follow the path through the coffee machines without looking | Possible without help |
| 18 | In the vehicle lesson, press _Accelerate_ for the car | "Car writes no accelerate, so the call moved up to Vehicle and ran its accelerate. The car went from 0 to 10 km/h." is read once, and the focus stays |
| 19 | Press _Honk_ for the truck | "Truck writes honk itself. Its honk first called the honk of Vehicle with super. The truck honked: beep, then toot." is read once |
| 20 | Press _Load_ for the car | "The call looked in Car and then in Vehicle, and neither writes load. The program stops with an error. Nothing changed." is read, and "Not here" can be found on both blueprints by reading on |
| 21 | In _Try a new example_, choose the fare 12 | "The fare in Ticket is now 12. Prices: Ticket 12, reduced ticket 6, student ticket 6, free ticket 0." is read once |
| 22 | Follow the path through the vehicles without looking | Possible without help |
| 23 | In the checkout lesson, hand over the card and press _Pay 18_ | "The checkout asked the card to pay, without asking what it is. It answered in its own way. The bank approved the payment of 18. The card has 22 left." is read once, and the focus stays |
| 24 | In _When it says no_, pay with cash | "The checkout asked the cash to pay, without asking what it is. It answered in its own way. The purse holds only 12, less than the bill. Nothing changed." is read once |
| 25 | In _Predict_, choose an answer and press _Pay with the instant transfer_ | "The checkout asked the instant transfer to pay, without asking what it is. It is a kind of bank transfer with its own way to pay, so the way of the ordinary bank transfer did not run. The transfer of 18 arrived at once. The account has 42 left." is read, and "Did not run" can be found in the row of the instant transfer by reading on |
| 26 | In _Try a new example_, press _Add a radio station_, then press the radio station | "A radio station joined the playlist. The player did not change." is read, and the focus moves to the radio station. Pressing it reads "The radio station ran its own play: it joins the live broadcast. The player did not ask what it is." |
| 27 | Follow the path through the checkout without looking | Possible without help |
| 28 | In the lesson about the house and the team, press _Build the house_ | "The house was built, and it made its three rooms itself: the kitchen, the living room, and the bedroom. Nothing else has them." is read once. The focus stays on the button, which is now called _Demolish the house_ |
| 29 | Press _Demolish the house_ | "The house was demolished. Its rooms went with it, because nothing else had them." is read once. The house that fades out is not read |
| 30 | In _Experiment_, press _Take the kitchen out_ | "The house keeps its rooms. It offers no way to take the kitchen out." is read once, and "Kept by the house" can be found at the kitchen by reading on |
| 31 | Put the team together, then press _Sam leaves_ | "Sam left the team and is still on the bench. The team plays on with Mia and Lea." is read once. The focus stays on the button, which is now called _Sam joins_ |
| 32 | In _Try a new example_, press _Recycle the novel_, then _Close the library_ | "The novel was recycled. Its pages went with it, because nothing else had them." is read, then "The library closed. The atlas is still there and can go to another library." Each press is read once, by its own part, and the focus stays on the button |
| 33 | Follow the path through the house and the team without looking | Possible without help |
| 34 | In the lesson about labels and jars, press _New sample_ under Today | "A new sample stands in jar 1, and Today points to it." is read once, and the focus stays |
| 35 | Press _Same jar as Today_ under Backup, then _Add a reading_ under Today | "Backup now points to jar 1, the same jar as Today. No jar was added." is read, then "Through Today, jar 1 got the reading 12. Backup points to the same jar and shows the reading too." |
| 36 | After the path to _Experiment_, press _Unhook_ under Backup | "Backup is unhooked and points to no jar now." and "No label points to jar 1 any more, so nobody can find it again. It is cleared from the shelf." are read once. The jar that fades out is not read |
| 37 | Press _Measure it_ under Today | "The measurement started with a board of its own. Its label Sample points to jar 2, the jar of Today, and the reading 7 went into it." is read once. The focus stays on the button, which is now called _Finish the measurement_ |
| 38 | While the measurement runs, press _New sample_ under Backup | "The lab waits until the measurement is finished. Nothing changed." is read once, and "Waits for the measurement" can be found on the board of the lab by reading on |
| 39 | Press _Finish the measurement_ | "The measurement is finished, and its board went with the label Sample. Jar 2 keeps the reading, because Today still points to it." is read once. The board that fades out is not read |
| 40 | In _Try a new example_, press _Correct the spelling through the link_ | "You corrected the shared document itself through the link, so your colleague sees the correction too." is read once, and the focus stays |
| 41 | Follow the path through the labels and the jars without looking | Possible without help |

## 2. VoiceOver on macOS

Safari. Turn it on with `Command+F5`.

| # | Step | Expected |
| --- | --- | --- |
| 1 | Open the rotor (`VO+U`) | Headings, landmarks and controls have meaningful names |
| 2 | Steps 3 to 9 of checklist 1 | Same results |
| 3 | Open _Display_ | The dialog is announced and keeps the focus inside |
| 4 | Close it with Escape | The focus returns to _Display_ |
| 5 | Read the roadmap and the transcript | Both are announced as lists with the number of their entries |

## 3. Keyboard only

Any browser. Put the mouse away. In Safari, use `Option+Tab`, or allow Tab for all controls in the settings.

| # | Step | Expected |
| --- | --- | --- |
| 1 | Press Tab once on the start page | "Skip to main content" appears and works |
| 2 | Go through a complete lesson page | The focus is always visible, and its order follows the reading order |
| 3 | Choose a car, change tabs, move the timeline with the arrow keys | All three work |
| 4 | Follow the main path | Possible. You never have to start again from the top |
| 5 | Open and close _Display_ and _Start the lesson over_ | The focus returns to the button that opened the dialog |
| 6 | Press Enter and Space on links and buttons | Enter works for both, Space for buttons |

## 4. Browser zoom

| # | Step | Expected |
| --- | --- | --- |
| 1 | Window of 1280 pixels, zoom 200% | Everything is there, nothing overlaps |
| 2 | Zoom 400% | One column. Only code scrolls sideways. A state table whose columns do not fit gives each object a table of its own |
| 3 | Follow steps 2 to 4 of the main path at 400% | The result of an action is easy to find |
| 4 | Browser set to a larger standard font, or Firefox with _Zoom text only_ | Text grows and is not cut off |
| 5 | A phone with text twice the usual size, in _Developer_: the bank, the vehicles and their tickets, the checkout and the media player, the house and the team, the boards of the research laboratory | Code stays inside its buttons and wraps at a dot or after an opening bracket. A class name breaks inside only when it alone is longer than its line, and stays readable |

## 5. Reduced motion

| # | Step | Expected |
| --- | --- | --- |
| 1 | Switch on reduced motion in the operating system, then open the lesson | Nothing moves across the screen. Soft fades are fine |
| 2 | Accelerate a car | The speed is visible as lines, as a number and in the caption |
| 3 | Set _Animation_ to _Off_ | Changes are immediate |
| 4 | Set _Animation_ to _Full_, let a car drive and press _Pause movement_ | Everything stops, also the exhaust |
| 5 | Follow the main path with _Off_ | No information is missing |
| 6 | Ask the cash machine for 600 with _Off_ | The checks, the result and the slip appear at once, and nothing is missing |
| 7 | Open the housings and press _Brew_ for the bean machine with _Reduced_ | The lamps light up one after another without moving, and none shows its result before its turn |
| 8 | The same with _Off_ | The steps, the result and the cup appear at once, and nothing is missing |
| 9 | Build the truck and let the car honk with _Reduced_ | The parts of the truck and the marks on the blueprints appear one after another without moving, and none shows before its turn |
| 10 | The same with _Off_ | The parts, the marks and the sound appear at once, and nothing is missing |
| 11 | Pay with the instant transfer with _Reduced_ | The request of the checkout, the row, the `pay` that ran, the money and the receipt appear one after another without moving, and none shows before its turn |
| 12 | The same with _Off_ | Everything appears at once, and nothing is missing |
| 13 | Demolish the house with _Reduced_ | The house and its rooms turn dashed and get the mark _Nothing reaches it_, then fade without moving. The sign _No house yet_ appears only after them |
| 14 | Press _Take the kitchen out_ with _Reduced_ | The kitchen does not shake. It takes the color of a warning and the mark _Kept by the house_ |
| 15 | Demolish the house and dissolve the team with _Off_ | Each whole is gone at once, the signs _No house yet_ and _No team yet_ are there, every player says _Still here_, and nothing is missing |
| 16 | Press _Measure it_ with _Reduced_ | The board of the measurement and the arrow of Sample fade in without moving, and the reading 7 appears only after the arrow |
| 17 | Unhook the last label of a jar, then measure and finish the measurement, with _Off_ | The jar and the board are gone at once, the caption says why, and nothing is missing |

## 6. High contrast

Windows, with _Settings, Accessibility, Contrast themes_. Edge and Firefox.

| # | Step | Expected |
| --- | --- | --- |
| 1 | Each of the four themes of Windows | All texts and edges of controls are visible |
| 2 | Selected car, selected tab, pressed paint | The selection can be recognized |
| 3 | Fuel gauge and timeline | Readable |
| 4 | Answers of the quiz | Right and wrong can be told apart without color |
| 5 | Lamps of the cash machine, the slip and the meter | Passed, failed and not checked can be told apart without color. A refused slip is recognizable |
| 6 | Lamps and keys of the coffee machines, the crossed key and the bulbs of the light switch | Done, failed and not reached can be told apart without color. A lit bulb can be told from a dark one |
| 7 | Blueprints of the vehicles with the marks _Not here_, _Ran first_ and _Did not run_, and the ticket lab | Each mark can be read without color, and the class whose method ran can be recognized |
| 8 | Rows of the checkout with the marks _Asked to pay_ and _Did not run_, a way to pay that says no, the receipt, the tail of the speech bubble, and the media player | Each mark and each answer can be read without color, the `pay` that did not run is recognizably crossed out, and the tail is a triangle |
| 9 | The house with its rooms, the team with its badges, the marks _In the team_ and _Still here_ on the bench, a house that is demolished with _Nothing reaches it_, the kitchen with _Kept by the house_, and the library with _Closed_ | Each mark can be read without color, a whole that nothing reaches turns dashed before it fades, the kitchen that the house keeps carries its mark, and the circles of the players are complete |
| 10 | The boards and the shelf with their arrows, a jar with _No label points here_, the labels that show a new reading, a refused label and the board of the lab that waits for the measurement | Each mark can be read without color, the arrows are visible, a jar that no label reaches turns dashed before it fades, and the labels that noticed a reading and the label or board that refused are outlined |
| 11 | Focus | Always visible |

## 7. Screen readers on phones

VoiceOver with Safari on iOS, TalkBack with Chrome on Android.

| # | Step | Expected |
| --- | --- | --- |
| 1 | Swipe through the start page | Order and names make sense |
| 2 | Choose Car B | Name and state are read |
| 3 | Press an action | The change is announced |
| 4 | Change the timeline | By swiping up and down, or with the buttons beside it |
| 5 | Open the steps of the lesson | The row says whether it is open, and the current step is announced |
| 6 | Follow the main path | Possible without help |

## 8. Right-to-left languages

By somebody who reads Arabic.

| # | Step | Expected |
| --- | --- | --- |
| 1 | Open `/ar` | The page is mirrored. Cars, code and the timeline are not |
| 2 | Read a sentence with "Car A", a number or an English term | The words are in the right order |
| 3 | Look for the end of each sentence | The period is on the left |
| 4 | Use the arrow keys in tabs | Left goes to the next tab |
| 5 | Switch to English in the middle of the lesson | Same step, same cars |
| 6 | Read the list of changes of the cash box after a withdrawal | The amounts stay in the order in which they happened, and a minus stays with its number |
| 7 | Read the water gauges of both coffee machines and the code calls in the caption | Each number stays with its word, and code reads from left to right |
| 8 | Read the wheels, speeds and crates of the vehicles, and a caption with class names | Each number stays with its unit, such as 20 كم/س, and class names read from left to right |
| 9 | Read the money of the ways to pay, the receipt of cash after it got change back, and the code beside the caption | Each number stays with its words, and code reads from left to right |
| 10 | Read the rooms of the house, the names of the players in a caption, and the code beside the caption | Each name stays whole, three players read «ميا وسام وليا» in the order of the team, and code reads from left to right |
| 11 | Read the boards, the jars, a caption with a jar number, and the code beside the caption | The arrows run along the left side, each label stays whole, and code reads from left to right. A line can still break between a jar and its number ([B-59](../product/backlog.md)) |
| 12 | Read all texts of one step | Natural Arabic. Please use the [translation review](../curriculum/review-translation-ar.md) for texts |

## 9. Touch devices

A phone and a tablet.

| # | Step | Expected |
| --- | --- | --- |
| 1 | Follow the main path with one thumb | No button is missed or hit by accident |
| 2 | Turn the device | Nothing is lost, the step stays |
| 3 | Drag the timeline, then use its buttons | Both work |
| 4 | Scroll across the workshop | The page scrolls and no car is selected by accident |
| 5 | Press _Accelerate_ several times quickly | Each tap counts, and the page does not zoom |

## 10. Reflow at 320 pixels

A window of 1280 pixels at 400% zoom, or 320 pixels in the developer tools.

| # | Step | Expected |
| --- | --- | --- |
| 1 | All nine steps in English and Arabic | No scrolling sideways, except inside code |
| 2 | Four cars in the workshop | All four can be chosen. Each car has a table of its own, and no value has to be scrolled into view |
| 3 | Settings dialog | Fits or scrolls, and can be closed |
| 4 | Quiz after checking | The marks belong clearly to their answers |
| 5 | Cash box and cash machine | Both are complete, side by side or one above the other. The amount field fits |
| 6 | Both coffee machines with open housings, and their buttons | Both machines are complete. The buttons wrap and stay readable |
| 7 | The vehicle family in _Real life_ and _Developer_, and the ticket lab | Every blueprint and every vehicle is complete. Names and units do not break in the middle |
| 8 | The checkout with five ways to pay in _Real life_ and _Developer_, and the media player | Every row is complete, its parts stack, and names do not break in the middle |
| 9 | The house and the team in _Real life_ and _Developer_, and the library | Both wholes, the bench and the library are complete, the buttons wrap, and names do not break in the middle |
| 10 | The research laboratory in _Real life_ and _Developer_, with a measurement and two jars, and the shared documents | The boards and the shelf are complete, one above the other, the arrows cover no name, and the buttons wrap |

## Record

Copy one row for each run. A problem also becomes an issue, with the checklist and step in its title.

| Date | Version | Checklist | Person | Device, browser, assistive technology | Result | Problems |
| --- | --- | --- | --- | --- | --- | --- |
| – | 0.1.0, 0.2.0, 0.3.0, 0.4.0, 0.5.0, 0.6.0, 0.7.0 | 1 to 10 | – | – | **Pending** | – |
