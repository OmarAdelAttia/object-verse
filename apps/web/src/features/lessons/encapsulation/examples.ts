import manifest from '@content/code-examples/encapsulation/manifest.json';
import { createCodeExamples } from '@/features/code/createCodeExamples.ts';

/** The code of the lesson. Only that of the chosen language is fetched. */
export const examples = createCodeExamples(manifest, {
  python: () => import('virtual:code-examples/encapsulation/python'),
  typescript: () => import('virtual:code-examples/encapsulation/typescript'),
  javascript: () => import('virtual:code-examples/encapsulation/javascript'),
  java: () => import('virtual:code-examples/encapsulation/java'),
  csharp: () => import('virtual:code-examples/encapsulation/csharp'),
});
