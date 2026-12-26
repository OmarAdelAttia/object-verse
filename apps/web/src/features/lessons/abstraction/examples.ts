import manifest from '@content/code-examples/abstraction/manifest.json';
import { createCodeExamples } from '@/features/code/createCodeExamples.ts';

export const examples = createCodeExamples(
  manifest,
  import.meta.glob<string>('../../../../../../content/code-examples/abstraction/*/*.{py,ts,js}', {
    query: '?raw',
    import: 'default',
    eager: true,
  }),
);
