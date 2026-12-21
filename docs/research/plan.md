# Research plan: first round with students

**State: prepared, not started.** Nobody has been invited, observed or asked. There are no results. Any result that appears in this project later has to come from a real session.

| Sheet | For |
| --- | --- |
| [Participant sheets, English](participant-sheets.en.md) | Information, consent, tasks, feedback form |
| [Participant sheets, Arabic](participant-sheets.ar.md) | The same in Arabic. Not yet reviewed by an Arabic reader |
| [Moderator sheets](moderator-sheets.md) | Preparation, script, observation sheet, report template |
| [Rubrics](../curriculum/rubrics.md) | Scoring the explanations |

## What we want to find out

1. Can people without experience work with the cars without help?
2. Can they explain **independent state** with an example of their own?
3. Where do they stop, guess wrong or look for something?
4. Does the Arabic version work as well as the English one?
5. Which wrong ideas about classes and objects do they have before, and which afterwards?

## Before anybody is invited

- [ ] The owner has agreed to the round.
- [ ] The university was asked whether an ethics approval is needed, and the answer is written down here.
- [ ] Name and contact address are filled in on the participant sheets.
- [ ] An Arabic reader has checked the Arabic sheets.
- [ ] A pilot session with a colleague took place. It is not counted.

## Who takes part

Five volunteers for each round. Five are enough to find the obvious problems and too few for statistics.

| Person | Experience | Language | In addition |
| --- | --- | --- | --- |
| P1 | Never programmed | English | Uses a phone |
| P2 | First programming course | Arabic |  |
| P3 | Studies computer science | English |  |
| P4 | Studies computer science | Arabic | Uses a phone |
| P5 | Any | Arabic or English | Uses a screen reader, only the keyboard, or large text |

**Rules**

- Adults only, voluntary, able to stop at any time without a reason.
- Nobody whose grades depend on the moderator or the owner.
- Nobody who has seen the app before.
- If nobody is found for P5, say so in the report. Do not replace the person silently.

## How a session works

One person, one moderator, if possible one person who takes notes. 45 minutes, in a quiet room or by video call. The participant thinks aloud.

| Minutes | Part                                                                |
| ------- | ------------------------------------------------------------------- |
| 5       | Welcome, information, consent                                       |
| 5       | Three questions about experience and the words "class" and "object" |
| 20      | Nine tasks, one card at a time                                      |
| 5       | Two new examples                                                    |
| 5       | Feedback form, filled in alone                                      |
| 5       | Reserve                                                             |

**Sound, picture and screen are not recorded.** Recording would need its own agreement from the owner and from each participant.

## Tasks

The cards avoid the words on the buttons, so that they do not give the solution away. The complete texts are on the participant sheets.

| # | Task | Done when |
| --- | --- | --- |
| 1 | Make two cars | Two cars stand in the workshop |
| 2 | Say what happens to the second car when the first one starts. Then try it | A prediction was said **before** the engine started |
| 3 | Give the first car another color and make it drive | Only Car A has changed |
| 4 | Explain why the second car looks as it does | Scored with [rubric 3](../curriculum/rubrics.md#3-independent-object-state) |
| 5 | Find out how much fuel each car has | Both numbers are correct |
| 6 | Show both cars as they were before the first one started | The timeline is at the right step |
| 7 | Show the program, then the same in another programming language | Both versions were visible |
| 8 | Switch to the explanation for developers and back | Both were visible, and the participant names one difference |
| 9 | Invent an example without cars | Scored with rubric 3 |

**Core task:** tasks 1, 2, 3, 5 and 6, without help.

## What we note

| Observation    | How                                                               |
| -------------- | ----------------------------------------------------------------- |
| Completion     | Alone, with help, not at all                                      |
| Help           | Level 1 to 4, see [moderator sheets](moderator-sheets.md#helping) |
| Confusion      | What the person did or said, in their own words                   |
| Misconceptions | Compared with the lists in the rubrics                            |
| Navigation     | Where they looked first                                           |
| Accessibility  | What was hard to see, hear, read or press                         |
| Suggestions    | As the person said them, without judging                          |

## Targets for this round

- At least **four of five** complete the core task without help.
- At least **four of five** reach level 3 of rubric 3 with a new example (task 9 or the alarm clocks).

They decide what we work on next. They are not proof that the lesson teaches well.

## Afterwards

1. Complete the observation sheet within an hour.
2. After the fifth session, collect all problems and sort them: first those that stopped somebody, then those that several people had.
3. Two people score the explanations independently.
4. Write the findings report, even if the targets were missed. Missed targets are the useful ones.
5. Repair, then repeat the round with five **new** people.

**Never write:** percentages, averages, "significant", or quotations that nobody said.

## Personal data

| Data | Where | Until |
| --- | --- | --- |
| Name and signature on the consent sheet | Paper, locked away from the notes | End of the project, then destroyed |
| Notes with a code (P1 to P5) | Project folder that is not public | End of the project |
| Feedback form | Without code, in an envelope with the others | End of the project |
| Findings report | May be published. It contains no names and nothing that identifies a person | – |

Participants can ask to have their notes deleted as long as the report is not finished. They need only their code for that.

The app stores progress in the browser of the device. The moderator deletes it after each session.

## Later: does it really teach?

This round shows problems. It cannot show a learning effect. That needs a separate study with advice on methods, probably an ethics approval, and many more people.

| What | How |
| --- | --- |
| Before and after | Two different questions of the same difficulty, scored with the rubrics |
| Memory | The same kind of question a week later, without notice |
| Transfer | Examples that do not appear in the lesson |
| Wrong ideas | How often each one from the rubrics appears before and after |
| Behavior in the lesson | First attempts, repeated attempts, opened hints. Reported separately, because activity is not learning |

The app is prepared for it with [learning events](../architecture/data-models.md#learning-events). They are only designed, and they are off by default.
