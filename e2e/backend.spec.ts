import { test, expect } from '@playwright/test';

/**
 * Smoke tests against a REAL backend (nest-boilerplate) — skipped unless
 * `E2E_BACKEND=1`. Needs the backend running with its seeded admin
 * (`npm run db:seed` there), without 2FA on that account:
 *
 *   E2E_BACKEND=1 npx playwright test e2e/backend.spec.ts --project=chromium
 *
 * Override the account with E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD.
 */
const ADMIN = {
  email: process.env.E2E_ADMIN_EMAIL ?? 'admin@example.com',
  password: process.env.E2E_ADMIN_PASSWORD ?? 'change-me-please',
};

test.skip(!process.env.E2E_BACKEND, 'Set E2E_BACKEND=1 with nest-boilerplate running');

test('wrong credentials show the error on the login form', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email address').fill('nobody@example.test');
  await page.getByLabel('Password').fill('wrong-password-123');
  await page.locator('#login-submit').click();
  await expect(page.getByTestId('login-error')).toContainText('Invalid email or password');
  await expect(page).toHaveURL(/\/login$/);
});

test.describe('With the backend', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email address').fill(ADMIN.email);
    await page.getByLabel('Password').fill(ADMIN.password);
    await page.locator('#login-submit').click();
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('admin signs in and sees the users list', async ({ page }) => {
    await page.goto('/users');
    await expect(page.getByRole('heading', { name: 'Users', level: 1 })).toBeVisible();
    await expect(page.getByRole('cell', { name: ADMIN.email })).toBeVisible();
  });

  test('admin sees their sign-in in the audit log', async ({ page }) => {
    await page.goto('/audit-logs');
    await expect(page.getByRole('heading', { name: 'Audit Log', level: 1 })).toBeVisible();
    await expect(
      page.getByTestId('audit-log-row').filter({ hasText: 'auth.login-succeeded' }).first(),
    ).toBeVisible();
  });
});
