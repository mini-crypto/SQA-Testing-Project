import { test as base, expect } from '@playwright/test';
import { env } from '../config/env.config';
import { AdminLoginPage } from '../pages/AdminLoginPage';
import { AdminPage } from '../pages/AdminPage';
import { BookingPage } from '../pages/BookingPage';
import { ContactPage } from '../pages/ContactPage';
import { HomePage } from '../pages/HomePage';

type PageFixtures = {
  homePage: HomePage;
  contactPage: ContactPage;
  bookingPage: BookingPage;
  adminLoginPage: AdminLoginPage;
  adminPage: AdminPage;
  /** An AdminPage that is already logged in as the admin user. */
  loggedInAdmin: AdminPage;
};

/**
 * Custom `test` that hands every spec ready-made page objects.
 * Specs import { test, expect } from this file instead of '@playwright/test'.
 */
export const test = base.extend<PageFixtures>({
  homePage: async ({ page }, use) => use(new HomePage(page)),
  contactPage: async ({ page }, use) => use(new ContactPage(page)),
  bookingPage: async ({ page }, use) => use(new BookingPage(page)),
  adminLoginPage: async ({ page }, use) => use(new AdminLoginPage(page)),
  adminPage: async ({ page }, use) => use(new AdminPage(page)),

  loggedInAdmin: async ({ adminLoginPage, adminPage }, use) => {
    await adminLoginPage.goto();
    await adminLoginPage.login(env.adminUser, env.adminPassword);
    await adminPage.expectLoggedIn();
    await use(adminPage);
  },
});

export { expect };
