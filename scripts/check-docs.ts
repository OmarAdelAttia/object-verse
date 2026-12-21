/**
 * Keeps the documentation honest. It fails when a Markdown file links to a file or a heading that
 * does not exist, or quotes code that the project no longer contains.
 *
 * A quotation names its source after the language of the block: ```ts packages/…/car.ts
 */
import { globSync, readFileSync, statSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const FENCED_BLOCK = /^```(?<language>\w*)(?: (?<source>\S+))?\n(?<code>.*?)^```$/gms;
const LINK = /\]\((?<target>[^()\s]+)\)/g;

const files = globSync('**/*.md', {
  cwd: root,
  // The brief is kept exactly as the owner wrote it.
  exclude: ['**/node_modules/**', 'PROJECT_SPEC.md', 'test-results/**', 'playwright-report/**'],
});
const problems: string[] = [];

/** Quotations start at the left margin, so only the text of the code counts. */
const withoutLayout = (code: string): string => code.replace(/\s+/g, ' ').trim();

/** The anchor that GitHub gives a heading. */
const anchorOf = (heading: string): string =>
  heading
    .toLowerCase()
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '')
    .trim()
    .replaceAll(' ', '-');

function anchorsIn(markdown: string): ReadonlySet<string> {
  const counts = new Map<string, number>();
  const headings = markdown.replace(FENCED_BLOCK, '').matchAll(/^#{1,6} (.+)$/gm);
  return new Set(
    Array.from(headings, ([, heading = '']) => {
      const anchor = anchorOf(heading);
      const count = counts.get(anchor) ?? 0;
      counts.set(anchor, count + 1);
      return count === 0 ? anchor : `${anchor}-${count}`;
    }),
  );
}

const exists = (path: string): boolean => statSync(path, { throwIfNoEntry: false }) !== undefined;

for (const file of files.sort()) {
  const path = resolve(root, file);
  const markdown = readFileSync(path, 'utf8');
  const report = (problem: string) => problems.push(`${file}: ${problem}`);

  for (const { groups } of markdown.matchAll(FENCED_BLOCK)) {
    const { source, code = '' } = groups ?? {};
    if (!source) continue;
    const original = resolve(root, source);
    if (!exists(original)) report(`quotes ${source}, which does not exist`);
    else if (!withoutLayout(readFileSync(original, 'utf8')).includes(withoutLayout(code))) {
      report(`quotes code that is not in ${source}: ${code.trim().split('\n')[0]}`);
    }
  }

  for (const { groups } of markdown.replace(FENCED_BLOCK, '').matchAll(LINK)) {
    const target = groups?.target ?? '';
    if (/^[a-z]+:/.test(target)) continue;
    const [address = '', anchor] = target.split('#');
    const linked = address ? resolve(dirname(path), decodeURI(address)) : path;
    if (!exists(linked) || relative(root, linked).startsWith('..')) {
      report(`links to ${target}, which does not exist`);
    } else if (anchor && !anchorsIn(readFileSync(linked, 'utf8')).has(anchor)) {
      report(`links to a heading that does not exist: ${target}`);
    }
  }
}

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`${files.length} documents checked: every link and every quotation is right.`);
}
