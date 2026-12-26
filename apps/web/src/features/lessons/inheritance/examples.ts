import manifest from '@content/code-examples/inheritance/manifest.json';
import { createCodeExamples } from '@/features/code/createCodeExamples.ts';

export const examples = createCodeExamples(
  manifest,
  import.meta.glob<string>('../../../../../../content/code-examples/inheritance/*/*.{py,ts,js}', {
    query: '?raw',
    import: 'default',
    eager: true,
  }),
);
