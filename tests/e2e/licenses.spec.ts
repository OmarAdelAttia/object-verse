import web from '../../apps/web/package.json' with { type: 'json' };
import { expect, test } from '../support/app.ts';

test('the app contains the license of every library and font', async ({ request }) => {
  const licenses = await (await request.get('/licenses.txt')).text();
  const foreign = Object.keys(web.dependencies).filter((name) => !name.startsWith('@objectverse/'));
  expect(foreign.filter((name) => !licenses.includes(`\n${name} `))).toEqual([]);
  expect(licenses).toContain('SIL OPEN FONT LICENSE');
});
