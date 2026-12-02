import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** Landing page: navigation bar, hero section and the list of rooms. */
export class HomePage extends BasePage {
  readonly navBar: Locator;
  readonly heading: Locator;
  readonly bookNowButtons: Locator;

  constructor(page: Page) {
    super(page);
    this.navBar = page.getByRole('navigation').first();
    this.heading = page.getByRole('heading').first();
    // "Book now" may be rendered as a link or as a button depending on the site version.
    this.bookNowButtons = page
      .getByRole('link', { name: /book now/i })
      .or(page.getByRole('button', { name: /book now/i }));
  }

  async goto(): Promise<void> {
    await this.open('/');
  }

  navLink(name: string | RegExp): Locator {
    return this.navBar.getByRole('link', { name });
  }

  async clickNav(name: string | RegExp): Promise<void> {
    await this.navLink(name).click();
  }

  /**
   * "Book now" links that belong to a room card (they point to /reservation/<id>).
   * The "Book now" button in the hero banner only scrolls to #booking, so it is excluded.
   */
  get roomBookLinks(): Locator {
    return this.page.locator('a[href*="/reservation/"]');
  }

  async openFirstRoom(): Promise<void> {
    const link = this.roomBookLinks.first();
    await link.scrollIntoViewIfNeeded();
    await link.click();
  }
}
