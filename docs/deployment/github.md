# Publishing on GitHub

How the project becomes a repository on GitHub, and which settings it needs there.

**State:** The owner created the repository on GitHub, public, and pushed two commits on December 21, 2026. With the owner's permission they were replaced on December 22 by one commit that follows the rules below. It carries the owner's name with an address of GitHub that keeps the e-mail private. The two old commits stay on GitHub as the tag `backup/first-push-2026-12-21`. CI has run there since December 21 ([results](#the-first-run)). The settings were read in GitHub's documentation on December 21, 2026. On December 22 no rule protected `main`, and private vulnerability reporting and the dependency graph were off. Only the owner can read the other settings.

## Decide first

| Question | Options | Consequence |
| --- | --- | --- |
| Public or private? | Public is needed for a portfolio. Private keeps drafts away from search engines | Several free protections exist only for public repositories, see [settings](#settings-after-the-first-push) |
| License | See [below](#license) | Without one, others may look but not reuse |
| Does the university claim rights to course work? | Ask before publishing | It can decide the license |

### License

The project has no license today, so all rights stay with the owner. If the repository is public, GitHub's terms let others view and fork it, and nothing more ([choosealicense.com](https://choosealicense.com/no-permission/)). Code and lesson texts can have different licenses. This table is a summary, not legal advice:

| Choice | Others may | Fits when |
| --- | --- | --- |
| No license | Look, and fork on GitHub | It stays a portfolio and a submission |
| MIT for code | Use, change and pass on the code, keeping the notice | Others should reuse the code freely |
| Apache-2.0 for code | The same, with an explicit grant of patents | Companies might build on it |
| CC BY 4.0 for lessons | Use and change the texts, naming the authors | Teachers should reuse the lessons |
| CC BY-SA 4.0 for lessons | The same, and changed texts keep this license | The lessons should stay open in every copy |

Whatever the choice: fonts, icons and libraries keep their own licenses ([attribution](../../ATTRIBUTION.md)), and the `licenses.txt` of the build goes with every copy of the app. A chosen license becomes a `LICENSE` file, a line in the README and the field `license` in `package.json` (backlog item B-07).

## What goes into the repository

Checked on December 21, 2026, before the commit:

- 504 files with 17.0 MiB. The largest are the 108 reference pictures, 54 for each platform and at most 0.5 MiB each.
- The ignore rules keep out installed packages, builds, coverage, reports, test results, local settings, `.env` files, Python environments, caches of tools and temporary files. No tracked file matches them.
- No path of this computer, no name and no e-mail address is in a tracked file.
- gitleaks 8.30.1 found no secret, neither in the two commits of the first push nor in the files changed since. It does not read pictures and fonts.

`.gitattributes` stores text with Unix line ends and marks pictures and fonts as binary, so a checkout on Windows changes nothing.

## The first commit

How the history began, and how to begin it again in a copy:

```sh
git init -b main
pnpm install          # installs the Git hooks, which need .git
git add .
git status            # read the list before committing
git commit -m "feat: initialize ObjectVerse with project foundation and interactive OOP lessons"
git switch -c develop # for all further work
```

The hooks format and lint the staged files, and check that the commit message starts with a type such as `feat:`, `fix:` or `docs:` ([`commitlint.config.js`](../../commitlint.config.js)). On December 21, 2026 they were tried in this repository: a message without a type was refused, a staged file with `debugger` was refused, and the commit above passed. If `.git` is created after `pnpm install`, the hooks are missing until `pnpm exec husky` runs once.

Do not use the lines that GitHub suggests for a new repository. `echo "# <name>" >> README.md` appends a heading to our README, and `pnpm format:check` then fails. That happened with the first push.

## Creating the repository

The repository exists and is the remote `origin`. For a new one, create it **empty** on GitHub, without README, license or `.gitignore`, so that the histories do not clash. Then:

```sh
git remote add origin git@github.com:<account>/<repository>.git
git push -u origin main develop
```

**Done once, on December 22, 2026:** GitHub had the two commits of the first push, which the local `main` had replaced. With the owner's permission, the old `main` was kept as the tag `backup/first-push-2026-12-21` and then replaced with `git push --force-with-lease=main:<old commit> origin main`, which refuses if GitHub changed in between. Do the same if a history that others may have fetched has to change again: only with the owner, and with a tag of the old state first.

## Settings after the first push

In the repository under _Settings_. "Public only" means that GitHub offers it free of charge for public repositories. For private ones it needs a paid product, or it does not exist.

| # | Where | Choose | Why |  |
| --- | --- | --- | --- | --- |
| 1 | Actions → General → Actions permissions | _Allow \<owner\>, and select non-\<owner\>, actions and reusable workflows_, with _Allow actions created by GitHub_ and the pattern `pnpm/action-setup@*` | Only the actions in the workflow can run. Our own action (`$/.github/actions/setup`) is always allowed |  |
| 2 | Same page | _Require actions to be pinned to a full-length commit SHA_ | A tag can be moved to other code. Our workflow already pins every action |  |
| 3 | Actions → General → Workflow permissions | Read access for contents and packages. Do not let Actions create or approve pull requests | `ci.yml` asks for `contents: read` and nothing else |  |
| 4 | Actions → General → Approval for running fork pull request workflows from contributors | _Require approval for all external contributors_ | A pull request from a fork runs code of a stranger on our runners | Public only |
| 5 | Rules → Rulesets, for `main` | Require a pull request, require the checks below, block force pushes and deletion | `main` stays green | GitHub shows whether the plan offers it |
| 6 | Advanced Security → Private vulnerability reporting | Enable | [SECURITY.md](../../SECURITY.md) points there | Public only |
| 7 | Advanced Security → Dependabot | Dependency graph, alerts and security updates on. The alerts need the graph. Version updates come from `.github/dependabot.yml` | Known gaps arrive as pull requests |  |
| 8 | Advanced Security | Secret scanning and push protection on | A key that slips into a commit is found or refused | Public only, on by default |
| 9 | Advanced Security → Code scanning | Default setup, which picks the languages it finds | A second opinion besides ESLint and zizmor | Public only |

**Checks to require** in rule 5 are named after the jobs of [`ci.yml`](../../.github/workflows/ci.yml):

- Format, documents, lint, types, tests, translations
- Known vulnerabilities
- Journeys and accessibility in chromium
- Journeys and accessibility in firefox
- Journeys and accessibility in webkit
- Visual comparison

## The first run

These parts could not be tried without GitHub. They were read on GitHub on December 21 and 22, 2026, without signing in, and are also in the [changelog](../../CHANGELOG.md).

- [x] All four jobs start, and GitHub accepts `$/`, which needs a runner of version 2.336.0 or later ([changelog](https://github.blog/changelog/2026-07-30-reference-same-repository-actions-with-self-repository-syntax/)). The run on the commits of the first push failed only at `pnpm format:check`, because of the heading that GitHub's lines had appended to the README. The run on the new `main` passed five of six jobs: in WebKit one test missed the notice of a slow connection twice, which 16 repeated runs on the Mac never did. The test now holds the scripts of the lesson until the notice was seen. The first run of `fix/slow-connection-test` then failed in a component test that gave a page one second to arrive, although the first page of a file also loads its modules. Pages now get four seconds, and the next run passed all six jobs
- [x] The visual job finds a runner `ubuntu-24.04-arm`, and its comparison with `tests/visual/baselines/linux-arm64` passed. So the pictures drawn in the same pinned container on a Mac also hold on GitHub's runner
- [ ] _Insights → Dependency graph_ lists the packages. GitHub reads the second document of `pnpm-lock.yaml`, where pnpm writes them. **Off on December 22:** the page says that the owner has not enabled the graph
- [ ] Dependabot opens pull requests for npm and for actions within a week. Our actions are pinned to commits, and GitHub sends alerts only for actions that are referenced by version, so the weekly updates are what keeps them current. **On December 21** it proposed TypeScript 7.0.2 in pull request #1, which `typescript-eslint` does not accept yet. `.github/dependabot.yml` now ignores TypeScript 6.1 and later ([ADR 0018](../decisions/0018-versions-and-supply-chain.md)). The pull request was closed in the same second in which `main` was replaced on December 22, under the account that pushed, and Dependabot deleted its branch once the rule reached `main`. None for actions yet
- [ ] The manual run with _create-visual-references_ offers `linux-visual-references` as a download. Only the owner can start it

## When others contribute

- [CONTRIBUTING.md](../../CONTRIBUTING.md) explains the rules, the [pull request template](../../.github/pull_request_template.md) asks for them.
- Issues use two forms: a defect, and a statement in a lesson that is wrong. Both warn against putting personal data or security gaps into a public issue.
- Reviews by people are recorded with name and date, as the [review process](../curriculum/review-academic.md) describes.
