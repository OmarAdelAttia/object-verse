# Publishing on GitHub

How the project becomes a repository on GitHub, and which settings it needs there.

**State:** The owner created the repository on GitHub and pushed two commits on December 21, 2026. At the owner's request, the local history was then replaced by one commit that follows the rules below, and the branch `develop` was made from it. GitHub gets this history only with a force push that the owner allows. Nobody has checked yet whether CI ran there. The settings were read in GitHub's documentation on December 21, 2026.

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

**Here, once:** GitHub still has the two commits of the first push. The local `main` replaced them, so a plain `git push` is refused. Only the owner decides about this, and then pushes with `git push --force-with-lease origin main` and `git push -u origin develop`. Do not merge `origin/main` before that, because its history is the one that was replaced.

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
| 7 | Advanced Security → Dependabot | Alerts and security updates on. Version updates come from `.github/dependabot.yml` | Known gaps arrive as pull requests |  |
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

These parts could not be tried without GitHub. Check them once and write the result into the [changelog](../../CHANGELOG.md). If the push of December 21, 2026 started a run on the old commits, its formatting step failed, because of the heading that GitHub's lines had appended to the README. The force push starts a new run.

- [ ] All four jobs start. `$/` needs a runner of version 2.336.0 or later ([changelog](https://github.blog/changelog/2026-07-30-reference-same-repository-actions-with-self-repository-syntax/)). If GitHub refuses it, write `./` again, which needs the checkout first, as it already is
- [ ] The visual job finds a runner `ubuntu-24.04-arm` and compares against `tests/visual/baselines/linux-arm64`
- [ ] _Insights → Dependency graph_ lists the packages. GitHub reads the second document of `pnpm-lock.yaml`, where pnpm writes them
- [ ] Dependabot opens pull requests for npm and for actions within a week. Our actions are pinned to commits, and GitHub sends alerts only for actions that are referenced by version, so the weekly updates are what keeps them current
- [ ] The manual run with _create-visual-references_ offers `linux-visual-references` as a download

## When others contribute

- [CONTRIBUTING.md](../../CONTRIBUTING.md) explains the rules, the [pull request template](../../.github/pull_request_template.md) asks for them.
- Issues use two forms: a defect, and a statement in a lesson that is wrong. Both warn against putting personal data or security gaps into a public issue.
- Reviews by people are recorded with name and date, as the [review process](../curriculum/review-academic.md) describes.
