import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** Admin login form at /admin. */
export class AdminLoginPage extends BasePage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.locator('#username').or(page.getByTestId('username'));
    this.passwordInput = page.locator('#password').or(page.getByTestId('password'));
    this.loginButton = page.locator('#doLogin').or(page.getByRole('button', { name: /^login$/i }));
  }

  async goto(): Promise<void> {
    await this.open('/admin');
    await expect(this.usernameInput).toBeVisible();
  }

  /** Empty strings are left untouched so "blank credentials" can be tested. */
  async login(username: string, password: string): Promise<void> {
    if (username) await this.usernameInput.fill(username);
    if (password) await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  /** After a rejected login the form must still be shown. */
  async expectLoginRejected(): Promise<void> {
    // Give the app a moment to (wrongly) log the user in before we assert.
    await this.page.waitForTimeout(1500);
    await expect(this.usernameInput).toBeVisible();
    await expect(this.loginButton).toBeVisible();
  }
}
