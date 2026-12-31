# Demonstration in three minutes

For a presentation at the university. One person speaks and clicks. Rehearse it twice with a clock.

**The one thing the audience should remember:** Two objects from one class are two things. Change one, and the other stays as it is.

## Before you start

- [ ] Run the production version: `pnpm build`, then `pnpm preview`. Without an installed pnpm, write `npx pnpm build` and `npx pnpm preview`. Once the packages are installed, the app needs no internet. Open `http://localhost:4173/en`.
- [ ] Use a private window, so that the workshop is empty.
- [ ] Make the window as large as the screen. In the lesson, zoom out until you see the table below the cars, usually 80%.
- [ ] _Display_: light theme for a bright room, _Animation_ on _Full_.
- [ ] Switch off notifications.
- [ ] Keep the [pictures](#if-something-goes-wrong) open in a second window.

## Script

| Time | Do | Say |
| --- | --- | --- |
| 0:00 | Show the start page. Do not click yet | "One factory, one blueprint, two identical cars. In a moment I will start Car A. What will Car B do? Who thinks that it starts too?" |
| 0:20 | Press _Start too_, the wrong answer | "Car B stayed off. The app does not say 'wrong'. It shows what happens and explains why. The blueprint is a **class**. Each car is an **object**, with a state of its own. That is the whole idea, and it is easy to get wrong." |
| 0:45 | _Learn_, then the step _Experiment_. Press _Build a car_ twice, _Start engine_, _Accelerate_ twice | "Now I do it myself. Watch four things at once: the picture, the sentence, the table and the code. Car A drives at 20. Every time, the app also says what did **not** change." |
| 1:15 | Press _Refuel_ | "A moving car refuses to be refueled, and it says why. An object protects its own state. That is the next lesson." |
| 1:30 | Press _Previous step_ four times, then _Next step_ three times | "I can go back in time. This is no film. Each step is the real state at that moment, so I can stop wherever a student has a question." |
| 1:50 | Choose _Developer_, then the tab _Code_, then _TypeScript_ | "The same cars, now for programmers. These are the statements behind my clicks, in Python, and here in TypeScript. The idea stays, the spelling changes." |
| 2:10 | Press _العربية_ | "And the same moment in Arabic, from right to left. My cars are still here, and the English terms stand next to the Arabic ones." |
| 2:25 | Leave the page as it is | "How do we know that the animation tells the truth? A test runs the Python class, the TypeScript class and this simulation with the same actions, and compares every result. If one of them differed, the test would fail." |
| 2:45 | Open _Roadmap_ | "This is the first of six open lessons, in a course with nineteen modules. An instructor has not reviewed the texts yet. That is our next step, and you are invited to help. Thank you." |

## Three more minutes: the second lesson

**The one thing to remember:** An object that keeps its own rules cannot be pushed into a wrong state, whatever the code outside does.

| Time | Do | Say |
| --- | --- | --- |
| 0:00 | On the roadmap, open the lesson of module 3, _Encapsulation_ | "Two places hold the same 100: a cash box and a cash machine. Only one of them can protect itself." |
| 0:20 | _Write directly_: write 1000 into the cash box | "Anybody can write into the cash box. It says 1,000 now, but its list of changes still adds up to 100. The object contradicts itself." |
| 0:40 | Write 1000 into the cash machine | "The cash machine has no setter for its balance. The language refuses before any rule is asked." |
| 1:00 | _Experiment_: ask the cash machine for 600 | "Watch the three lamps. Above 0: passed. At most 500 at once: failed. The third is not asked any more. Refused, and nothing changed." |
| 1:25 | Type 1200 and take it out of the cash box | "The cash box pays out more than it holds and goes below zero, to −200. Nobody asked." |
| 1:45 | Choose _Developer_, then _Read the code_ | "The balance is private, and deposit and withdraw check every request before they change anything. Python refuses the assignment with an `AttributeError` while the program runs. TypeScript refuses it before the program runs." |
| 2:15 | _Try a new example_: press _Set credit to 100_ on the meter | "One careless method is enough to break the rule again. Private fields alone protect nothing. The methods decide." |
| 2:40 | Leave the page as it is | "A test gives the same requests to the classes in Python, TypeScript, JavaScript, Java and C# and to this simulation. It checks that the cash box breaks both rules and the cash machine none." |

## Three more minutes: the third lesson

**The one thing to remember:** Whoever uses an object needs its promise, not its inside. Two objects can keep the same promise in different ways.

| Time | Do | Say |
| --- | --- | --- |
| 0:00 | On the roadmap, open the lesson of module 4, _Abstraction_ | "Two coffee machines with the same buttons. From the outside you cannot tell them apart." |
| 0:15 | _Meet the two_: press _Brew_ for both machines | "Both made a cup, and both tanks lost one cup of water. That is their contract: _Brew_ gives a cup, or says no when the tank is empty. _Fill_ fills the tank." |
| 0:40 | _Look inside_: press _See inside_, then _By hand_ for the bean machine | "Now the housings are transparent. The bean machine grinds, heats and pumps, and anybody may call these steps. A program that does them itself works here." |
| 1:05 | _Predict_: choose an answer, then _Try it on the capsule machine_ | "The capsule machine pierces a capsule instead of grinding, and its steps are private. The same program stops at its first line: there is no step called grind. Nothing changed. Whoever relied on the inside of one machine cannot use the other one." |
| 1:35 | _Experiment_: brew with the bean machine until it makes no coffee, then press _Fill_ | "An empty tank is part of the promise. The machine says no, and its button stays enabled, because the refusal belongs to the contract." |
| 1:55 | Choose _Developer_, then _Read the code_ | "Python names the contract with a `Protocol`, TypeScript with an `interface`. Calling `grind` on the capsule machine fails in Python while the program runs, and TypeScript refuses it before it runs." |
| 2:20 | _Try a new example_: change the bulb, then try the smart bulb | "Whoever presses a light switch does not know which bulb is in the lamp, and does not need to. A smart bulb that lights only every second time breaks that promise." |
| 2:45 | Leave the page as it is | "A test gives the same requests to both machines in Python, in TypeScript and in this simulation. It also asks Python and the TypeScript compiler how they refuse a missing step, so that the code panel says what really happens." |

## Three more minutes: the fourth lesson

**The one thing to remember:** A subclass takes over what its base class writes. A call looks in the class of the object first and then climbs, so a change in the base class reaches every subclass that uses it.

| Time | Do | Say |
| --- | --- | --- |
| 0:00 | On the roadmap, open the lesson of module 5, _Inheritance_ | "A car, a motorcycle and a truck. Everything that every vehicle has, the wheels, the speed, accelerate, brake and honk, is written once, in Vehicle." |
| 0:15 | _Meet the family_: press _Build_ for the car, the motorcycle and the truck | "Watch the truck. It hands its six wheels to Vehicle first. Vehicle sets the wheels and the speed, and only then does the truck add its cargo bed. One object, built from the top down." |
| 0:40 | _Shared behavior_: press _Honk_ for the car | "The car writes no horn. The call looks in Car, finds nothing there, and climbs to Vehicle. Beep." |
| 1:00 | _Predict_: choose an answer, then _Try it with the motorcycle_ | "The motorcycle writes its own accelerate. The call stops in Motorcycle, and the version of Vehicle does not run: plus 20, not 10." |
| 1:25 | _Experiment_: press _Honk_ for the truck, then _Load_ for the car | "The truck extends the horn: it calls the horn of Vehicle with super and adds an air horn. Beep, toot. And the car cannot load. Methods pass down, never sideways." |
| 1:55 | Choose _Developer_, then _Read the code_ | "Python writes `class Truck(Vehicle)`, TypeScript `class Truck extends Vehicle`. The marked part is the method that ran, wherever it is written. A constructor that forgets super builds half a bus in Python, and TypeScript refuses the program." |
| 2:20 | _Try a new example_: change the fare from 10 to 12 | "One change in Ticket, three new prices. The free ticket stays at 0, because it replaced the price completely. That is the strength of inheritance, and its risk." |
| 2:45 | Leave the page as it is | "A test gives the same requests to the classes in Python, in TypeScript and to this simulation, and compares the classes whose methods ran. It also runs the ticket classes with every fare of the lab." |

## Three more minutes: the fifth lesson

**The one thing to remember:** One call can serve many kinds of objects. The checkout asks every way to pay the same question, each object answers in the way of its own class, and so a new kind joins without a change in the checkout.

| Time | Do | Say |
| --- | --- | --- |
| 0:00 | On the roadmap, open the lesson of module 6, _Polymorphism_ | "A checkout asks every customer for the same thing: pay 18, please. It does not say how." |
| 0:15 | _Four ways to pay_: hand over the card, cash, the phone wallet and the bank transfer, each with _Pay 18_ | "One request, four answers. The bank approves the card, cash hands over 20 and gets 2 back, the wallet shows a code to scan, and the transfer arrives tomorrow. The checkout never asked what it got." |
| 0:45 | _When it says no_: pay with cash and with the phone wallet once more | "Both say no, in their own words: the purse is short, and the wallet asks to be topped up. The checkout asked the same question both times." |
| 1:05 | _Predict_: choose an answer, then _Pay with the instant transfer_ | "The shop adds an instant transfer, a kind of bank transfer, and changes nothing at the checkout. It still works, and the instant transfer's own way to pay runs: the money arrives at once. The way of the ordinary transfer is marked: did not run." |
| 1:30 | Choose _Developer_, then _Read the code_ | "The checkout has one line, `payment.pay(bill)`, and knows nothing but the interface. `InstantTransfer` names `BankTransfer` in its first line and writes only `pay`. Below is the common mistake: a checkout that asks for the type sends the instant transfer the old way and fails on the phone wallet." |
| 2:05 | _Try a new example_: _Add a radio station_, then press _Radio station_ | "The same idea with a media player. It presses Play without asking what an item is. The radio station joins the live broadcast, and the player did not change." |
| 2:35 | Leave the page as it is | "A test gives the same payments to the classes in Python, in TypeScript and to this simulation, and compares the answers, the money and whose pay ran. It also runs the program of the code panel and compares its receipts." |

## Three more minutes: the sixth lesson

**The one thing to remember:** A whole that makes its parts takes them along when it goes. A whole that is given its parts only holds them, and they stay.

| Time | Do | Say |
| --- | --- | --- |
| 0:00 | On the roadmap, open the lesson of module 7, _Object relationships_ | "A house has rooms, and a team has players. Both are wholes with parts. What happens to the parts when the whole goes?" |
| 0:15 | _Wholes and parts_: _Build the house_, then _Put the team together_ | "The house makes its three rooms itself, and nothing else has them. The team is put together from Mia, Sam and Lea, who were on the bench before it." |
| 0:40 | _Remove the whole_: _Demolish the house_, then _Dissolve the team_ | "The rooms go with the house, because nothing else had them. The players stay on the bench and can play in another team." |
| 1:05 | _Predict_: choose an answer, then _Dissolve the team without Sam_ | "Sam left the team, and then the team is dissolved. Is Sam gone? No, all three are still there. The team only held its players." |
| 1:30 | _Experiment_: _Take the kitchen out_, then _Put the team together_ and _Sam leaves_ | "The house keeps its kitchen. It offers no way to take a room out, and that is what keeps the rooms its own. Sam may leave the team and is still a player." |
| 1:55 | Choose _Developer_, then _Read the code_ | "The house makes its rooms in its constructor. The team gets players that the program made before it. After `house = None` nothing reaches the house, and only the house reached its rooms, so the language may remove all four. `mia`, `sam` and `lea` still reach the players." |
| 2:25 | _Try a new example_: _Recycle the novel_, then _Close the library_ | "The same question with a book and a library. The novel takes its pages along, and the atlas stays when the library closes. Both parts show the same library." |
| 2:45 | Leave the page as it is | "A test gives the same requests to the classes in Python, TypeScript, JavaScript, Java and C# and to this simulation, and compares the rooms and the players after every step. It also asks every language whether the house hands out a room. None does." |

## Three more minutes: the seventh lesson

**The one thing to remember:** A name is a label that points to an object. A second label points to the same jar, and moving a label never moves the jar.

| Time | Do | Say |
| --- | --- | --- |
| 0:00 | On the roadmap, open the lesson of module 8, _Names and objects_ | "When a sample gets a second label, how many samples are there?" |
| 0:15 | _Labels and jars_: under Today _New sample_, then under Backup _Same jar as Today_ | "There is one jar on the shelf, and two labels point to it. No second jar was made." |
| 0:35 | _Predict_: choose an answer, then _Add the reading through Today_ | "The reading 12 went in through Today, and Backup shows it too, because there is only one jar." |
| 1:00 | _Move a label_: under Backup _Add a reading_, then under Today _New sample_ | "Today moves to a new, empty jar. Backup still points to the first jar, with both readings. The jar did not move." |
| 1:25 | _Experiment_: under Backup _Unhook_, then under Today _Measure it_ and _Finish the measurement_ | "No label points to the first jar any more, so nobody can find it again, and it is cleared away. The measurement brings a small board of its own, with a label on the same jar. When it is finished, the board goes, and the reading stays in the jar." |
| 2:00 | Choose _Developer_, then _Read the code_ | "A variable is a name that refers to an object. `backup = today` binds a second name and copies nothing. `measure(today)` runs in a frame of its own, in which `sample` refers to the same object. CPython frees an object that nothing reaches at once, a JavaScript engine when its collector runs." |
| 2:30 | _Try a new example_: _Correct the spelling through the link_, then _Make a copy and change it_ | "A link is a second name for the shared document, so the colleague sees the correction. A copy is a document of its own." |
| 2:50 | Leave the page as it is | "A test gives the same requests to the classes in Python, in TypeScript and to this simulation, and compares every name and every reading after each step. In Python it also checks the step in which a sample is freed." |

## Questions that are likely

| Question | Answer |
| --- | --- |
| Is code really executed? | Not in the browser. The page shows the code that belongs to each action. The tests run it for real. Running code of learners needs an isolated server and comes last |
| Why cars? | Everybody knows that two cars from one factory are two cars. The lesson also says where the comparison ends, in the step _Name the ideas_ |
| Why a cash machine? | Everybody knows that nobody can type a new balance into it. The lesson says where the comparison ends: a real cash machine is only a window to an account that a bank keeps elsewhere, and the rules are simplified, without overdraft, fees or daily limits |
| Why coffee machines? | Everybody has used one without knowing what happens inside. The lesson says where the comparison ends: one machine has one inside, while one interface can have many implementations at the same time, and the steps only stand for real work, because the classes only count the water |
| Why vehicles? | Everybody knows that a truck is a vehicle. The lesson says where the comparison ends: in everyday life that sentence only describes a truck, while in code it ties the classes together, a real truck is built in one go while the constructors run one after the other, and the speeds and the three crates are invented numbers |
| Why a checkout? | Everybody has paid at a checkout that does not ask how. The lesson says where the comparison ends: a cashier sees what is handed over, while the checkout in the code does not know which object it got and should not ask. Real payments involve banks, fees and laws, while each way to pay here only counts its own money, and whether a bank offers instant transfers depends on the bank and the country |
| Why a house and a team? | Everybody knows that a demolished house takes its rooms along, and that the players of a dissolved team are still there. The lesson says where the comparison ends: in code, ownership is a decision of the class, and Python does not stop other code that reaches into `_rooms`. Real players have contracts, while the team here only keeps a list. And the rooms become unreachable the moment `house` points to nothing, while the language decides when it frees them |
| Why labels and jars? | Everybody knows that two labels can hang on one jar, and that a jar nobody can find is lost. The lesson says where the comparison ends: a real jar has a place on the shelf, while Python, TypeScript, JavaScript, Java and C# promise no place, the readings are objects or values of their own, and the language decides when it frees an object that nothing reaches |
| Does it teach better than a lecture? | We do not know. The material for testing it with students is ready, but no test has taken place |
| What did AI do? | Say it openly. The texts and the review so far were made with AI, and the app marks them as drafts |
| Can blind students use it? | Every event exists as a sentence, as a table and as a transcript, and everything works with the keyboard. A person who uses a screen reader has not tested it yet |
| What was the hardest part? | That picture, text, state and code never contradict each other. All of them read the same recorded step |
| How is it built? | React and TypeScript, without a server. The rules of the cars, the bank, the coffee machines, the vehicles, the checkout, the assembly laboratory and the research laboratory are a package of their own that knows nothing about the screen |

## If something goes wrong

| Problem | Do |
| --- | --- |
| Another website opens | Another program uses port 4173. Open the address that the terminal shows |
| The cars do not move | _Display_, _Animation_, _Full_. The device probably asks for reduced movement |
| The workshop, the bank, the coffee machines, the vehicles, the checkout, the assembly laboratory or the research laboratory are not as at the start | _Start the lesson over_ on the left |
| Nothing works | Show the pictures and say the same sentences: [start](../tests/visual/baselines/darwin-arm64/start-desktop.png), [changed state](../tests/visual/baselines/darwin-arm64/changed-state-desktop.png), [refusal](../tests/visual/baselines/darwin-arm64/refused.png), [developer view](../tests/visual/baselines/darwin-arm64/developer.png), [Arabic](../tests/visual/baselines/darwin-arm64/changed-state-ar-dark-desktop.png). For the bank: [cash box below zero and a refused request](../tests/visual/baselines/darwin-arm64/bank-desktop.png), [the checks of the cash machine](../tests/visual/baselines/darwin-arm64/cash-machine-1500ms.png), [the meter](../tests/visual/baselines/darwin-arm64/meter.png). For the coffee machines: [a missing step](../tests/visual/baselines/darwin-arm64/coffee-desktop.png), [steps called from outside](../tests/visual/baselines/darwin-arm64/coffee-developer.png), [the light switch](../tests/visual/baselines/darwin-arm64/switch.png). For the vehicles: [the truck built in two parts](../tests/visual/baselines/darwin-arm64/truck-built-1400ms.png), [a call that climbs from Car to Vehicle](../tests/visual/baselines/darwin-arm64/car-honk-1500ms.png), [the tickets](../tests/visual/baselines/darwin-arm64/tickets.png). For the checkout: [the instant transfer, whose inherited way to pay did not run](../tests/visual/baselines/darwin-arm64/payments-desktop.png), [an instant transfer while it pays](../tests/visual/baselines/darwin-arm64/instant-pays-1050ms.png), [the media player](../tests/visual/baselines/darwin-arm64/player.png). For the house and the team: [the kitchen that the house keeps](../tests/visual/baselines/darwin-arm64/kept-kitchen.png), [a house while it is demolished](../tests/visual/baselines/darwin-arm64/demolish-450ms.png), [the library](../tests/visual/baselines/darwin-arm64/library.png). For the labels and jars: [a measurement of the jar of Today](../tests/visual/baselines/darwin-arm64/memory-desktop.png), [a jar that no label reaches](../tests/visual/baselines/darwin-arm64/memory-move-450ms.png), [the documents](../tests/visual/baselines/darwin-arm64/documents.png) |

## With one minute only

Start page, _Start too_, the explanation, and the sentence about the test that compares animation and code.
