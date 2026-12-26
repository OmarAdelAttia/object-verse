import manifest from '@content/code-examples/polymorphism/manifest.json';
import { createCodeExamples } from '@/features/code/createCodeExamples.ts';

export const examples = createCodeExamples(
  manifest,
  import.meta.glob<string>('../../../../../../content/code-examples/polymorphism/*/*.{py,ts,js}', {
    query: '?raw',
    import: 'default',
    eager: true,
  }),
);
