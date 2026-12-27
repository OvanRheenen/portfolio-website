import { test as base, expect, type Locator } from '@playwright/test';

// These run against sample content in CI and against the live site after a deploy,
// so they must not depend on specific texts, titles or numbers of works.

const isLive = !!process.env.BASE_URL;

// Every test also fails on an uncaught browser error, such as a hydration mismatch.
const test = base.extend<{ failOnPageError: void }>({
  failOnPageError: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await use();
      expect(errors, 'uncaught errors in the browser').toEqual([]);
    },
    { auto: true },
  ],
});

// CI has no storage bucket, so images can only be checked on the live site.
async function expectImageLoaded(image: Locator) {
  if (!isLive) return;
  await expect
    .poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0), {
      message: 'image should load',
    })
    .toBe(true);
}

test('home shows works, and a work opens', async ({ page, isMobile }) => {
  expect((await page.goto('/'))?.status()).toBe(200);

  const dot = page.locator('main button').first();
  await expect(dot).toBeVisible();
  await expectImageLoaded(dot.locator('img'));

  // Dots are placed at random and can overlap, so open one by keyboard instead of by mouse.
  const title = (await dot.getAttribute('aria-label')) ?? '';
  await dot.press('Enter');
  await expect(page).toHaveURL(/\?work=/);
  await expect(page.getByRole('heading', { name: title, exact: true }).first()).toBeInViewport();

  if (!isMobile) {
    await page.getByRole('button', { name: 'Close' }).click();
    await expect(page).not.toHaveURL(/\?work=/);
  }
});

test('about shows the bio and portrait', async ({ page }) => {
  expect((await page.goto('/about'))?.status()).toBe(200);
  await expect(page.locator('main p').first()).toHaveText(/\S/);
  await expectImageLoaded(page.locator('main img').first());
});

test('contact shows contact links', async ({ page }) => {
  expect((await page.goto('/contact'))?.status()).toBe(200);
  const link = page.locator('main a').first();
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute('href', /\S/);
});

test('admin opens', async ({ page }) => {
  expect((await page.goto('/admin'))?.status()).toBe(200);
  // The login form, or the create-first-user form on an empty database.
  await expect(page.locator('input[name="email"]')).toBeVisible();
});
