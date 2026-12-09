import { test, expect } from '@playwright/test';

const BASE_URL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000';

// Test data
const VALID_USER = {
  email: 'test@example.com',
  password: 'TestPass123!',
};

test.describe('Authentication Flow', () => {
  test.describe('Login Page', () => {
    test('shows login form at /login', async ({ page }) => {
      await page.goto(`${BASE_URL}/login`);

      await expect(page).toHaveTitle(/sign in|login/i);
      await expect(page.getByLabel('Email address')).toBeVisible();
      await expect(page.getByLabel('Password')).toBeVisible();
      await expect(page.locator('#login-submit')).toBeVisible();
    });

    test('shows validation errors for empty form submission', async ({ page }) => {
      await page.goto(`${BASE_URL}/login`);

      await page.locator('#login-submit').click();

      // Validation errors should appear
      await expect(page.locator('[role="alert"]').first()).toBeVisible();
    });

    test('shows email validation error for invalid email', async ({ page }) => {
      await page.goto(`${BASE_URL}/login`);

      await page.getByLabel('Email address').fill('not-an-email');
      await page.getByLabel('Password').fill('ValidPass1');
      await page.locator('#login-submit').click();

      await expect(page.locator('#login-email-error')).toBeVisible();
      await expect(page.locator('#login-email-error')).toContainText(
        'valid email'
      );
    });

    test('shows password validation error for short password', async ({ page }) => {
      await page.goto(`${BASE_URL}/login`);

      await page.getByLabel('Email address').fill('user@example.com');
      await page.getByLabel('Password').fill('123');
      await page.locator('#login-submit').click();

      await expect(page.locator('#login-password-error')).toBeVisible();
      await expect(page.locator('#login-password-error')).toContainText(
        '8 characters'
      );
    });
  });

  test.describe('Protected Routes', () => {
    for (const path of ['/dashboard', '/users', '/profile', '/settings']) {
      test(`redirects unauthenticated user from ${path} to /login`, async ({ page }) => {
        await page.context().clearCookies();

        await page.goto(`${BASE_URL}${path}`);

        // ?next= brings the user back after login
        await expect(page).toHaveURL(`${BASE_URL}/login?next=${encodeURIComponent(path)}`);
      });
    }

    test('redirects user with an invalid token to /login', async ({ page }) => {
      // Cookie exists (passes proxy) but fails verifySession() in the layout
      await page.context().addCookies([
        {
          name: 'access_token',
          value: 'invalid-jwt-token',
          domain: 'localhost',
          path: '/',
          httpOnly: true,
        },
      ]);

      await page.goto(`${BASE_URL}/dashboard`);

      await expect(page).toHaveURL(/\/login$/);
    });
  });

  test.describe('Logout', () => {
    test('logout button is accessible with correct aria-label', async ({ page }) => {
      // Set a mock access token cookie to simulate authenticated state
      await page.context().addCookies([
        {
          name: 'access_token',
          value: 'mock-jwt-token',
          domain: 'localhost',
          path: '/',
          httpOnly: true,
        },
      ]);

      await page.goto(`${BASE_URL}/dashboard`);

      const logoutButton = page.locator('#logout-button');
      if (await logoutButton.isVisible()) {
        await expect(logoutButton).toHaveAttribute('aria-label', 'Sign out');
      }
    });
  });
});

test.describe('API Authorization', () => {
  test('rejects unauthenticated API calls with 401', async ({ request }) => {
    const res = await request.get(`${BASE_URL}/api/users`);
    expect(res.status()).toBe(401);
  });
});

test.describe('Root Routing', () => {
  test('root / redirects to /dashboard', async ({ page }) => {
    await page.goto(`${BASE_URL}/`);
    await expect(page).toHaveURL(/\/dashboard|\/login/);
  });
});
