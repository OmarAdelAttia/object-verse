import manifest from '@content/code-examples/names-and-objects/manifest.json';
import { createCodeExamples } from '@/features/code/createCodeExamples.ts';

export const examples = createCodeExamples(
  manifest,
  import.meta.glob<string>(
    '../../../../../../content/code-examples/names-and-objects/*/*.{py,ts,js}',
    {
      query: '?raw',
      import: 'default',
      eager: true,
    },
  ),
);
