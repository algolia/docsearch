import { test, expect } from './fixtures';

test.describe.skip('Ask AI', () => {
  test.beforeEach(async ({ docSearch }) => {
    await docSearch.goto();
    await docSearch.openModal();
  });

  test('Results are displayed after a query', async ({ docSearch }) => {
    await docSearch.typeQueryMatching();
    await expect(docSearch.hits).toBeVisible();
  });

  test('Shows Ask AI as a hit on search', async ({ docSearch, page }) => {
    await docSearch.typeQueryMatching();
    await expect(page.locator('#docsearch-askAI-item-0')).toBeVisible();
  });

  test('Opens Ask AI on enter key', async ({ docSearch, page }) => {
    await docSearch.typeQueryMatching();
    await page.keyboard.press('Enter');
    await expect(page.locator('.DocSearch-AskAiScreen')).toBeVisible();
  });

  test('Opens Ask AI on click', async ({ docSearch, page }) => {
    await docSearch.typeQueryMatching();
    await page.locator('#docsearch-askAI-item-0').click();
    await expect(page.locator('.DocSearch-AskAiScreen')).toBeVisible();
  });

  test('Streams response after query', async ({ docSearch, page }) => {
    await docSearch.goToAskAi();
    await expect(page.locator('.DocSearch-AskAiScreen-Query')).toBeVisible();
    await expect(page.locator('.DocSearch-AskAiScreen-Message')).toBeVisible();
  });

  test('Copy button copies the response to the clipboard', async ({
    docSearch,
    page,
    context,
  }) => {
    // Grant clipboard permissions
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);

    await docSearch.goToAskAi();
    await expect(page.locator('.DocSearch-AskAiScreen-Response')).toBeVisible();

    const clipboardText = await page.evaluate(() =>
      navigator.clipboard.readText()
    );
    expect(clipboardText.length).toBeGreaterThan(0);
  });
});

test.describe('Ask AI markdown', () => {
  test('Escapes injected HTML after inline <pre> and <script> tags without executing scripts', async ({
    docSearch,
    sidepanel,
    page,
  }) => {
    const payload =
      'a <pre> <svg/onload="window.__docsearchMarkdownXss = true"> b\n\nc <script> <svg/onload="window.__docsearchMarkdownXss = true"> d';

    await page.route('**/agents/*/completions?*', (route) =>
      route.fulfill({
        contentType: 'text/event-stream',
        body: [
          { type: 'text-start', id: 'answer' },
          { type: 'text-delta', id: 'answer', delta: payload },
          { type: 'text-end', id: 'answer' },
          { type: 'finish' },
        ]
          .map((event) => `data: ${JSON.stringify(event)}\n\n`)
          .join(''),
      })
    );

    await docSearch.goto();
    await sidepanel.waitForLoad();
    await sidepanel.openSidepanel();

    const prompt = sidepanel.sidepanel.locator('textarea');
    await prompt.fill('Check markdown escaping');
    await prompt.press('Enter');

    const markdown = sidepanel.sidepanel
      .locator('.DocSearch-Markdown-Content')
      .last();
    await expect(markdown).toBeVisible();
    await expect(markdown).toContainText(
      'a <pre> <svg/onload="window.__docsearchMarkdownXss = true"> b'
    );
    await expect(markdown).toContainText(
      'c <script> <svg/onload="window.__docsearchMarkdownXss = true"> d'
    );
    await expect(markdown.locator('svg')).toHaveCount(0);
    await expect(markdown.locator('script')).toHaveCount(0);
    await expect(markdown.locator('pre')).toHaveCount(0);

    const xssExecuted = await page.evaluate(
      () =>
        (window as unknown as Record<string, unknown>).__docsearchMarkdownXss
    );
    expect(xssExecuted).toBeUndefined();
  });
});
