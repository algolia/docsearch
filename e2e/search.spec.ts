import { test, expect } from './fixtures';

const MAX_KEYBOARD_NAVIGATION_STEPS = 10;

test('Control key feedback keeps the keycap width stable', async ({
  docSearch,
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'platform', { get: () => 'Win32' });
  });
  await docSearch.goto();
  await docSearch.waitForLoad();

  const controlKey = page.locator('.DocSearch-Button-Key--ctrl').first();
  await expect(controlKey).toHaveText('Ctrl');
  const width = await controlKey.evaluate((element) => element.clientWidth);

  await page.keyboard.down('Control');
  await expect(controlKey).toHaveClass(/DocSearch-Button-Key--pressed/);
  expect(await controlKey.evaluate((element) => element.clientWidth)).toBe(
    width
  );

  await page.keyboard.up('Control');
  await expect(controlKey).not.toHaveClass(/DocSearch-Button-Key--pressed/);
  expect(await controlKey.evaluate((element) => element.clientWidth)).toBe(
    width
  );
});

test.describe('Start', () => {
  test.beforeEach(async ({ docSearch }) => {
    await docSearch.goto();
    await docSearch.waitForLoad();
  });

  test('Open modal on search button click', async ({ docSearch, page }) => {
    await docSearch.openModal();

    // check that the scrollbar offset is compensated
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
    await expect(docSearch.modal).toBeVisible();
  });

  test('Open modal with key shortcut on Windows/Linux', async ({
    docSearch,
    page,
  }) => {
    await page.keyboard.press('Control+k');
    await docSearch.expectModalVisibleAndFocused();
  });

  test('Open modal with key shortcut on Windows/Linux when caps lock is on', async ({
    docSearch,
    page,
  }) => {
    await page.keyboard.press('Control+K');
    await docSearch.expectModalVisibleAndFocused();
  });

  test('Open modal with key shortcut on macOS', async ({ docSearch, page }) => {
    await page.keyboard.press('Meta+k');
    await docSearch.expectModalVisibleAndFocused();
  });

  test('Open modal with key shortcut on macOS when caps lock is on', async ({
    docSearch,
    page,
  }) => {
    await page.keyboard.press('Meta+K');
    await docSearch.expectModalVisibleAndFocused();
  });

  test('Open modal with forward slash key shortcut', async ({
    docSearch,
    page,
  }) => {
    await page.waitForTimeout(1000);
    await page.keyboard.press('/');
    await docSearch.expectModalVisibleAndFocused();
  });
});

test.describe('End', () => {
  test.beforeEach(async ({ docSearch }) => {
    await docSearch.goto();
    await docSearch.openModal();
  });

  test('Close modal with Esc key', async ({ docSearch }) => {
    await docSearch.closeModal();
  });

  test('Close modal by clicking outside its container', async ({
    docSearch,
    page,
  }) => {
    await page.mouse.click(0, 0);
    await docSearch.expectModalNotVisible();
  });

  test('Close modal with key shortcut on Windows/Linux', async ({
    docSearch,
    page,
  }) => {
    await page.keyboard.press('Control+k');
    await docSearch.expectModalNotVisible();
  });

  test('Close modal with key shortcut on macOS', async ({
    docSearch,
    page,
  }) => {
    await page.keyboard.press('Meta+k');
    await docSearch.expectModalNotVisible();
  });
});

test.describe('Search', () => {
  test.beforeEach(async ({ docSearch }) => {
    await docSearch.goto();
    await docSearch.openModal();
  });

  test('Results are displayed after a query', async ({ docSearch }) => {
    await docSearch.typeQueryMatching();
    await expect(docSearch.hits).toBeVisible();
  });

  test('Query can be cleared', async ({ docSearch }) => {
    await docSearch.typeQueryMatching();
    await docSearch.clearButton.click();
    await expect(docSearch.hits).not.toBeVisible();
  });

  test('Keyboard navigation leads to result', async ({ docSearch, page }) => {
    const initialURL = page.url();

    await docSearch.typeQueryMatching();
    await expect(docSearch.hits).toBeVisible();
    const firstHitOption = page
      .locator('#docsearch-hits_docsearch_0-list')
      .getByRole('option')
      .first();
    const firstHitOptionId = await firstHitOption.getAttribute('id');

    expect(firstHitOptionId).not.toBeNull();

    // Prompt suggestions precede document hits, but the number is not stable.
    for (let index = 0; index < MAX_KEYBOARD_NAVIGATION_STEPS; index++) {
      if (
        (await docSearch.input.getAttribute('aria-activedescendant')) ===
        firstHitOptionId
      ) {
        break;
      }

      await page.keyboard.press('ArrowDown');
    }

    await expect(docSearch.input).toHaveAttribute(
      'aria-activedescendant',
      firstHitOptionId!
    );
    await expect(firstHitOption).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Enter');

    await expect(page).not.toHaveURL(initialURL, { timeout: 10000 });
  });

  test('Only the selected hit shows the select icon', async ({
    docSearch,
    page,
  }) => {
    await docSearch.typeQueryMatching();
    await expect(docSearch.hits).toBeVisible();
    const firstHitOption = page
      .locator('#docsearch-hits_docsearch_0-list')
      .getByRole('option')
      .first();
    const firstHitOptionId = await firstHitOption.getAttribute('id');

    for (let index = 0; index < MAX_KEYBOARD_NAVIGATION_STEPS; index++) {
      if (
        (await docSearch.input.getAttribute('aria-activedescendant')) ===
        firstHitOptionId
      ) {
        break;
      }

      await page.keyboard.press('ArrowDown');
    }

    await expect(firstHitOption).toHaveAttribute('aria-selected', 'true');
    await expect(
      firstHitOption.locator('.DocSearch-Hit-Select-Icon')
    ).toBeVisible();

    const unselectedIcons = page.locator(
      ".DocSearch-Hit:not([aria-selected='true']) .DocSearch-Hit-Select-Icon"
    );
    expect(await unselectedIcons.count()).toBeGreaterThan(0);
    for (const icon of await unselectedIcons.all()) {
      await expect(icon).toBeHidden();
    }
  });

  test('Keyboard navigation keeps working after clicking a group title or the footer', async ({
    docSearch,
    page,
  }) => {
    await docSearch.typeQueryMatching();
    await expect(docSearch.firstHit).toBeVisible();

    for (const target of [
      page.locator('.DocSearch-Hit-source').first(),
      page.locator('.DocSearch-Commands'),
    ]) {
      await target.click();
      await expect(docSearch.input).toBeFocused();

      const activeItemId = await docSearch.input.getAttribute(
        'aria-activedescendant'
      );
      await page.keyboard.press('ArrowDown');
      await expect(docSearch.input).toHaveAttribute(
        'aria-activedescendant',
        /.+/
      );
      await expect(docSearch.input).not.toHaveAttribute(
        'aria-activedescendant',
        activeItemId ?? ''
      );
    }
  });

  test('Pointer navigation leads to result', async ({ docSearch, page }) => {
    const initialURL = page.url();

    await docSearch.typeQueryMatching();
    await docSearch.clickFirstHit();

    await expect(page).not.toHaveURL(initialURL);
  });

  test("No results are displayed if query doesn't match", async ({
    docSearch,
    page,
  }) => {
    await docSearch.typeQueryNotMatching();
    await expect(page.getByText('No results found for')).toBeVisible();
  });

  test('Should not refer to Recent/Favorite in aria-controls', async ({
    docSearch,
  }) => {
    await expect(docSearch.input).not.toHaveAttribute('aria-controls');
  });

  test('Escapes raw HTML in hit attributes without executing scripts', async ({
    docSearch,
    page,
  }) => {
    const xssPayload = '<img src=x onerror="window.__docsearchXss = true">';

    await page.route('**/1/indexes/*/queries*', async (route) => {
      const body = route.request().postDataJSON() as
        | { requests?: Array<{ indexName?: string }> }
        | undefined;
      const requests = body?.requests ?? [{}];

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          results: requests.map((req, index) => ({
            index: req.indexName ?? 'docsearch',
            hits:
              index === 0
                ? [
                    {
                      objectID: 'xss-hit-1',
                      content: null,
                      url: 'https://docsearch.algolia.com/docs/what-is-docsearch',
                      url_without_anchor:
                        'https://docsearch.algolia.com/docs/what-is-docsearch',
                      type: 'lvl1',
                      anchor: null,
                      hierarchy: {
                        lvl0: 'Docs',
                        lvl1: xssPayload,
                        lvl2: null,
                        lvl3: null,
                        lvl4: null,
                        lvl5: null,
                        lvl6: null,
                      },
                    },
                    {
                      objectID: 'xss-hit-2',
                      content: null,
                      url: 'https://docsearch.algolia.com/docs/what-is-docsearch#snippet',
                      url_without_anchor:
                        'https://docsearch.algolia.com/docs/what-is-docsearch',
                      type: 'lvl1',
                      anchor: 'snippet',
                      hierarchy: {
                        lvl0: 'Docs',
                        lvl1: `Highlighted ${xssPayload}`,
                        lvl2: null,
                        lvl3: null,
                        lvl4: null,
                        lvl5: null,
                        lvl6: null,
                      },
                      _snippetResult: {
                        hierarchy: {
                          lvl1: {
                            value: `<mark>Highlighted</mark> ${xssPayload}`,
                            matchLevel: 'partial',
                          },
                        },
                      },
                    },
                  ]
                : [],
            nbHits: index === 0 ? 2 : 0,
            page: 0,
            nbPages: 1,
            hitsPerPage: 20,
          })),
        }),
      });
    });

    await docSearch.search('xss');

    const hitTitles = docSearch.modal.locator('.DocSearch-Hit-title');
    await expect(hitTitles.nth(0)).toBeVisible();
    await expect(hitTitles.nth(0)).toHaveText(xssPayload);
    await expect(hitTitles.nth(1)).toHaveText(`Highlighted ${xssPayload}`);
    await expect(hitTitles.nth(1).locator('mark')).toHaveText('Highlighted');
    await expect(docSearch.modal.locator('img[src="x"]')).toHaveCount(0);

    const xssExecuted = await page.evaluate(
      () => (window as unknown as Record<string, unknown>).__docsearchXss
    );
    expect(xssExecuted).toBeUndefined();
  });
});

test.describe('Recent and Favorites', () => {
  test.beforeEach(async ({ docSearch, page }) => {
    await docSearch.goto();
    await docSearch.openModal();
    await docSearch.typeQueryMatching();
    await docSearch.clickFirstHit();
    await page.waitForTimeout(1000);
    await docSearch.openModal();
    await expect(page.getByText('Recent')).toBeVisible();
  });

  test('Recent search is displayed after visiting a result', async ({
    docSearch,
    page,
  }) => {
    await docSearch.clearSearch();
    await expect(
      page.locator('#docsearch-recentSearches-item-0')
    ).toBeVisible();
  });

  test('Recent search can be deleted', async ({ docSearch, page }) => {
    await page
      .locator('#docsearch-recentSearches-item-0')
      .locator('[title="Remove this search from history"]')
      .click();
    await expect(docSearch.hits).not.toBeVisible();
  });

  test('Recent search can be pinned', async ({ page }) => {
    await page
      .locator('#docsearch-recentSearches-item-0')
      .locator('[title="Pin this search"]')
      .click();
    await expect(page.getByText('Pinned')).toBeVisible();
    await expect(
      page.locator('#docsearch-favoriteSearches-item-0')
    ).toBeVisible();
  });

  test('Pinned can be deleted', async ({ docSearch, page }) => {
    await page
      .locator('#docsearch-recentSearches-item-0')
      .locator('[title="Pin this search"]')
      .click();
    await expect(page.getByText('Pinned')).toBeVisible();
    await page
      .locator('#docsearch-favoriteSearches-item-0')
      .locator('[title="Remove this saved search"]')
      .click();
    await expect(docSearch.hits).not.toBeVisible();
  });
});
