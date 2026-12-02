import { test, expect } from '../fixtures/pages.fixture';

test.describe('Home page & navigation', () => {
  test('TC_01_Home_PageLoad - Verify the home page loads successfully', { tag: '@positive' }, async ({ homePage, page }) => {
    await homePage.goto();
    await expect(page).toHaveTitle(/Restful-booker-platform demo/i);
    await expect(homePage.navBar).toBeVisible();
    await expect(homePage.heading).toBeVisible();
  });

  test("TC_02_Home_RoomsDisplayed - Verify rooms are listed with a 'Book now' option", { tag: '@positive' }, async ({ homePage }) => {
    await homePage.goto();
    await expect(homePage.bookNowButtons.first()).toBeVisible();
    expect(await homePage.bookNowButtons.count()).toBeGreaterThan(0);
  });

  test("TC_03_Nav_ContactLink - Verify the 'Contact' nav link shows the contact form", { tag: '@positive' }, async ({ homePage, contactPage }) => {
    await homePage.goto();
    await homePage.clickNav('Contact');
    await expect(contactPage.nameInput).toBeVisible();
    await expect(contactPage.nameInput).toBeInViewport();
  });
});
