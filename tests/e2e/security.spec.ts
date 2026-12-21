import { expect, openPage, test } from '../support/app.ts';

test.describe('the content security policy', () => {
  test.use({ expectsProblems: true });

  test('stops a script that was injected into the page', async ({ page }) => {
    await openPage(page, '/en');
    await page.evaluate(() => {
      const script = document.createElement('script');
      script.textContent = 'document.title = "injected"';
      document.body.append(script);
    });
    await expect(page).not.toHaveTitle('injected');
  });
});

test('a host receives the headers that these tests run under', async ({ request }) => {
  const sent = (await request.get('/en')).headers();
  const forTheHost = await (await request.get('/_headers')).text();
  for (const name of [
    'Content-Security-Policy',
    'X-Content-Type-Options',
    'Referrer-Policy',
    'Permissions-Policy',
  ]) {
    expect(forTheHost).toContain(`${name}: ${sent[name.toLowerCase()]}`);
  }
});
