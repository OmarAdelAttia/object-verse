import manifest from '@content/code-examples/encapsulation/manifest.json';
import { createCodeExamples } from '@/features/code/createCodeExamples.ts';

export const examples = createCodeExamples(
  manifest,
  import.meta.glob<string>('../../../../../../content/code-examples/encapsulation/*/*.{py,ts,js}', {
    query: '?raw',
    import: 'default',
    eager: true,
  }),
);
