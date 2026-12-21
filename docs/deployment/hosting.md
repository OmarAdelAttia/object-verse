# Hosting

How to put the website online, and what comes with the API later.

**State:** Nothing is published. The owner decides about host, address and license. No host has been tried with this project yet.

## What gets published

```sh
pnpm install --frozen-lockfile
pnpm build
```

The folder `apps/web/dist` is the complete website. It consists of plain files. There is no server program, no database and no environment variable. The build needs Node 24 and the version of pnpm that `package.json` names.

Publish `licenses.txt` as well. The libraries and fonts may only be passed on together with their licenses.

## What the host has to do

| # | Requirement | Why |
| --- | --- | --- |
| 1 | Serve the files at the root of an address, not in a folder such as `/objectverse/` | All links and file names start at the root |
| 2 | Answer unknown addresses with `index.html` and status 200 | Pages such as `/ar/roadmap` exist only in the browser |
| 3 | Answer missing files in `/assets/` with status 404 | After an update, an open tab may ask for an old script. Sending the page instead would confuse the browser, and it could keep the wrong answer for a year |
| 4 | Send the headers from `dist/_headers` | Protection against injected scripts, and long caching for files that never change |
| 5 | Ask browsers to check `index.html` every time | Otherwise visitors stay on an old version |
| 6 | Compress HTML, CSS, JavaScript and SVG | The measured sizes are compressed sizes |
| 7 | Use HTTPS only, and send `Strict-Transport-Security` | Not part of `_headers`, because browsers remember it for a long time. Switch it on when HTTPS works |

### Check them

Replace the address and run:

```sh
curl -sI https://example.org/ar/roadmap            # 200, and the security headers
curl -sI https://example.org/assets/missing.js     # 404
curl -sI -H 'Accept-Encoding: br, gzip' https://example.org/en   # content-encoding
```

## Hosts

This is what their documentation said on December 20, 2026.

| Host | Unknown addresses (2) | Missing files in `/assets/` (3) | Headers (4) |
| --- | --- | --- | --- |
| [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/) | Works without a setting, as long as there is no `404.html` at the top | Put a `404.html` into `dist/assets` | Reads `_headers` |
| [Netlify](https://docs.netlify.com/manage/routing/redirects/redirect-options/) | File `_redirects` with `/* /index.html 200` | One line before it: `/assets/* /index.html 404` | Reads `_headers` |
| [Vercel](https://vercel.com/docs/project-configuration/vercel-json) | A rewrite to `/index.html` in `vercel.json` | Exclude the folder from the rewrite: `/((?!assets/).*)` | Copy them into `vercel.json` |
| GitHub Pages | Not suitable. It cannot send own headers, and it answers unknown addresses with status 404 | – | – |

### Own server

An example for nginx. It has not been tried.

```nginx
server {
  root /var/www/objectverse;
  gzip on;
  gzip_types text/css text/javascript application/javascript image/svg+xml;

  location / {
    try_files $uri /index.html;
    add_header Cache-Control "no-cache";
    include objectverse-security.conf;
  }

  location /assets/ {
    try_files $uri =404;
    add_header Cache-Control "public, max-age=31536000, immutable";
    include objectverse-security.conf;
  }
}
```

`objectverse-security.conf` contains one `add_header` line for each security header in `dist/_headers`. Copy the content security policy again whenever the script in `index.html` changes, because the policy contains its hash. The policy also allows one empty style element, which the animation library creates and then fills through the browser. Its hash stays the same.

## Staging

Staging and production get the same files. Only the address and one header differ, as the table of [configurations](../architecture/overview.md#configurations) shows.

- Send `X-Robots-Tag: noindex` for every path.
- Protect it with a password as long as texts are drafts that only reviewers should read.
- Publish the tested files to production. Do not build again.

## Before the first launch

**Decisions of the owner**

- [ ] Host and address
- [ ] License ([attribution](../../ATTRIBUTION.md) lists what others contributed)
- [ ] Publish with drafts? The footer and every lesson say that nobody has reviewed the texts yet
- [ ] Does the university or the country require a legal notice or a privacy page?

**Checks**

- [ ] `pnpm verify`, `pnpm test:visual` and `pnpm audit` are green
- [ ] The seven requirements above
- [ ] The [main path](../accessibility/manual-checklists.md#the-main-path) on a real phone
- [ ] Lighthouse against the public address, with the results in [performance](../performance/budgets-and-results.md)

**Afterwards**

- [ ] Version and date in the [changelog](../../CHANGELOG.md), address in the [README](../../README.md)

## Every update

1. CI is green, and somebody looked at changed reference pictures.
2. Publish to staging and follow the main path once.
3. Publish the same files to production.

Learners keep their progress, because it is stored in their browser for this address. A new address starts empty.

If car rules or ids of steps, tasks or answers change, raise `VERSION` in [`progressRepository.ts`](../../apps/web/src/services/progressRepository.ts). Learners then start the lesson again instead of seeing a wrong recording.

## Going back

Publish the files of the last good version again. This is safe at any time, because a file name in `assets` always stands for the same content. An older version ignores progress that was saved under a higher `VERSION` and never overwrites it, so those learners start again and find their progress after the next update. Version 0.1 is a special case: it reads its own older entry, which later versions leave unchanged, so learners find the progress they had before the update.

## Later: API and database

Nothing of this exists yet. It is the plan for phase 6, next to the [data models](../architecture/data-models.md#part-2-planned-for-phase-6).

| Part | Plan |
| --- | --- |
| Website | Stays as it is. The API answers under `/api` of the same address, so cookies stay in one place and no foreign address has to be allowed |
| API | FastAPI in a container that does not run as root. One check tells whether it is alive, another whether it reaches the database |
| Database | PostgreSQL that is not reachable from the internet. The API may read and write data but not change tables |
| Changes to tables | Migrations run before the new API starts. Each one also works with the API before it, so going back stays possible |
| Backup | Every day and before each migration. Restoring is practiced before the first real account exists |
| Credentials | Only in the secret store of the host. `.env.example` lists the names without values |
| Development | Docker Compose starts the API and an empty database |
| Testing | Every run gets its own database |
| Staging | Only invented accounts, never a copy of real ones |
