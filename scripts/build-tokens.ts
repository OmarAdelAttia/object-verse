import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { renderTokensCss } from '../packages/design-tokens/src/index.ts';

const output = resolve(import.meta.dirname, '../apps/web/src/styles/tokens.generated.css');
writeFileSync(output, renderTokensCss());
console.log(`Wrote ${output}`);
