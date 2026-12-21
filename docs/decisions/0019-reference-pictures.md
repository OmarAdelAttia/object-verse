# 0019: Reference pictures from Linux on arm64, in a pinned container

Accepted, 2026-12-20. Replaces the paragraph about reference images in [0012](0012-testing.md).

## Context

A screenshot depends on more than the page. Each operating system draws text in its own way, and processors of different kinds can smooth edges differently. The comparison is strict: with the defaults of Playwright, no pixel may differ in color by more than the threshold 0.2. Version 0.1 had pictures from macOS only, so CI could not compare anything.

## Decision

- **The reference is Linux on arm64,** inside the Playwright image of the same version as `@playwright/test`, pinned by its digest. CI compares on `ubuntu-24.04-arm` in that image. GitHub offers these runners in private repositories as well ([changelog](https://github.blog/changelog/2026-01-29-arm64-standard-runners-are-now-available-in-private-repositories)).
- **The name of the folder says system and processor,** for example `tests/visual/baselines/linux-arm64`. A computer of another kind finds no pictures, instead of the wrong ones.
- **The pictures from macOS stay** for a quick check on the computer of the owner. An intended change renews both sets.
- **New Linux pictures come from the same image:** on any computer with a container runtime ([how](../testing/strategy.md#reference-pictures)), or from the manual CI run, which offers them as a download. Somebody looks at every picture before it is committed.

## Alternatives

- **The usual x86 runners.** A container on a Mac with Apple silicon draws for arm64, so only CI could make the pictures.
- **A large tolerance** instead of a fixed environment. It would also hide real changes, such as a focus ring moved by one pixel.
- **A paid screenshot service.** It would send pictures of the app to somebody else.

## Consequences

- In private repositories an arm64 runner has two processors, so the job is slower than the others.
- A new version of Playwright changes four things together: the package, the tag and the digest of the image, and the pictures.
