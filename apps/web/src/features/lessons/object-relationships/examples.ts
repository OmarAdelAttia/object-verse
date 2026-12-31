import manifest from '@content/code-examples/object-relationships/manifest.json';
import { createCodeExamples } from '@/features/code/createCodeExamples.ts';

/** The code of the lesson. Only that of the chosen language is fetched. */
export const examples = createCodeExamples(manifest, {
  python: () => import('virtual:code-examples/object-relationships/python'),
  typescript: () => import('virtual:code-examples/object-relationships/typescript'),
  javascript: () => import('virtual:code-examples/object-relationships/javascript'),
  java: () => import('virtual:code-examples/object-relationships/java'),
  csharp: () => import('virtual:code-examples/object-relationships/csharp'),
});
