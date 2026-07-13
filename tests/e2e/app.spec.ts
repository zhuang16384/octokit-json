import { test, expect } from '@playwright/test';

test.describe('JSON·GRID', () => {
  test('loads with sample data in the table view', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle('JSON·GRID');
    await expect(page.getByText('root: array · 6 items')).toBeVisible();
    await expect(page.getByText('▦ Table')).toBeVisible();
    await expect(page.getByText('⊟ Tree')).toBeVisible();

    // Inferred columns + a sample value.
    await expect(page.getByText('name').first()).toBeVisible();
    await expect(page.getByText('Ada Lovelace')).toBeVisible();
    await expect(page.getByText(/6 rows/)).toBeVisible();
  });

  test('sorts rows when clicking a column header', async ({ page }) => {
    await page.goto('/');
    await page.getByText('name', { exact: false }).first().click();
    await page.waitForTimeout(200);

    const firstNames = await page.locator('tbody tr td:nth-child(3)').evaluateAll((cells) =>
      cells.slice(0, 3).map((c) => c.textContent?.trim() ?? ''),
    );
    expect(firstNames).toEqual(['Ada Lovelace', 'Alan Turing', 'Grace Hopper']);
  });

  test('filters rows via the search box', async ({ page }) => {
    await page.goto('/');
    await page.getByPlaceholder('filter rows & values…').fill('Turing');
    await page.waitForTimeout(300);
    await expect(page.getByText(/1 row/)).toBeVisible();
  });

  test('opens the detail drawer when clicking a nested cell', async ({ page }) => {
    await page.goto('/');
    // The sample data has nested address objects rendered as "{ 3 }".
    await page.locator('span', { hasText: /^\{ 3 \}$/ }).first().click();
    await expect(page.getByText('INSPECT')).toBeVisible();
  });

  test('switches to the tree view and back', async ({ page }) => {
    await page.goto('/');
    await page.getByText('⊟ Tree').click();
    await page.waitForTimeout(300);
    // Tree view surfaces a container summary like "6 items".
    await expect(page.getByText('6 items').first()).toBeVisible();

    await page.getByText('▦ Table').click();
    await page.waitForTimeout(200);
    await expect(page.getByText('Ada Lovelace')).toBeVisible();
  });

  test('flattens nested columns on demand', async ({ page }) => {
    await page.goto('/');
    await page.getByText('⤸ Flatten nested').click();
    await page.waitForTimeout(300);
    await expect(page.getByText('address.city')).toBeVisible();
    await expect(page.getByText('address.country')).toBeVisible();
  });

  test('reports a parse error for invalid JSON', async ({ page }) => {
    await page.goto('/');
    const ta = page.getByPlaceholder(/Paste JSON here/);
    await ta.fill('{ not valid');
    await page.getByText('▶ Parse').click();
    await expect(page.getByText('⚠').first()).toBeVisible();
  });

  test('clears the data', async ({ page }) => {
    await page.goto('/');
    await page.getByText('Clear').click();
    await expect(page.getByText('No data — paste JSON above')).toBeVisible();
  });
});
