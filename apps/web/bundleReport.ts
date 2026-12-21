/**
 * Prints what the larger script files of the production build contain, as a Markdown table.
 * Use it to find savings. `pnpm budget` measures what visitors really download.
 */
import { gzipSync } from 'node:zlib';
import { build, type Rolldown } from 'vite';

const SMALLEST_FILE_KIB = 2;
const SMALLEST_SHARE = 0.05;

const root = import.meta.dirname;
const result = await build({ root, logLevel: 'error', build: { write: false } });
if (!('output' in result)) throw new Error('Expected one finished build');
const chunks = result.output.filter((file) => file.type === 'chunk');

/** The files that the first page cannot start without. */
const neededAtOnce = new Set<string>();
const visit = ({ fileName, imports }: Rolldown.OutputChunk): void => {
  if (neededAtOnce.has(fileName)) return;
  neededAtOnce.add(fileName);
  chunks.filter((chunk) => imports.includes(chunk.fileName)).forEach(visit);
};
chunks.filter(({ isEntry }) => isEntry).forEach(visit);

function packageOf(moduleId: string): string {
  const name = /.*\/node_modules\/((?:@[^/]+\/)?[^/]+)/.exec(moduleId)?.[1];
  if (name) return name;
  if (moduleId.includes('/content/')) return 'lesson texts';
  return moduleId.startsWith(root) ? 'web app' : 'our packages';
}

/** Share of each package in a file. Measured before compression, because that mixes them. */
function contentsOf({ modules }: Rolldown.OutputChunk): string {
  const lengths = new Map<string, number>();
  for (const [id, { renderedLength }] of Object.entries(modules)) {
    const name = packageOf(id);
    lengths.set(name, (lengths.get(name) ?? 0) + renderedLength);
  }
  const total = [...lengths.values()].reduce((sum, length) => sum + length, 0);
  return [...lengths]
    .filter(([, length]) => length / total >= SMALLEST_SHARE)
    .sort(([, a], [, b]) => b - a)
    .map(([name, length]) => `${name} ${Math.round((length / total) * 100)}%`)
    .join(', ');
}

const rows = chunks
  .map((chunk) => ({ chunk, size: gzipSync(chunk.code).length / 1024 }))
  .filter(({ size }) => size >= SMALLEST_FILE_KIB)
  .sort((a, b) => b.size - a.size)
  .map(({ chunk, size }) => [
    chunk.name,
    size.toFixed(1),
    neededAtOnce.has(chunk.fileName) ? 'with every page' : 'when needed',
    contentsOf(chunk),
  ]);

const table = [['File', 'KiB (gzip)', 'Loaded', 'Contents'], Array(4).fill('---'), ...rows];
console.log(table.map((cells) => `| ${cells.join(' | ')} |`).join('\n'));
