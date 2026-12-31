# Motion system and storyboards

Movement in ObjectVerse explains something, or it is not there. This page holds the rules, the storyboards of everything that moves in versions 0.1 to 0.5, and the outlines for what comes next.

## Rules

1. **The simulation decides, the animation shows.** The engine calculates the new state at once. The picture then moves from the old state to the new one and never writes anything back.
2. **Nothing has to be seen moving.** Each change is also a sentence, a row in the state table and a line of code. The lesson can be finished with animation switched off, and a test does it.
3. **Everything that moves by itself can be stopped.** Movement that ends within five seconds needs no button. Driving does not end, so the workshop and the start page have _Pause movement_.
4. **One element is moved by one tool**: CSS, or Motion, or the frame loop ([ADR 0006](../decisions/0006-animation.md)).
5. **A parked car costs nothing.** Our script runs for a frame only while a car is driving. The trembling of a running engine is left to CSS.
6. **Storyboard first.** New movement starts with a filled-in [template](#template).

### Techniques

| Technique | How we use it |
| --- | --- |
| Anticipation | The outline of a car appears before the body arrives. The nose of a car lifts while the speed is still building up |
| Staging | One action at a time. The changed car moves, and the others say _No change_ |
| Easing | One standard curve for fades and lines. Springs for everything with weight |
| Follow-through | The body sinks a little too far and settles. After braking, the nose dips and swings back |
| Secondary motion | Exhaust, a trembling body, lights. They show that the engine runs, also at 0 km/h |
| Spatial continuity | The blueprint stays above the cars. A car keeps its place for as long as it exists |
| Object permanence | A car that does not act stays visible. Stepping back brings the same car back, with the same letter |
| Camera | Fixed, from the side. The world passes the car, so two cars can be compared at any speed |
| Consistent timing | 120, 220 and 420 milliseconds for the interface, up to three seconds for a drawing |
| Smooth transitions | A new speed grows out of the current one, also when the learner presses faster than the car reacts |

### Three levels

| Level | What happens | When |
| --- | --- | --- |
| Full | Cars drive, springs swing, lines are drawn | Default |
| Reduced | Changes fade in 0.42 seconds. Nothing changes its place. Lines behind a car stand for its speed, one for every 10 km/h | The operating system asks for less movement, or the learner chooses it |
| Off | Changes are immediate | The learner chooses it |

### Controls

| Control | Where |
| --- | --- |
| Play, pause, back to the start, previous step, next step, scrubbing, speed (0.5×, 1×, 2×) | Timeline under the workshop |
| Pause movement, full screen, clear the workshop | Above the details |
| Code at this step, transcript | Tabs _Code_ and _Transcript_ |
| Reduced movement | Display settings |

The browsers of iPhones cannot show part of a page in full screen. The button does not appear there.

## Storyboards of version 0.1

### 1. The blueprint draws itself

| Field |  |
| --- | --- |
| Educational objective | A class describes what its objects will have. It says that every car has a speed, not which speed. No car exists yet |
| Initial state | Empty drafting paper, no car, position 0 of the timeline |
| Final state | Finished drawing with the labels _color_, _engine on or off_, _speed_ and _fuel_, all without a value |
| Learner action | Opens step 1, or clears the workshop |
| State transitions | None. That is the point: drawing changes nothing in the simulation |
| Timeline | 0 to 1.3 s body, 0.9 to 1.6 s wheels, 1.4 to 2.0 s windows, door and hidden lines, 1.9 to 2.5 s enlarged engine, 2.3 to 2.9 s labels and measurement |
| Camera direction | Fixed. The whole drawing is visible. On narrow screens the enlarged engine is left out, and the engine gets a label like the others |
| Easing | Standard curve for lines, ease-out for fades |
| Code synchronization | In Developer mode the labels are the names in the code, such as `engine_on` in Python and `engineOn` in TypeScript. The tab _Code_ shows the class, and the program is still empty |
| Narration or captions | "The blueprint is ready. No car has been built yet." |
| Text equivalent | The picture has a description that names the four attributes and says that none has a value yet |
| Reduced-motion alternative | The finished drawing fades in |
| Performance budget | CSS only, no script, no frames after 2.9 s |

| 0.4 s | 1.0 s | 1.7 s | 2.5 s | 3.0 s |
| --- | --- | --- | --- | --- |
| ![The outline of the body is almost closed](../../tests/visual/baselines/darwin-arm64/blueprint-400ms.png) | ![The body is complete, and the wheels begin](../../tests/visual/baselines/darwin-arm64/blueprint-1000ms.png) | ![Windows, door and wheels are visible](../../tests/visual/baselines/darwin-arm64/blueprint-1700ms.png) | ![The enlarged engine is there, and the labels appear](../../tests/visual/baselines/darwin-arm64/blueprint-2500ms.png) | ![The finished drawing](../../tests/visual/baselines/darwin-arm64/blueprint-3000ms.png) |

### 2. A car is built

| Field |  |
| --- | --- |
| Educational objective | A constructor makes a new object with its own starting values. Two objects from one class start equal and are still two |
| Initial state | The blueprint, or one to three cars |
| Final state | One more car: red, parked, engine off, full tank, next letter |
| Learner action | _Build a car_ |
| State transitions | `manufacture` adds a car with a new serial number. A fifth car is refused with a reason |
| Timeline | 0 to 0.6 s the outline is drawn, and it fades until 1.15 s, 0.42 to 1.04 s the body is lowered onto it, 0.7 to 1.2 s its shadow appears, 0.8 to 1.35 s the wheels roll in |
| Camera direction | Fixed. With the second car the stage divides into two equal halves, so both stay in view |
| Easing | Body and wheels go slightly past their place and settle |
| Code synchronization | `car_a = Car("red")` joins the program, and the constructor lights up in the class |
| Narration or captions | "Car A was built. It is red, parked and switched off." With more cars also "Car A did not change." |
| Text equivalent | Description of the picture, new column in the state table, new line in the transcript |
| Reduced-motion alternative | The finished car fades in |
| Performance budget | CSS only, ends after 1.35 s |

| 0.3 s | 0.6 s | 0.9 s | 1.1 s | 1.4 s |
| --- | --- | --- | --- | --- |
| ![The outline is being drawn](../../tests/visual/baselines/darwin-arm64/assembly-300ms.png) | ![The body has been lowered onto the outline](../../tests/visual/baselines/darwin-arm64/assembly-600ms.png) | ![The wheels roll in](../../tests/visual/baselines/darwin-arm64/assembly-900ms.png) | ![The wheels are in place](../../tests/visual/baselines/darwin-arm64/assembly-1100ms.png) | ![The finished car](../../tests/visual/baselines/darwin-arm64/assembly-1400ms.png) |

### 3. One car drives, the other does not

This is the center of the lesson.

| Field |  |
| --- | --- |
| Educational objective | A method changes only the object it is called on |
| Initial state | Two parked cars, Car A selected |
| Final state | Car A drives. Car B is exactly as before |
| Learner action | First answers the prediction. Then _Start engine_, _Accelerate_, _Brake_ |
| State transitions | `start` switches the engine on. `accelerate` adds 10 km/h and uses one unit of fuel. `brake` removes 10 km/h. Every rule that forbids something is explained and recorded |
| Timeline | 0.22 s lights, exhaust from the same moment, new speed to 95% within 0.74 s, nose lifts or dips for about 0.2 s and is quiet after 1.1 s |
| Camera direction | Fixed. The road passes with 9 drawing units per second for every km/h, the skyline with 12% of that |
| Easing | Speed: a spring without overshoot. Nose: a soft spring that swings back once |
| Code synchronization | `car_a.start()` joins the program, and the method lights up. The state table marks the changed cells |
| Narration or captions | "The engine of Car A started. Car B did not change." |
| Text equivalent | "Red car seen from the side. Engine on, 10 km/h." |
| Reduced-motion alternative | The car stands still. Lights show the engine, and lines behind the car show the speed |
| Performance budget | Script for a frame only while a wheel turns. React is not involved. 60 frames per second with four cars in the laboratory ([results](../performance/budgets-and-results.md#movement)) |

The wheels and the road use the same distance, so a wheel rolls exactly as far as the road passes beneath it.

![Car A drives, and Car B carries the note "No change"](../../tests/visual/baselines/darwin-arm64/changed-state-desktop.png)

### 4. Small changes

| Field |  |
| --- | --- |
| Educational objective | Each object has its own values. A refused action changes nothing |
| Initial state | Any car |
| Final state | One value changed, or none |
| Learner action | _Paint_, _Switch off_, _Refuel_, _Remove_ |
| State transitions | `repaint`, `switch-off`, `refuel`, `remove`. Refused when the rules forbid it, for example refueling while driving |
| Timeline | 0.42 s new paint, 0.22 s lights, about 0.3 s for a removed car to fade and shrink to 94% |
| Camera direction | Fixed. The remaining cars take the free space at once |
| Easing | Standard curve |
| Code synchronization | The matching statement and method. `remove` is `del car_a` in Python and has no method in the class |
| Narration or captions | "Car A changed from red to blue." or "Refused: Car A has to stand still for that." |
| Text equivalent | The same sentences in the transcript. A refused action has its own mark on the timeline |
| Reduced-motion alternative | Colors still fade, nothing shrinks |
| Performance budget | CSS transitions, no frames afterwards |

### 5. Back and forward in time

| Field |  |
| --- | --- |
| Educational objective | The same statements in the same order always lead to the same state |
| Initial state | A recording of everything the learner did |
| Final state | Any position of that recording |
| Learner action | Play, pause, step, scrub, change the speed |
| State transitions | None. A position shows the snapshot that was recorded, and nothing is calculated again. A new action in the middle of the recording replaces what came after it |
| Timeline | 2.2 s for each step at normal speed, long enough to read the caption. 1.1 s or 4.4 s at the other speeds |
| Camera direction | Fixed |
| Easing | Cars change their speed with the spring of storyboard 3 |
| Code synchronization | The program shows only the statements up to this position, and the last one lights up |
| Narration or captions | The caption of that step |
| Text equivalent | The slider announces the position and the caption. The transcript marks the current line |
| Reduced-motion alternative | Steps change without movement |
| Performance budget | One timer. No frames while all cars are parked |

### 6. A phone rings

| Field |  |
| --- | --- |
| Educational objective | Two names can refer to one object. The idea has to work in a new situation |
| Initial state | Two quiet phones with one name each. In the second part, Phone A has a second name |
| Final state | The phone that was called rings, and the other one stays quiet |
| Learner action | Chooses an answer. The call follows at once. _Call again_ repeats it |
| State transitions | `bind` gives a phone another name and creates no phone. `call` makes one phone ring |
| Timeline | 0 to 2.5 s the phone shakes, 0 to 3 s its waves pulse |
| Camera direction | Fixed. Names stand above the phones, and an arrow leads from each name to its phone |
| Easing | Ease-in-out |
| Code synchronization | The statement that was run stands below the phones, for example `work_phone = phone_a` and then `work_phone.ring()`. The complete program with its output follows after both questions |
| Narration or captions | _Ringing_ or _Quiet_ under each phone, and the explanation of the chosen answer |
| Text equivalent | The same words. The picture itself is decoration |
| Reduced-motion alternative | The call appears without moving |
| Performance budget | CSS only. Ends by itself after 3 s |

## Storyboards of version 0.2

The lesson _Encapsulation_. Its pictures move with CSS keyframes that the recorded step starts, as [ADR 0015](../decisions/0015-animation.md) says, so the lesson loads no animation library. Each request ends by itself within two seconds, so the bank has no button that stops movement (rule 3).

### 7. The cash machine checks a request

| Field |  |
| --- | --- |
| Educational objective | An object that guards its data checks every request before it changes anything, and a refused request changes nothing |
| Initial state | The cash machine holds 100, and its list holds only that 100. The screen says _Ready_, and the three lamps behind the window are empty |
| Final state | Accepted: the notes come out of the slot or go in, and the balance and the list change together. Refused: the screen names the reason, the slip turns red, and balance and list stay as they were |
| Learner action | Types an amount or picks one, then presses _Write as balance_, _Pay in_ or _Take out_. Every button stays enabled, because the refusal is what the lesson shows |
| State transitions | `deposit` and `withdraw` of `BankAccount`. `withdraw` asks three checks in this order: above 0, at most 500 at once, covered by the balance. `deposit` asks only the first. A failed check ends the method, so later checks are not asked. `write` is refused as `read-only` before any check, because the balance has a getter and no setter |
| Timeline | 0 to 0.35 s the slip arrives. _Checking…_ stays until 1.25 s. The checks light up at 0.45, 0.70 and 0.95 s, and a failed one shakes 0.25 s after it lights. A check that is not asked stays an empty lamp until its turn, then shows a dash. At 1.25 s the result appears on the screen, a refused slip turns red, the balance changes, and the notes move until 1.85 s. An assignment lights the lock at 0.45 s and shakes it |
| Camera direction | Fixed, from the front. A window in the machine shows what a customer cannot reach: the slip, the checks and the lock |
| Easing | The standard curve. The shake is ease-in-out |
| Code synchronization | In developer mode the slip shows the call, such as `account.withdraw(600)`, and the code tab marks the part of the class that ran: `withdraw`, `deposit`, or `balance` for an assignment |
| Narration or captions | The sentence of the step, for example _Refused: the cash machine pays at most 500 at once, and 600 is more. Its balance stays 100._ |
| Text equivalent | The caption, the result of each check for screen readers (_passed_, _failed_, _not checked_), the state table and the transcript |
| Reduced-motion alternative | The same order of events by fading only. The checks fade in one after another, and each lamp stays empty until its turn. The notes appear or fade away without moving |
| Performance budget | CSS only. Ends by itself after 1.85 s |

### 8. The cash box takes everything

| Field |  |
| --- | --- |
| Educational objective | Data that anybody may change keeps no rule. The open box does whatever it is asked, even what breaks its rules |
| Initial state | The open cash box holds 100, one note lies inside, and its list holds only that 100. Below it: _Keeps its rules_ |
| Final state | The new balance, also below zero. Paying in and taking out add to the list. Writing a balance does not, so the list no longer adds up to the balance. Each broken rule is named below the box |
| Learner action | The same three buttons as at the cash machine |
| State transitions | `write` sets the balance and leaves the list as it was. `deposit` and `withdraw` add the signed amount to both and check nothing. The notes inside stand for what the list adds up to, at most six of them, so a written balance adds no note |
| Timeline | 0 to 0.35 s the slip arrives. 0.25 to 0.80 s a note drops in or lifts out. At 0.45 s _Nothing checked this_ appears, the balance changes like the digits of a counter, a new entry is printed on the list, and a broken rule appears with a short pulse until 1.05 s |
| Camera direction | Fixed, from the front, beside the cash machine, so that both can be compared at every step. Lid and lock are open |
| Easing | The standard curve |
| Code synchronization | In developer mode the slip shows `box.balance = 1000`, `box.deposit(50)` or `box.withdraw(1200)`, and the code tab marks the class `CashBox`, which has no checks to show |
| Narration or captions | For example _The balance of the cash box was overwritten, from 100 to 1,000. Nothing checked it, and its list stayed as it was._ and _The balance of the cash box is 1,000, but its list adds up to 100._ |
| Text equivalent | The caption, the broken rules in words, and a third row of the state table: _The list adds up to_ |
| Reduced-motion alternative | The label and the new values fade in. The note does not move |
| Performance budget | CSS only. Ends by itself after 1.05 s |

### 9. A meter with one careless method

| Field |  |
| --- | --- |
| Educational objective | Private data is not enough. One operation that writes any value breaks a rule as easily as a public field |
| Initial state | Credit 20, paid 20, used 0. _The rule holds: 20 = 20 − 0_ |
| Final state | After _Set credit to 100_: credit 100, paid and used as before, _The rule is broken: 100 ≠ 20 − 0_. With the repair _Remove set credit_, no order of buttons breaks the rule |
| Learner action | Presses _Top up 10_, _Use 5_, _Set credit to 100_ and _Start again_, then answers which operation breaks the rule. A second meter then works with the repair the learner chose, so it can be tried at once |
| State transitions | `top-up` adds to credit and paid. `use` takes from the credit, adds to used, and refuses more than is left. `set-credit` writes any number. Only removing it takes its button away. The other three answers leave it, and the meter says so |
| Timeline | A changed reading rises into its place in 0.4 s |
| Camera direction | Fixed, from the front of the meter |
| Easing | The standard curve |
| Code synchronization | The statement that ran stands beside the buttons, such as `meter.set_credit(100)`. After both answers the complete program follows |
| Narration or captions | The line of the rule. It is a status message, so a screen reader announces it while the focus stays on the button |
| Text equivalent | The readings are a list of terms and values, and the rule is a sentence with an icon whose shape differs |
| Reduced-motion alternative | The readings change without movement |
| Performance budget | CSS only. Ends by itself after 0.4 s |

## Storyboards of version 0.3

The lesson _Abstraction_. Like the bank, its pictures move with CSS keyframes that the recorded step starts ([ADR 0015](../decisions/0015-animation.md)), and each request ends by itself within two seconds, so the coffee machines have no button that stops movement (rule 3). Making the housing transparent is a choice of the view: it records nothing, changes no state and completes no task.

### 10. The same button, two insides

| Field |  |
| --- | --- |
| Educational objective | Whoever uses a machine needs its contract and nothing else: _Brew_ gives a cup, or says no when the tank is empty. The inside differs from machine to machine and can stay hidden |
| Initial state | Two machines side by side, each with water for 3 cups. Their fronts look alike: a screen that says _Ready_, a closed housing, a spout and a gauge with three marks. The housing is closed |
| Final state | Accepted: a cup stands under the spout, the gauge shows one cup less, and the screen says _Your coffee_. Refused: no cup, the screen says _The tank is empty_, and the gauge stays at 0. With a transparent housing, a window shows three steps, each with a lamp: _grind_, _heat_ and _pump_ in the bean machine, _pierce_, _heat_ and _pump_ in the capsule machine |
| Learner action | Presses _Brew_ for either machine. Presses _See inside_ to make both housings transparent, and again to close them. Every button stays enabled, also with an empty tank, because the refusal belongs to the contract |
| State transitions | `brew` of `BeanMachine` and `CapsuleMachine`. Each runs its own three steps in order. Only the pump needs water: with an empty tank it returns false, `brew` returns false, and nothing changes |
| Timeline | 0 to 0.35 s the screen changes to _Brewing…_. The lamps light up at 0.45, 0.70 and 0.95 s, and a failed pump shakes 0.25 s after it lights. At 1.25 s the result appears on the screen and the gauge drops. The cup appears and fills until 1.85 s. _Fill_ runs no step: at 0.35 s the screen says _Tank full_, and the gauge fills up within 0.4 s |
| Camera direction | Fixed, from the front, both machines at the same height, so that they can be compared at every step. The window replaces the closed front panel in the same place, so nothing else moves when the housing changes |
| Easing | The standard curve. The shake is ease-in-out |
| Code synchronization | In developer mode the name plate shows `beans: BeanMachine`, the program gains `beans.brew()`, and the code tab marks `brew` of the class that ran |
| Narration or captions | The sentence of the step names what a user sees, not the steps: _The bean machine made a cup of coffee. Water for 2 more cups is left._ or _The capsule machine made no coffee, because its tank is empty._ |
| Text equivalent | The caption, the screen, the state table with the water of both machines, and the transcript. With a transparent housing, each lamp also says its result to screen readers: _done_, _failed_ or _not reached_ |
| Reduced-motion alternative | The same order of events by fading only. The lamps fade in one after another, and each stays empty until its turn. The cup appears without moving, and the gauge changes without sliding |
| Performance budget | CSS only. Ends by itself after 1.85 s |
| Frames to record | 0.2, 0.7, 1.0, 1.5 and 2.0 s of the bean machine with a transparent housing |

### 11. Steps called from outside

| Field |  |
| --- | --- |
| Educational objective | A program that calls the steps of one machine depends on how that machine works. It works with this machine and fails with another one, while a program that only presses _Brew_ works with both |
| Initial state | As in storyboard 10. The plate below the bean machine shows its three steps as keys that anybody can press. The plate below the capsule machine shows a lock: its steps are private |
| Final state | Bean machine: the same result as _Brew_, and the three keys have lit up one after another. Capsule machine: a crossed key _grind_ appears on its plate, the screen says _No step called grind_, and nothing else changes |
| Learner action | Presses _By hand_ for either machine. The step _Predict_ asks what will happen before the capsule machine is tried |
| State transitions | `by-hand` calls `grind`, `heat` and `pump` of the machine, one after another, because the program was written for the bean machine. On the capsule machine the first call fails: Python raises an `AttributeError` when the line runs, and TypeScript reports error TS2339 before the program runs. Nothing runs and nothing changes |
| Timeline | The keys light up at 0.45, 0.70 and 0.95 s, together with the lamps inside when the housing is transparent. On the capsule machine the crossed key appears at 0.45 s and shakes at 0.70 s. The screen shows the result at 1.25 s |
| Camera direction | As in storyboard 10 |
| Easing | The standard curve. The shake is ease-in-out |
| Code synchronization | The program gains three lines, `beans.grind()`, `beans.heat()` and `beans.pump()`, and the code tab marks the public steps of `BeanMachine`. On the capsule machine it gains one line, `capsules.grind()`, with a comment that says how the language refuses it, and the code tab marks the private steps of `CapsuleMachine` |
| Narration or captions | _The program did the three steps of the bean machine itself: grind, heat and pump. The bean machine made a cup of coffee._ or _The program stopped at its first line: the capsule machine has no step called grind. Nothing changed._ |
| Text equivalent | The caption, each key with its name and result for screen readers, the state table and the transcript |
| Reduced-motion alternative | The keys and lamps fade in one after another. The crossed key appears without shaking |
| Performance budget | CSS only. Ends by itself after 1.85 s |
| Frames to record | The end state of both machines after _By hand_ |

### 12. A switch and three bulbs

| Field |  |
| --- | --- |
| Educational objective | A switch keeps working when the bulb behind it is exchanged, as long as every bulb keeps the promise of the switch |
| Initial state | A switch, set to off, and a lamp with a filament bulb. Below them: _The light is off._ |
| Final state | The switch is on and the bulb glows. With the smart bulb of the second part, the switch can be on while the light stays off, and the sentence says that this bulb breaks the promise of the switch |
| Learner action | Presses the switch, a button that stays pressed, and picks a bulb: filament or LED, and in the second part also the smart bulb |
| State transitions | `flip` turns the switch on or off. A bulb lights while the switch is on, except the smart bulb, which ignores every first, third and fifth switch-on. A new bulb is screwed in with the switch off |
| Timeline | The glow fades in within 0.25 s |
| Camera direction | Fixed, from the front of the switch and the lamp |
| Easing | The standard curve |
| Code synchronization | The statement that ran stands beside the buttons, such as `bulb.light(True)` or `bulb = LedBulb()`. After both answers the complete program follows |
| Narration or captions | The sentence below the lamp. It is a status message, so a screen reader announces it while the focus stays on the button |
| Text equivalent | The sentence, the pressed state of the switch and the chosen bulb |
| Reduced-motion alternative | The glow appears without fading |
| Performance budget | CSS only. Ends by itself after 0.25 s |
| Frames to record | The smart bulb with the switch on and the light off |

## Storyboards of version 0.4

The lesson _Inheritance_. Like the bank and the coffee machines, its pictures move with CSS keyframes that the recorded step starts ([ADR 0015](../decisions/0015-animation.md)). A request moves through the family in beats of 0.3 s, counted once in [`familyPicture.ts`](../../apps/web/src/features/lessons/inheritance/familyPicture.ts): two beats for each class that a call looks at, one more for a method that calls the one above it with `super`, and one for the vehicle to show the effect. Every mark stays after the movement, so the way of the call can still be read. The longest request ends after 1.8 s, so the family has no button that stops movement (rule 3).

### 13. A truck is built in two parts

| Field |  |
| --- | --- |
| Educational objective | An object of a subclass is one object. Its constructor hands the shared part to the constructor of the base class first and adds its own part when that one has finished |
| Initial state | The blueprint of `Vehicle` above the blueprints of `Car`, `Motorcycle` and `Truck`, each _a kind of Vehicle_ and joined to it by a line. Below each one, an empty place with a dashed outline and _Not built yet_, and a button _Build_ |
| Final state | The truck stands in its place: the wheels and the cab that the part of `Vehicle` brings, then an empty cargo bed. Below it: _6 wheels_, _0 km/h_ and _Crates: 0 of 3_. On the lines _When built_, `Truck` keeps the mark 1 and `Vehicle` the mark 2: the constructor of the truck started first |
| Learner action | Presses _Build_ below a blueprint. The button gives way to the buttons of the vehicle, and the focus moves to their group |
| State transitions | `Truck()` starts the constructor of `Truck`, whose first line hands 6 wheels to the constructor of `Vehicle`. That one sets `wheels` and `speed`, then the constructor of `Truck` sets `cargo` to 0. The car and the motorcycle are built the same way, without a cargo bed |
| Timeline | At 0 s _When built_ of `Truck` lights up with its mark. From 0.3 s the line to `Vehicle` lights up in three pieces. At 0.6 s _When built_ of `Vehicle` lights up. At 0.9 s the wheels and the cab appear with their words, at 1.2 s the cargo bed and the crates |
| Camera direction | Fixed. The family keeps its places, only the place of the new vehicle changes |
| Easing | The standard curve. The parts of the vehicle grow where they stand |
| Code synchronization | In developer mode the blueprint shows `class Truck(Vehicle):` with `super().__init__(6)` and _sets_ `_cargo`, and the program gains `truck = Truck()` |
| Narration or captions | _The truck was built. Truck handed 6 wheels to Vehicle, and Vehicle set them and a speed of 0. Then Truck added an empty cargo bed._ |
| Text equivalent | The caption, the marks, which screen readers read as _ran first_ and _ran second_, a new column in the state table, and the transcript |
| Reduced-motion alternative | The same order by fading only. Each part waits for its beat and appears without growing |
| Performance budget | CSS only. Ends by itself after 1.5 s |
| Frames to record | 0.2, 0.5, 0.8, 1.1 and 1.4 s while the truck is built |

### 14. A call climbs from Car to Vehicle

| Field |  |
| --- | --- |
| Educational objective | A call looks for its method in the class of the object first and climbs to the base class if it is not there. The first method found runs. A subclass can replace that method or add to it with `super`, and a method that no class writes stops the program |
| Initial state | As at the end of storyboard 13, with the car built |
| Final state | After _Honk_ of the car: the blueprint of `Car` is dashed and says _Not here_, _Honk: beep_ of `Vehicle` has the mark 1, and a bubble _beep_ with the name `Vehicle` stands above the car. After _Honk_ of the truck: its own horn has the mark 1, the one of `Vehicle` the mark 2, and the bubbles _beep_ and _toot_ name their classes. After _Accelerate_ of the motorcycle: its own method has the mark 1, and the one of `Vehicle` says that it did not run. After _Load_ of the car: both blueprints say _Not here_, the car shows _Load_ crossed out and _Not found_, and nothing changes |
| Learner action | Presses _Accelerate_, _Brake_, _Honk_ or _Load_ of a vehicle. Every button stays enabled, also _Load_ of the car and the motorcycle, because the refusal is what the step teaches |
| State transitions | The engine looks the method up class by class and lists the methods that ran. A call that finds nothing, a fourth crate and a speed above 60 km/h change nothing |
| Timeline | Each class that the call looks at is outlined, and one beat later it either finds the method or says _Not here_. For _Honk_ of the car: `Car` at 0 s, _Not here_ and the line at 0.3 s, `Vehicle` at 0.6 s, its horn at 0.9 s, the bubble at 1.2 s. For _Load_ of the car, the second _Not here_ comes at 0.9 s, the crossed method at 1.2 s, and it shakes at 1.44 s |
| Camera direction | Fixed, as in storyboard 13 |
| Easing | The standard curve. The shake is ease-in-out, a vehicle that speeds up or stops eases out |
| Code synchronization | In developer mode each method of a subclass says how it relates to the one above: _overrides_, _calls super_ (in C# _calls base_) or _added_. The program gains the call, and the code tab marks the method that ran. A call that finds nothing gains a comment that says how the language refuses it: Python raises `AttributeError` when the line runs, TypeScript reports error TS2339 before |
| Narration or captions | _Car writes no honk, so the call moved up to Vehicle and ran its honk. The car honked: beep._ or _The call looked in Car and then in Vehicle, and neither writes load. The program stops with an error. Nothing changed._ |
| Text equivalent | The caption, the marks and _Not here_ for screen readers, each bubble read as _Vehicle says beep_, the state table and the transcript |
| Reduced-motion alternative | The same order by fading only. Nothing moves, shakes or grows |
| Performance budget | CSS only. Ends by itself after 1.8 s |
| Frames to record | 0.2, 0.5, 0.8, 1.1 and 1.5 s of _Honk_ of the car, and 0.5 and 1.1 s with reduced movement |

### 15. A new fare, and a call two levels up

| Field |  |
| --- | --- |
| Educational objective | A change in the base class reaches every subclass that uses its code: a new fare in `Ticket` changes the prices of the reduced and the student ticket, and not the free ticket. In a chain of classes a call can climb two levels |
| Initial state | Two parts of one step, each with the same tree: `Ticket`, below it the reduced ticket with the student ticket below that, and the free ticket. Each card shows its rule and its price at a fare of 10. The first part offers the fares 10, 12 and 14, the second asks a ticket for its price |
| Final state | First part: every price at the new fare, and a sentence that lists them. Second part: the student ticket is dashed and says _Not here_, the reduced ticket has the mark 1, `Ticket` the mark 2, and a sentence gives the price |
| Learner action | Presses a fare or a ticket. Both parts share the fare, as all tickets share `Ticket` |
| State transitions | The price of a ticket comes from the first class above it that writes a price. The reduced ticket asks `Ticket` with `super` and halves the answer |
| Timeline | A changed price and the cards of a call fade in within 0.25 s |
| Camera direction | Fixed |
| Easing | The standard curve |
| Code synchronization | The statement that ran stands beside the buttons, such as `Ticket.fare = 12` or `student.price()` |
| Narration or captions | The sentence below the tree, such as _Student ticket writes no price, so the call moved up to Reduced ticket. It called the price of Ticket with super and halved it: 6._ It is a status message, so a screen reader announces it while the focus stays on the button. The first sentence of the second part names no number, so that a new fare does not make a screen reader announce both parts |
| Text equivalent | The sentence, the price of each card with its label for screen readers, and the marks |
| Reduced-motion alternative | The same fade, which does not move. Without movement the cards change at once |
| Performance budget | CSS only. Ends by itself after 0.25 s |
| Frames to record | The second part after a fare of 14 in the first and a question to the student ticket |

## Storyboards of version 0.5

The lesson _Polymorphism_. Its pictures move with CSS keyframes that the recorded step starts, as in versions 0.2 to 0.4 ([ADR 0015](../decisions/0015-animation.md)). A payment plays in five beats of 0.3 s, which [`checkoutPicture.ts`](../../apps/web/src/features/lessons/polymorphism/checkoutPicture.ts) names: the checkout asks, the object that was handed over is asked, its own `pay` runs, its money changes or it says no, and the receipt prints the answer. The lessons that count in beats share one helper for them since this version, [`beats.ts`](../../apps/web/src/features/visualizer/beats.ts) with [`_beats.scss`](../../apps/web/src/styles/_beats.scss). Every mark stays after the movement, so the order of a payment can still be read. A payment ends after 1.45 s, so the checkout has no button that stops movement (rule 3).

### 16. One call, four answers

| Field |  |
| --- | --- |
| Educational objective | The checkout asks every way to pay with the same words and never asks what it got. Each object answers with the `pay` of its own class, so one call does four different things |
| Initial state | The checkout with the bill of 18, the speech bubble _Pay 18, please._ and a receipt that says _Nobody has paid yet._ Below it, one row for each way to pay: the card with 40, cash with 30, the phone wallet with 25 and the bank transfer with 60, each with the rule that its class writes |
| Final state | After paying by card: the row of the card is outlined and has the mark _Asked to pay_ on its top edge. Its rule _Asks the bank to agree_ is filled and marked as the one that ran, its money reads 22, and the receipt says _Approved by the bank_. The other rows say _No change_ |
| Learner action | Chooses a way to pay under _Hand over_ and presses _Pay 18_. The choice is a group of radio buttons, so it is one stop for the Tab key, and the arrow keys move within it |
| State transitions | `checkout(card, 18)` calls `pay(18)` of the object that it got. The card asks the bank, which agrees while the money covers the bill. Cash hands over notes of 10 and takes the change: 20, and 2 back. The wallet shows a code to scan. The money of the bank transfer is pending until the next day |
| Timeline | At 0 s the bubble rises into place. At 0.3 s the row that was handed over gets its outline, and _Asked to pay_ pops onto its edge. At 0.6 s its rule fills with color and gets the mark that it ran. At 0.9 s the old amount slides up and out while the new one slides in from below. At 1.2 s the receipt takes on the color of the answer, which comes out of the top of the slip as from a printer. Everything ends after 1.45 s |
| Camera direction | Fixed. The rows keep their places, and the receipt keeps its size between payments, so the page does not jump |
| Easing | The standard curve. The mark pops a little past its size and settles |
| Code synchronization | In developer mode the bubble holds the one line `return payment.pay(bill)`, the same for every way to pay. Each row names its object and its class, such as `card: Card`, with `pay(amount)`, and the receipt shows what `pay` returned, such as `"approved"`. The program gains `checkout(card, 18)`, and the code tab marks the `pay` that ran |
| Narration or captions | _The checkout asked the card to pay, without asking what it is. It answered in its own way. The bank approved the payment of 18. The card has 22 left._ |
| Text equivalent | The caption, the mark of the rule that ran, which screen readers read as _ran_, the state table and the transcript |
| Reduced-motion alternative | The same beats with fades and changes of color only. Nothing rises, pops or slides |
| Performance budget | CSS only. Ends by itself after 1.45 s |
| Frames to record | Every payment plays the same five beats, so the movement is recorded once, in storyboard 18 |

### 17. Each says no in its own way

| Field |  |
| --- | --- |
| Educational objective | A refusal is an answer too. Each way to pay says no in the words of its own class, and the checkout asked in the same way as before |
| Initial state | As at the end of storyboard 16 |
| Final state | After cash is asked a second time: its row is outlined with _Asked to pay_, and its rule ran. Its money stays at 12 with a cross beside it, which screen readers read as _Not enough_. The receipt turns to the color of a refusal and says _Not enough cash_ |
| Learner action | Pays again with a way to pay whose money no longer covers the bill. The button stays enabled, because the refusal is what the step teaches |
| State transitions | The bank declines the card, cash is short, the wallet asks to be topped up first, and the bank refuses a transfer. A refusal changes no money |
| Timeline | The five beats of storyboard 16. At 0.9 s the cross appears instead of a new amount, and at 1.08 s it shakes for 0.3 s |
| Camera direction | Fixed |
| Easing | The standard curve. The shake is ease-in-out |
| Code synchronization | The receipt shows the value that `pay` returned, such as `"not enough cash"`, and the program gains the call |
| Narration or captions | _The checkout asked the cash to pay, without asking what it is. It answered in its own way. The purse holds only 12, less than the bill. Nothing changed._ |
| Text equivalent | The caption, the cross with its words for screen readers, the state table and the transcript |
| Reduced-motion alternative | The cross fades in at the same beat and does not shake |
| Performance budget | CSS only. Ends by itself after 1.45 s |
| Frames to record | The end state in dark Arabic, on a phone and on a desktop |

### 18. A new kind pays, and the checkout stays the same

| Field |  |
| --- | --- |
| Educational objective | A new class can join without a change to the code that calls it. The instant transfer is a kind of bank transfer whose own `pay` replaces the one that it inherits, and the checkout runs it without asking what it got |
| Initial state | As at the end of storyboard 16, with an empty place below the bank transfer that says _Instant transfer: Not added yet_, and the button _Add the instant transfer_ |
| Final state | The instant transfer hangs below the bank transfer on a line. Its row is outlined with _Asked to pay_. Its own rule _Sends the money, which arrives at once_ ran and carries the tag _Instead of the bank transfer_. Below it stand _From the bank transfer_, _Did not run_ and the rule of the bank transfer, crossed out. Its money reads 42, and the receipt says _Arrived at once_ |
| Learner action | Presses _Add the instant transfer_, which moves the focus to _Pay 18_, and pays with the instant transfer. The prediction step asks first what will happen |
| State transitions | Adding creates `InstantTransfer(60)` and changes neither the checkout nor the other classes. `checkout(instant, 18)` runs the `pay` of `InstantTransfer`, which overrides the one of `BankTransfer` |
| Timeline | When it is added, the new row slides down into its place and fades in within 0.3 s, with the mark _New_, and the receipt says _A new way to pay was added. The checkout did not change._ When it pays, the five beats of storyboard 16 follow. At 0.6 s, while its own rule fills, the inherited rule is crossed out and _Did not run_ fades in |
| Camera direction | Fixed. The other rows keep their places |
| Easing | The standard curve |
| Code synchronization | In developer mode the row names `instant: InstantTransfer` with `extends BankTransfer`, or `InstantTransfer(BankTransfer)` in Python. Its method reads `override pay(amount)` in TypeScript and `pay(amount)` in Python, with the tag _overrides_, and the receipt shows `"arrived"`. The code tab marks the method that overrides |
| Narration or captions | _The checkout asked the instant transfer to pay, without asking what it is. It is a kind of bank transfer with its own way to pay, so the way of the ordinary bank transfer did not run. The transfer of 18 arrived at once. The account has 42 left._ |
| Text equivalent | The caption, the marks _ran_ and _Did not run_, the state table and the transcript |
| Reduced-motion alternative | The same beats with fades only. The new row fades in where it stands |
| Performance budget | CSS only. Ends by itself after 1.45 s |
| Frames to record | 0.15, 0.45, 0.75, 1.05 and 1.5 s of the payment, and 0.45 and 1.05 s with reduced movement |

### 19. The same idea with a media player

| Field |  |
| --- | --- |
| Educational objective | Polymorphism is not about payments. A player presses Play on every item of its playlist without asking what it is, each kind plays in its own way, and a new kind joins without a change to the player |
| Initial state | Two parts of one step, each with the same tree: `Media` above, and below it on a line the song, the film and the podcast, each _a kind of media_. The song uses the play of Media, the film and the podcast have _Its own play_. The first part offers _Add a radio station_ |
| Final state | First part: the radio station has joined with the mark _New_, and the sentence says _A radio station joined the playlist. The player did not change._ Second part, after Play on the podcast: its own play is filled, _Continues where you stopped_ stands below it, and the play of Media is crossed out and says _Did not run_ |
| Learner action | Presses _Add a radio station_, which moves the focus to Play on the radio station, and Play on any item. Both parts show the one playlist |
| State transitions | The song writes no play, so the play of `Media` runs. Every other kind runs its own |
| Timeline | The card that played fades in within 0.25 s, and its marks 0.15 s later |
| Camera direction | Fixed |
| Easing | The standard curve |
| Code synchronization | The statement beside the buttons, such as `podcast.play()` or `playlist.append(Radio())`. In developer mode the cards name their classes and show `play()` or `override play()` |
| Narration or captions | _The podcast ran its own play: it continues where you stopped. The player did not ask what it is._ It is a status message, so a screen reader announces it while the focus stays on the button |
| Text equivalent | The sentence and the marks _ran_ and _Did not run_ |
| Reduced-motion alternative | The same fade, which does not move. Without movement the cards change at once |
| Performance budget | CSS only. Ends by itself after 0.4 s |
| Frames to record | Both parts after adding the radio station and playing the podcast |

## Storyboards of version 0.6

The lesson _Object relationships_ asks one question of two wholes: what happens to the parts when the whole disappears? The house makes its rooms itself, and the team is put together from players who were there before it. Every change plays in beats of 0.3 seconds, like the checkout.

### 20. A house brings its rooms, a team gathers its players

| Field |  |
| --- | --- |
| Educational objective | Both wholes have parts, but they got them in different ways. The house makes its rooms when it is built, and nothing else holds them. The team is put together from players who existed before it |
| Initial state | An empty plot with the sign _No house yet_. Beside it a bench with three players, Mia, Sam and Lea, and an empty frame _No team yet_ |
| Final state | The house stands on the plot with its three rooms inside its walls: the kitchen, the living room and the bedroom, each marked _Made by the house_. The frame of the team holds a badge with a link for each player, and each player keeps standing on the bench with the mark _In the team_ |
| Learner action | Presses _Build the house_, then _Put the team together_ |
| State transitions | `build` creates the house, and the house creates its three rooms. `form` creates the team with the three players, who exist already. Both are refused, with the reason in words, when the house or the team exists already |
| Timeline | The house: at 0 s the walls rise, at 0.3 s the kitchen appears inside them, at 0.45 s the living room and at 0.6 s the bedroom. Everything ends after 0.9 s. The team: at 0 s the frame appears, and its badges appear one after another at 0.3 s, 0.45 s and 0.6 s. Everything ends after 0.9 s |
| Camera direction | Fixed. The plot, the bench and the frame of the team keep their places in every step, so that the parts can be compared |
| Easing | The standard curve. The walls rise without bouncing |
| Code synchronization | In developer mode the house is `house: House` and each room `Room("kitchen")` and so on, inside its walls. The class marks the line in which the house makes its rooms, `self._rooms = [Room("kitchen"), …]`. The team is `team: Team`, and each player `mia: Player` and so on, created by the program before the team. The program gains `house = House()` and `team = Team([mia, sam, lea])` |
| Narration or captions | _The house was built, and it made its three rooms itself: the kitchen, the living room and the bedroom. Nothing else has them._ After the team: _The team was put together from Mia, Sam and Lea, who were there before it._ |
| Text equivalent | The caption, the marks of the rooms and the players, the state table and the transcript |
| Reduced-motion alternative | The same beats with fades only. Nothing rises or grows |
| Performance budget | CSS only. Ends by itself after 0.9 s |
| Frames to record | The movement of the parts is recorded in storyboards 21 and 22 |

### 21. The house is demolished, and its rooms go with it

| Field |  |
| --- | --- |
| Educational objective | When a whole goes, the parts that only it had go with it. Nothing else reaches them any more |
| Initial state | As at the end of storyboard 20 |
| Final state | The plot is empty again and says _No house yet_. The rooms went with the house. The players and the team did not change |
| Learner action | Presses _Demolish the house_ |
| State transitions | `demolish` removes the house, and with it its rooms. It is refused when there is no house |
| Timeline | At 0 s the house still stands as before, drawn once more for its exit and hidden from screen readers, which hear the caption. At 0.3 s the house and its rooms turn dashed and get the mark _Nothing reaches it_. At 0.6 s they fade out together. At 0.9 s the sign _No house yet_ appears where the house stood, and the plot keeps the height of the house until the next step. Everything ends after 1.2 s |
| Camera direction | Fixed |
| Easing | The standard curve. Nothing falls or breaks: the lesson is about who reaches the rooms, not about rubble |
| Code synchronization | The program gains `house = None` in Python and `house = null` in TypeScript. In developer mode the name `house` points to nothing. Nothing in the program refers to the house now, and only the house referred to its rooms, so none of the four can be reached. Python and JavaScript may then remove them, at a moment that each implementation chooses |
| Narration or captions | _The house was demolished. Its rooms went with it, because nothing else had them._ In developer mode: _`house` points to nothing now. Nothing reaches the house, and only the house reached its rooms, so the language may remove all four._ |
| Text equivalent | The caption, the mark _Nothing reaches it_, the state table without the house and its rooms, and the transcript |
| Reduced-motion alternative | The same beats with fades and changes of color only. The mark _Nothing reaches it_ stays for the same time |
| Performance budget | CSS only. Ends by itself after 1.2 s |
| Frames to record | 0.15 s with the house as before, 0.45 s with the dashed house and its mark, 0.75 s while it fades, and 1.2 s with the empty plot. With reduced movement, 0.45 s and 1.2 s |

### 22. The team is dissolved, and the players stay

| Field |  |
| --- | --- |
| Educational objective | When a whole goes, the parts that exist on their own stay. They were there before it, and other names still reach them |
| Initial state | As at the end of storyboard 20 |
| Final state | The frame says _No team yet_, and its badges are gone. Mia, Sam and Lea still stand on the bench, now with the mark _Still here_ |
| Learner action | Presses _Dissolve the team_ |
| State transitions | `dissolve` removes the team, and the players keep existing. `form` can put them together again. Dissolving is refused when there is no team |
| Timeline | At 0 s the frame with its badges is drawn once more for its exit. At 0.3 s it turns dashed. At 0.6 s it fades, and each player gets the mark _Still here_. At 0.9 s the sign _No team yet_ appears. Everything ends after 1.2 s |
| Camera direction | Fixed |
| Easing | The standard curve |
| Code synchronization | The program gains `team = None` or `team = null`. `mia`, `sam` and `lea` still refer to their players, so they stay reachable, and the state table still shows them |
| Narration or captions | _The team was dissolved. Mia, Sam and Lea are still here and can play in another team._ |
| Text equivalent | The caption, the marks _Still here_, the state table with the three players and the transcript |
| Reduced-motion alternative | The same beats with fades only |
| Performance budget | CSS only. Ends by itself after 1.2 s |
| Frames to record | 0.15 s before the change shows, 0.45 s with the dashed frame, and 1.2 s with the marks and the sign. The fades of reduced movement are recorded for the house in storyboard 21 |

### 23. The house keeps its rooms, and a player may leave

| Field |  |
| --- | --- |
| Educational objective | A whole decides what may be taken from it. This house hands out no room, which is what keeps its rooms its own. A player may leave the team and is still a player |
| Initial state | The house and the team stand, as at the end of storyboard 20 |
| Final state | After _Take the kitchen out_: the house is unchanged, and the kitchen has the color of a warning and the mark _Kept by the house_. After _Sam leaves_: the badge of Sam is gone from the frame, Sam stands on the bench with _Still here_, and the team plays on with Mia and Lea |
| Learner action | Presses _Take the kitchen out_, then _Sam leaves_ |
| State transitions | `take` with a room is refused, because the house offers no way to take a room (`kept-by-house`), and without a house there is nothing to take (`no-house`). `leave` takes a player out of the team and leaves the player as before, and `join` brings the player back. Leaving is refused for a player who is not in the team (`not-in-team`), joining for one who is in it already (`in-team-already`), and both when there is no team (`no-team`) |
| Timeline | The refusal: at 0 s the kitchen takes the color of a warning and the mark _Kept by the house_, and shakes once. Everything ends after 0.3 s. Leaving: at 0 s the badge of Sam is gone, and at 0.6 s Sam gets _Still here_. Everything ends after 0.9 s |
| Camera direction | Fixed |
| Easing | The standard curve. The shake is short and small |
| Code synchronization | The refusal is no error of the language: the class `House` simply offers no method that gives a room away, and `_rooms` is its own. The code panel says so, and the caption shows the line that is not in the class. Leaving is `team.remove(sam)` |
| Narration or captions | _The house keeps its rooms. It offers no way to take the kitchen out._ Then: _Sam left the team and is still on the bench. The team plays on with Mia and Lea._ |
| Text equivalent | The caption, the marks, the state table and the transcript |
| Reduced-motion alternative | The kitchen does not shake. It takes the color of a warning and the mark _Kept by the house_ as with movement, and the mark of Sam fades in |
| Performance budget | CSS only. Ends by itself after 0.9 s |
| Frames to record | The kitchen that the house keeps, in the colors of the page and in those of the system, because its color and its mark are the change. A frame inside the shake would show little: the kitchen moves 3 pixels and is back in its place halfway through |

### 24. The same question with a book and a library

| Field |  |
| --- | --- |
| Educational objective | The question works for new objects: does the part go with its whole? A book is printed with its pages, and a library collects books that were printed elsewhere |
| Initial state | The library holds the novel with three pages and the atlas with two. Both parts of the step show this one library |
| Final state | After _Recycle the novel_: the novel is gone, and its pages with it. After _Close the library_: the library is dashed, holds nothing and has the mark _Closed_, and its books stand on their own below it, each with the mark _Still here_. After both, only the atlas stands there, in both parts |
| Learner action | Presses _Recycle the novel_ in the first part and _Close the library_ in the second, in either order |
| State transitions | Recycling removes the novel with its pages. Closing removes the library and leaves its books, and the novel can still be recycled afterwards. A second press finds its whole gone already, changes nothing and says so. The library stays as it is when the learner leaves the step and comes back, until the page is loaded again or the learner starts the lesson over |
| Timeline | None. The change shows at once, and the marks _Closed_ and _Still here_ carry it. The movement of a whole that goes is shown in storyboards 21 and 22 |
| Camera direction | Fixed |
| Easing | None |
| Code synchronization | In developer mode the books are `novel: Book` and `atlas: Book`, and the library is `library: Library`. When it closes, its name becomes `library = None` in Python or `library = null` in TypeScript, in place of the mark _Closed_. The buttons read `novel = None` and `library = None`, with `null` in TypeScript. After a press, in both modes, the line of the press stands in the row of its button, with a semicolon in TypeScript |
| Narration or captions | Each part speaks only of its own button, so a press in one part is not announced in the other. That is why the second part speaks of the atlas alone, which the first part cannot change. The first part: _The novel has three pages, the atlas two._ After the press: _The novel was recycled. Its pages went with it, because nothing else had them._ After a second press, or when the learner comes back: _The novel was recycled already, and its pages went with it. Nothing is left to recycle._ The second part: _The atlas stands in the library, with its two pages._ After the press: _The library closed. The atlas is still there and can go to another library._ After a second press, or when the learner comes back: _The library closed already. The atlas is still there and can go to another library._ |
| Text equivalent | The sentence below the picture, which screen readers announce, the marks _Closed_ and _Still here_, and the names of the books in the list of each part |
| Reduced-motion alternative | Nothing moves in any setting |
| Performance budget | No movement. One store keeps the library for both parts, records nothing and starts over with the lesson |
| Frames to record | `library.png`: both parts after both presses, on a desktop, so that both show the same library |

## Storyboards of version 0.7

The lesson _Names and objects_ is the first part of the memory visualizer. The boards of labels stand for the call stack and the shelf of jars for the heap, and an arrow runs from each label to the jar it points to. Like the checkout and the assembly laboratory, a change plays in beats of 0.3 s, with CSS keyframes that the recorded step starts ([ADR 0015](../decisions/0015-animation.md)): at 0 the request starts, at 1 a moved arrow is drawn or a reading arrives, at 2 a jar or a board that nothing reaches any more fades, and at 3 an empty shelf says so. The arrows are measured on the page, as [ADR 0021](../decisions/0021-arrows-measured-from-the-page.md) says. They are hidden from screen readers, because every label also says in words which jar it points to. The longest change ends after 1.2 s, so the laboratory has no button that stops movement (rule 3).

### 25. Two labels on one jar

| Field |  |
| --- | --- |
| Educational objective | A label is not the sample. Two labels can point to one jar, and a reading added through one of them shows through the other, because there is only one jar |
| Initial state | The board of the lab with the labels Today and Backup, which point to no jar, and an empty shelf with the sign _No sample yet_ |
| Final state | Jar 1 stands on the shelf with the reading 12. Today and Backup both say _→ Jar 1_, and an arrow runs from each of them to the jar. Both labels are green, because both show the new reading |
| Learner action | Presses _New sample_ under Today, then _Same jar as Today_ under Backup, then _Add a reading_ under Today. In the step _Predict_, the button _Add the reading through Today_ does what is missing of the first two and then adds the reading, after the learner has chosen an answer |
| State transitions | `create` puts a new sample in a new jar and points the label to it. `alias` points a label where the other label points, and adds no jar. `add` puts the reading of the label into its jar: 12 through Today and 9 through Backup. An `alias` to the jar that the label points to already changes nothing and says so. `add` is refused when the label points to no jar (storyboard 28) |
| Timeline | A new jar: at 0 s it appears on the shelf, and the label names it at once. At 0.3 s the arrow of the label is drawn to the jar, and its head appears at 0.63 s. Everything ends after 0.8 s. A second label: its arrow is drawn in the same way at 0.3 s. A reading: at 0.3 s it appears in the jar, and at 0.45 s every label that points to the jar turns green. Everything ends after 0.75 s |
| Camera direction | Fixed. The boards stand at the start of the line and the shelf at its end, so in Arabic the shelf is on the left. On a narrow screen the shelf stands below the boards, and the arrows run along the end of the line |
| Easing | The standard curve. A new jar comes down by 0.5 rem as it appears. Arrows that end at one jar arrive at different heights, so that each head stays visible |
| Code synchronization | In developer mode the board is the _Frame of the program_ with the names `today` and `backup`, the shelf is the _Heap_, and each jar is an object, such as _object #1_ `Sample` with `readings: [12]`. The buttons are the statements themselves: `today = Sample()`, `today = new Sample()` in TypeScript, then `backup = today` and `today.add(12)`. The code panel marks the constructor of `Sample` for a new sample and the method `add` for a reading. Pointing a name somewhere runs no method, so `backup = today` marks nothing |
| Narration or captions | _A new sample stands in jar 1, and Today points to it._ Then: _Backup now points to jar 1, the same jar as Today. No jar was added._ Then: _Through Today, jar 1 got the reading 12. Backup points to the same jar and shows the reading too._ In developer mode the last one says: _12 was appended to the readings of object #1 through today. backup refers to the same object and sees the reading too._ |
| Text equivalent | The caption, the words _→ Jar 1_ on each label, the state table with the labels and the samples at this step, and the transcript |
| Reduced-motion alternative | The same beats with fades only. The jar does not come down, and an arrow fades in at 0.3 s instead of being drawn |
| Performance budget | CSS only. Ends by itself after 0.8 s |
| Frames to record | The reading through Today: 0.3 s before it shows, and 0.6 s with the reading and both labels turning green |

### 26. A label moves, and a jar that no label reaches goes

| Field |  |
| --- | --- |
| Educational objective | Pointing a label to a new sample moves the label, not the jar. The jar keeps its readings for every other label that points to it. A jar that no label points to any more can never be found again, so the lab clears it away |
| Initial state | Today points to Jar 1, and Backup to no jar |
| Final state | Today points to Jar 2, a new and empty jar. Jar 1 is gone from the shelf |
| Learner action | Presses _New sample_ under Today a second time. A jar goes in the same way when the learner presses _Unhook_ under its last label, or points that label to the jar of the other one |
| State transitions | `create`, `alias` and `release` move only the label. A jar that no label reaches after the change leaves the shelf in the same step. A jar that another label still reaches stays, and the caption says which label keeps it |
| Timeline | At 0 s Jar 2 appears on the shelf, Today says _→ Jar 2_, and the old arrow of Today is gone. At 0.3 s the new arrow is drawn to Jar 2, with its head at 0.63 s. At the same time Jar 1, drawn once more for its exit and hidden from screen readers, turns dashed and gets the mark _No label points here_. At 0.6 s it fades. Its place on the shelf stays empty until the next step, so that nothing jumps. When the shelf is empty afterwards, its sign _No sample yet_ appears at 0.9 s. Everything ends after 0.9 s, or after 1.2 s with the sign |
| Camera direction | Fixed. A jar keeps its place on the shelf as long as it exists |
| Easing | The standard curve. The jar that goes does not fall or shrink. It turns dashed and fades, because the lesson is about who can still find it |
| Code synchronization | The program gains `today = Sample()` once more, `today = new Sample()` in TypeScript and JavaScript. In developer mode Jar 1 is _object #1_, and its mark says _Unreachable_. The caption adds when the language frees such an object: CPython at once, a JavaScript engine when its collector runs. The picture clears the jar at once in every language, which the [claims of the lesson](../curriculum/claims-and-sources.md#lesson-81-names-and-objects) list as a simplification |
| Narration or captions | _Today now points to a new sample in jar 2. Jar 1 did not move._ When Backup still points to Jar 1, the caption goes on: _Jar 1 stays on the shelf, because Backup still points to it._ When no label does: _No label points to jar 1 any more, so nobody can find it again. It is cleared from the shelf._ |
| Text equivalent | The caption, the words on each label, the state table without the jar that went, and the transcript |
| Reduced-motion alternative | The same beats with fades and the change of the border only. The new jar does not come down, and the arrow fades in at 0.3 s |
| Performance budget | CSS only. Ends by itself after 1.2 s at most |
| Frames to record | Today moving from Jar 1, which no other label reaches, to a new jar: 0.15 s while Jar 2 appears, 0.45 s with the arrow half drawn and Jar 1 dashed with its mark, 0.75 s while Jar 1 fades, and 1.2 s with the end state |

### 27. A measurement with a board of its own

| Field |  |
| --- | --- |
| Educational objective | A call gets a frame of its own, with names of its own. Its parameter points to the same jar as the label that it was given, so no jar is copied. When the call returns, its board goes with its label, and the reading stays in the jar, because the jar never belonged to the board |
| Initial state | Today points to Jar 1 |
| Final state | During the measurement: the board of the measurement lies on top of the board of the lab, its label Sample points to Jar 1 as well, the jar has the reading 7, and the board of the lab says _Waits for the measurement_. After _Finish the measurement_: the board of the measurement is gone, and Jar 1 keeps the reading 7 |
| Learner action | Presses _Measure it_ under Today, then _Finish the measurement_ |
| State transitions | `call` lays a board on top whose label Sample points to the jar of the label, and adds the reading 7 to that jar. It is refused when the label points to no jar. While the measurement runs, every request except `return` is refused, because the lab waits (storyboard 28). `return` removes the board with its label, and is refused when no measurement runs |
| Timeline | The call: at 0 s the board is laid on top of the stack. At 0.3 s the arrow of Sample is drawn to the jar, with its head at 0.63 s. At 0.6 s the reading 7 appears in the jar. Everything ends after 0.85 s. The return: at 0 s the arrow of Sample is gone, and the board, drawn once more for its exit and hidden from screen readers, still looks as before. At 0.3 s it turns dashed, and at 0.6 s it fades. Everything ends after 0.9 s |
| Camera direction | Fixed. The newest board lies on top, as on a stack. The board of the lab moves down at once to make room for it, and the place of a board that went stays empty until the next step |
| Easing | The standard curve. The board of the measurement comes down by 0.75 rem as it is laid on |
| Code synchronization | In developer mode the board of the measurement is the _Frame of measure_ with the parameter `sample`, and the board of the program _Waits until measure returns_. The button _Measure it_ is `measure(today)`, and the code panel marks the function `measure`, whose `sample.add(7)` adds the reading. The return is no statement of the program: the button _Return from measure_ ends the function, and its frame with it |
| Narration or captions | _The measurement started with a board of its own. Its label Sample points to jar 1, the jar of Today, and the reading 7 went into it._ Then: _The measurement is finished, and its board went with the label Sample. Jar 1 keeps the reading, because Today still points to it._ |
| Text equivalent | The caption, the mark _Waits for the measurement_, the state table, which lists the labels of both boards, and the transcript |
| Reduced-motion alternative | The same beats with fades only. The board does not come down, and the arrow fades in at 0.3 s |
| Performance budget | CSS only. Ends by itself after 0.9 s |
| Frames to record | The call: 0.15 s while the board is laid on, 0.45 s with the arrow of Sample half drawn, and 0.75 s while the reading appears. The return: 0.3 s with the dashed board, and 0.75 s while it fades. With reduced movement: 0.45 s while the arrow fades in, and 0.75 s while the reading appears |

### 28. A label without a jar, and a lab that waits

| Field |  |
| --- | --- |
| Educational objective | A label that points to no jar has no sample to work with, so its request changes nothing. Python stops with an `AttributeError` at such a line, and TypeScript does not compile it. While a measurement runs, the lab can only wait for it |
| Initial state | Backup points to no jar. Or a measurement runs |
| Final state | Nothing changed. The label without a jar, or the board of the lab, has the color of a warning, and the caption says why |
| Learner action | Presses _Add a reading_ or _Measure it_ under a label that points to no jar. Or presses any button of the lab while a measurement runs |
| State transitions | `add` and `call` are refused with `no-object` when the label points to no jar. Every request except `return` is refused with `measuring` while a measurement runs. Neither changes the state, and the program gains no line |
| Timeline | At 0 s the label or the board takes the color of a warning and shakes once. Everything ends after 0.3 s |
| Camera direction | Fixed |
| Easing | The standard curve. The shake is short and small, 3 pixels to each side |
| Code synchronization | In developer mode the caption names the reaction of each language: _backup refers to None, so there is no Sample to work with. Python would stop with an AttributeError. Nothing changed._ In TypeScript it says that the line would not compile. [`memory-parity.test.ts`](../../packages/language-adapters/test/memory-parity.test.ts) runs both programs and confirms both reactions |
| Narration or captions | _Backup points to no jar, so there is no sample to work with. Nothing changed._ While a measurement runs: _The lab waits until the measurement is finished. Nothing changed._ |
| Text equivalent | The caption, the unchanged state table and the transcript |
| Reduced-motion alternative | Nothing shakes. The color of the warning appears as with movement |
| Performance budget | CSS only. Ends by itself after 0.3 s |
| Frames to record | The label without a jar after _Add a reading_, in the colors of the page. The waiting lab in the colors of the system, which have no color for a warning, so an outline in the color of the selection marks the board. A frame inside the shake would show little |

### 29. The same idea with a shared document

| Field |  |
| --- | --- |
| Educational objective | The idea works outside the lab. A link to a shared document is a second name for it, so a correction through the link is in the document that the colleague sees. A copy is a document of its own, and its change stays with it |
| Initial state | Your link leads to the shared document, whose text has a spelling mistake: _Helo_ |
| Final state | After _Correct the spelling through the link_: the shared document says _Hello_, with a green background as the change. After _Make a copy and change it_: your copy stands below it with a dashed border and says _Hi_, and the shared document keeps its text |
| Learner action | Presses _Correct the spelling through the link_ in the first part of the step and _Make a copy and change it_ in the second, and answers the question of each part |
| State transitions | None in the engine. One store keeps whether the document was corrected and whether a copy exists, so both parts of the step show the same documents. It starts over with the lesson. Each part speaks only of what its own button changed |
| Timeline | None. A change shows at once, and the changed text keeps its green background |
| Camera direction | Fixed. The link stands above the shared document, and the copy appears below it |
| Easing | None |
| Code synchronization | The program `documents` of the step prints `Hello` and then `Hello Hi`, in Python and in TypeScript. In developer mode the link is `link` and the documents are `shared: Document` and `own: Document`. Each button is the first line that it runs, such as `own = Document(shared.text)` in Python, and after a press all its lines are shown below it |
| Narration or captions | _You corrected the shared document itself through the link, so your colleague sees the correction too._ Then: _Your copy is a document of its own. Its change did not reach the shared document._ |
| Text equivalent | The sentence below the documents, which a screen reader announces, and the texts of the documents themselves |
| Reduced-motion alternative | Nothing moves, with any setting |
| Performance budget | No animation |
| Frames to record | The end state after both buttons, on the whole page |

## How the storyboards are checked

| Question | Check |
| --- | --- |
| Does every frame look as planned? | Sixty-five frames are reference pictures: five each of storyboards 1, 2, 7, 10, 13, 14, 18 and 27, four each of storyboards 21 and 26, three of storyboard 22 and two of storyboard 25, and two each of storyboards 7, 10, 14, 18, 21 and 27 with reduced movement. A test stops the animation at exactly that millisecond. The end states that storyboards 11, 12, 15, 17, 19, 23, 24, 28 and 29 ask for are pictures of their own: each coffee machine after _By hand_, both light switches, the tickets, the refusal of the cash, the media player, the kitchen that the house keeps, the book and the library, the label without a jar, the waiting lab and the laboratory of the house in the colors of the system, and the two documents |
| Does the picture show the right state? | One object feeds the picture, the table, the code and the sentence, and tests compare them |
| Does it stop? | One test counts the frames that our script asks for with a parked, a driving and a paused car. Another one pauses both demonstrations on the start page and compares pictures |
| Does the lesson work without it? | The complete journey of each lesson runs a second time with animation off |

## Outlines of the planned experiences

Each becomes a complete storyboard before it is built. The outline fixes the question, because a picture without one turns into decoration. The bank machine became storyboards 7 to 9, the coffee machine storyboards 10 to 12, the vehicles storyboards 13 to 15, the checkout storyboards 16 to 19, the assembly laboratory of object relationships storyboards 20 to 24, and the first part of the memory visualizer storyboards 25 to 29.

| Experience | Question of the learner | What the learner does | The moment that has to be visible |
| --- | --- | --- | --- |
| SOLID refactoring | Why is this code hard to change? | Makes one change before and after the refactoring | The number of touched classes shrinks while the tests stay green |
| Design patterns | Which problem does this pattern solve? | Adds a requirement to a program with and without the pattern | Which part changes, and which part does not have to |
| Time travel debugging | When did this value become wrong? | Walks backward from the wrong output | Code, call stack, variables and output belong to the same step |

Three-dimensional scenes start with Object City in phase 5. Rendering then adapts its quality to the device, and every scene gets the same text equivalents as the pictures here.

## Template

```text
Number and name

Educational objective:        one sentence the learner can say afterwards
Initial state:
Final state:
Learner action:               what is predicted, what is pressed
State transitions:            commands of the engine, including the refused ones
Timeline:                     start and end of each part, in seconds
Camera direction:
Easing:
Code synchronization:         which statement, which part of the class
Narration or captions:        the exact sentence
Text equivalent:              what somebody reads who does not see the picture
Reduced-motion alternative:   what replaces the movement, without losing information
Performance budget:           tool, size, when it stops
Frames to record:             at least the first, the decisive and the last one
```
