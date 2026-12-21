# 0017: Tabs merge their progress instead of overwriting it

Accepted, 2026-12-20. Replaces the consequence "Two open tabs overwrite each other" of [0010](0010-local-progress.md). The rest of 0010 stays.

## Context

Learners open a lesson in a second tab, for example to look something up. In version 0.1 each tab saved its whole state, so a quiz answered in one tab disappeared as soon as the other tab was used. Browsers tell the other tabs about a change of local storage, but later, and never the tab that made it.

## Decision

Every change is made on top of what is stored, and every tab merges what it finds. The rule gives the same result in any order and when it is applied twice ([`mergeProgress`](../../apps/web/src/domain/lessonProgress.ts)), so the tabs need no leader.

| Part | Rule |
| --- | --- |
| Finished steps and tasks | Both are kept |
| Open step, recording, prediction, transfer answers, quiz | The part with more changes counts as a whole. With an equal count a fixed comparison decides |
| Starting over | Begins a new round. A later round replaces everything from an earlier one |

- A tab takes over the changes of the other one when they arrive, and shows them at once.
- If the stored value lacks something that a tab knows, that tab saves the merged value again.
- The version 2 data has a new key, so a tab that still runs version 1 cannot overwrite it. A tab never overwrites data of a later version.

## Alternatives

- **The last one wins.** Simple, and it loses work.
- **One leading tab,** with BroadcastChannel and locks. More code, and the browser can put the leader to sleep.
- **Merging field by field.** A recording mixed from two tabs would be a story that nobody has seen.

## Consequences

- No answer, task or finished step is lost because of a second tab. A unit test checks order, repetition and loss with 500 random combinations, and a browser test uses two real tabs.
- If both tabs change the same part in the same moment, one of the two versions of that part is kept.
- The same rule can merge progress on the device with progress from an account in phase 6 ([data models](../architecture/data-models.md#merging-local-and-synchronized-progress)).
