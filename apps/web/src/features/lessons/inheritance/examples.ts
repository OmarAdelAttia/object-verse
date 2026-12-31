import manifest from '@content/code-examples/inheritance/manifest.json';
import { createCodeExamples } from '@/features/code/createCodeExamples.ts';

/** The code of the lesson. Only that of the chosen language is fetched. */
export const examples = createCodeExamples(manifest, {
  python: () => import('virtual:code-examples/inheritance/python'),
  typescript: () => import('virtual:code-examples/inheritance/typescript'),
  javascript: () => import('virtual:code-examples/inheritance/javascript'),
  java: () => import('virtual:code-examples/inheritance/java'),
  csharp: () => import('virtual:code-examples/inheritance/csharp'),
});
