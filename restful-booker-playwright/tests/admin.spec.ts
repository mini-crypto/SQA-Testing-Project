import { test, expect } from '../fixtures/pages.fixture';
import { env } from '../config/env.config';
import admin from '../test-data/admin.json';
import { uniqueSuffix } from '../utils/helpers';

test.describe('Admin area', () => {
  // ---------- Positive ----------
  test('TC_07_Admin_ValidLogin - Log in to the admin area with valid credentials', { tag: '@positive' }, async ({ adminLoginPage, adminPage }) => {
    await adminLoginPage.goto();
    await adminLoginPage.login(env.adminUser, env.adminPassword);
    await adminPage.expectLoggedIn();
  });

  test('TC_08_Admin_Logout - Log out of the admin area', { tag: '@positive' }, async ({ loggedInAdmin, adminLoginPage }) => {
    await loggedInAdmin.logout();
    await expect(adminLoginPage.usernameInput).toBeVisible();
    await expect(adminLoginPage.loginButton).toBeVisible();
  });

  test('TC_09_Admin_CreateRoom_Valid - Create a new room with valid details', { tag: '@positive' }, async ({ loggedInAdmin }) => {
    const name = `Room-${uniqueSuffix()}`;
    await loggedInAdmin.createRoom({ name, ...admin.newRoom });
    await loggedInAdmin.expectRoomListed(name);
  });

  test("TC_10_Admin_NavigateToMessages - Open the admin 'Messages' page", { tag: '@positive' }, async ({ loggedInAdmin, page }) => {
    await loggedInAdmin.openMessages();
    await expect(page).toHaveURL(/\/admin\/message/i); // the site uses the singular "message"
  });

  // ---------- Negative ----------
  test('TC_15_Admin_InvalidPassword - Log in with a valid username and a wrong password', { tag: '@negative' }, async ({ adminLoginPage }) => {
    await adminLoginPage.goto();
    await adminLoginPage.login(admin.invalidPassword.username, admin.invalidPassword.password);
    await adminLoginPage.expectLoginRejected();
  });

  test('TC_16_Admin_EmptyCredentials - Log in with empty username and password', { tag: '@negative' }, async ({ adminLoginPage }) => {
    await adminLoginPage.goto();
    await adminLoginPage.login('', '');
    await adminLoginPage.expectLoginRejected();
  });

  test('TC_17_Admin_InvalidUsername - Log in with an unknown username and a valid password', { tag: '@negative' }, async ({ adminLoginPage }) => {
    await adminLoginPage.goto();
    await adminLoginPage.login(admin.invalidUsername.username, admin.invalidUsername.password);
    await adminLoginPage.expectLoginRejected();
  });

  test('TC_20_Admin_CreateRoom_EmptyName - Create a room without a room name', { tag: '@negative' }, async ({ loggedInAdmin }) => {
    await loggedInAdmin.createRoom({ ...admin.newRoom, name: '' });
    await loggedInAdmin.expectError(/Room name must be set/i);
  });
});
