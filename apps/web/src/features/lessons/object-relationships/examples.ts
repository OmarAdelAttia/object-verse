import manifest from '@content/code-examples/object-relationships/manifest.json';
import { createCodeExamples } from '@/features/code/createCodeExamples.ts';

export const examples = createCodeExamples(
  manifest,
  import.meta.glob<string>(
    '../../../../../../content/code-examples/object-relationships/*/*.{py,ts,js}',
    { query: '?raw', import: 'default', eager: true },
  ),
);
