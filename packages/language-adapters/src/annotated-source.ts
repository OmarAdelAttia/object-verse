/**
 * Example files are ordinary programs that also run in the test suite. Comment markers name the
 * parts a lesson refers to:
 *
 *     # @region start
 *     def start(self): ...
 *     # @end
 *
 * Parsing removes the markers and keeps the line range of each region.
 */
export interface SourceRegion {
  readonly name: string;
  /** Zero-based, inclusive. */
  readonly start: number;
  /** Zero-based, inclusive. */
  readonly end: number;
}

export interface AnnotatedSource {
  readonly lines: readonly string[];
  readonly regions: readonly SourceRegion[];
}

const MARKER = /^\s*(?:#|\/\/)\s*@(region\s+(?<name>[\w-]+)|end)\s*$/;

export function parseAnnotatedSource(text: string): AnnotatedSource {
  const lines: string[] = [];
  const regions: SourceRegion[] = [];
  let open: { name: string; start: number } | null = null;

  for (const line of text.trimEnd().split('\n')) {
    const marker = MARKER.exec(line);
    if (!marker) {
      lines.push(line);
      continue;
    }
    const name = marker.groups?.name;
    if (name) {
      if (open) throw new SyntaxError(`Region "${name}" starts before "${open.name}" has ended`);
      open = { name, start: lines.length };
    } else {
      if (!open) throw new SyntaxError('Found @end without a matching @region');
      regions.push({ ...open, end: lines.length - 1 });
      open = null;
    }
  }
  if (open) throw new SyntaxError(`Region "${open.name}" is never closed`);
  return { lines, regions };
}

/** Returns one region as a source of its own, without the code around it. */
export function extractRegion(source: AnnotatedSource, name: string): AnnotatedSource {
  const region = source.regions.find((candidate) => candidate.name === name);
  if (!region) throw new RangeError(`No region named "${name}"`);
  return { lines: source.lines.slice(region.start, region.end + 1), regions: [] };
}
