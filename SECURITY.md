# Security

## Reporting a problem

Please do not describe a security problem in public before it is repaired.

| Situation | Way |
| --- | --- |
| The owner has switched on private vulnerability reporting | Open the tab _Security_ of the repository and choose _Report a vulnerability_. Only the owner can read it |
| Until then (it was off on December 22, 2026) | Open an issue that asks the owner for a private way to report, without any detail of the problem |

> **For the owner:** The repository is public since December 21, 2026. Switch on _private vulnerability reporting_ in its settings. GitHub offers it for public repositories, and without it the first way does not exist ([GitHub settings](docs/deployment/github.md#settings-after-the-first-push)).

Helpful: what an attacker could do, the steps to repeat it, browser and version. You will get an answer, but this is a small project and cannot promise a date.

## Which versions are repaired

Only the newest one.

## What there is to protect

The app has no server, no accounts and no credentials. Everything that learners do stays in their browser. What remains is described with its protection and its proof in the [architecture overview](docs/architecture/overview.md#security):

- A strict content security policy. Scripts from other places do not run, and a test proves it. Inline styles are refused, except one empty element of the animation library.
- Texts of lessons can never become markup.
- Saved data is checked before it is used, and is never executed.
- No request goes to another server.

**This counts as a problem,** for example: a way to run a script in the page, a link that changes or deletes the progress of somebody else, data that leaves the device, or a dependency with a known gap that can be used here.

**This does not:** learners who change their own saved progress, or missing headers on a host that ignores `_headers` (see [hosting](docs/deployment/hosting.md)).

Nobody outside the project has tested the security yet.

## What happens by itself

- `pnpm audit` runs for every change and once a week. The schedule starts with the repository.
- Versions are fixed in the lockfile. pnpm refuses versions that are younger than a day, a version with weaker proof of its origin than the one before it, and scripts that packages want to run while they are installed ([ADR 0018](docs/decisions/0018-versions-and-supply-chain.md)).
- Dependabot proposes updates once a week, at the earliest seven days after a release.
- The actions in CI are fixed to a commit and the test image to a digest. The workflow may only read the repository.
- The app reads no environment variables and holds no credentials. When the API comes, `.env.example` lists names without values, and credentials stay on the server.

## When a report arrives

1. Repeat it, and write a test that shows it.
2. Repair it, and check whether the same mistake exists elsewhere.
3. Publish the new version. Then describe the problem in the [changelog](CHANGELOG.md), and thank the person if they agree.

## Later

Code by learners is not executed anywhere today. Before that changes, there has to be a design for it and a review by a person with experience in security ([decision](docs/decisions/0011-no-code-execution.md)). Accounts follow in phase 6 and need the same.
