import manifest from '@content/code-examples/polymorphism/manifest.json';
import { createCodeExamples } from '@/features/code/createCodeExamples.ts';

/** The code of the lesson. Only that of the chosen language is fetched. */
export const examples = createCodeExamples(manifest, {
  python: () => import('virtual:code-examples/polymorphism/python'),
  typescript: () => import('virtual:code-examples/polymorphism/typescript'),
  javascript: () => import('virtual:code-examples/polymorphism/javascript'),
  java: () => import('virtual:code-examples/polymorphism/java'),
  csharp: () => import('virtual:code-examples/polymorphism/csharp'),
});
