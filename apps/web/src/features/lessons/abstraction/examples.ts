import manifest from '@content/code-examples/abstraction/manifest.json';
import { createCodeExamples } from '@/features/code/createCodeExamples.ts';

/** The code of the lesson. Only that of the chosen language is fetched. */
export const examples = createCodeExamples(manifest, {
  python: () => import('virtual:code-examples/abstraction/python'),
  typescript: () => import('virtual:code-examples/abstraction/typescript'),
  javascript: () => import('virtual:code-examples/abstraction/javascript'),
  java: () => import('virtual:code-examples/abstraction/java'),
  csharp: () => import('virtual:code-examples/abstraction/csharp'),
});
