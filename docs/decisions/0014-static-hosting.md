# 0014: Static files with a strict security policy

Accepted, 2026-12-19

## Context

Version 0.1 has no server. It still shows content, stores data and runs scripts, so it needs protection against injected code. The brief does not allow us to publish anything without permission.

## Decision

The build produces plain files for any static host. A plugin of the build creates the security headers in one place. It sends them in the local preview, where all browser tests run, and writes them to `dist/_headers`. That file also tells browsers to keep everything in `assets` for a year. The names there contain a hash of the content, so a changed file has a new name.

The policy allows only files from the same address. One small script in the page is allowed by its hash. It sets the saved theme before the first paint.

There is a workflow for checks and none for deployment. Hosting is described in [hosting](../deployment/hosting.md) and waits for the owner.

## Alternatives

- **Headers only at the host.** Nobody would notice a mistake before the launch.
- **`unsafe-inline` for the theme script.** One word less to think about, and it would switch off most of the protection.
- **Server-side rendering.** Better for search engines and the very first paint. It needs a server, and phase 1 has no content that changes.

## Consequences

- The tests prove that the app works under the policy, and that an injected script does not run.
- `frame-ancestors 'none'` forbids embedding the app in other pages. A learning management system that embeds it would need an exception.
- Hosts that do not read `_headers` need the same values in their own configuration.
- A missing file in `assets` has to answer 404. If the host sends the page instead, a browser could keep that for a year in place of a script.
