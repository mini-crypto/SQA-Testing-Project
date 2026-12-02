import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface GuestDetails {
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
}

export interface StayDates {
  checkin: string; // YYYY-MM-DD
  checkout: string; // YYYY-MM-DD
}

/** Room reservation page (opened with "Book now") and its booking form. */
export class BookingPage extends BasePage {
  readonly bookNowButtons: Locator;
  readonly reserveNowButton: Locator;
  readonly firstnameInput: Locator;
  readonly lastnameInput: Locator;
  readonly emailInput: Locator;
  readonly phoneInput: Locator;

  constructor(page: Page) {
    super(page);
    this.bookNowButtons = page
      .getByRole('link', { name: /book now/i })
      .or(page.getByRole('button', { name: /book now/i }));
    this.reserveNowButton = page.getByRole('button', { name: /reserve now/i });
    this.firstnameInput = page.locator('input[name="firstname"]').or(page.getByPlaceholder('Firstname'));
    this.lastnameInput = page.locator('input[name="lastname"]').or(page.getByPlaceholder('Lastname'));
    this.emailInput = page.locator('input[name="email"]').or(page.getByPlaceholder('Email'));
    this.phoneInput = page.locator('input[name="phone"]').or(page.getByPlaceholder('Phone'));
  }

  /**
   * Home page -> "Book now" on the first room -> reservation page.
   * If dates are supplied they replace the check-in / check-out in the URL so
   * the test does not depend on dragging over the calendar.
   */
  async openRoomReservation(dates?: StayDates): Promise<void> {
    await this.open('/');
    // Use the room card's link (/reservation/<id>); the hero "Book now" only scrolls the page.
    const roomLink = this.page.locator('a[href*="/reservation/"]').first();
    await roomLink.scrollIntoViewIfNeeded();
    await roomLink.click();
    await this.page.waitForURL(/\/reservation\//, { timeout: 15_000 });
    if (dates) {
      const url = new URL(this.page.url());
      url.searchParams.set('checkin', dates.checkin);
      url.searchParams.set('checkout', dates.checkout);
      await this.page.goto(url.toString(), { waitUntil: 'domcontentloaded' });
    }
  }

  /** Clicks the first "Reserve Now" button, which reveals the guest form. */
  async openBookingForm(): Promise<void> {
    await this.reserveNowButton.first().click();
    await expect(this.firstnameInput).toBeVisible();
  }

  async fillGuest(guest: Partial<GuestDetails>): Promise<void> {
    const fields: Array<[Locator, string | undefined]> = [
      [this.firstnameInput, guest.firstname],
      [this.lastnameInput, guest.lastname],
      [this.emailInput, guest.email],
      [this.phoneInput, guest.phone],
    ];
    for (const [locator, value] of fields) {
      if (value !== undefined) await locator.fill(value);
    }
  }

  /** Submits the guest form (the last "Reserve Now" button on the page). */
  async submitBooking(): Promise<void> {
    await this.reserveNowButton.last().click();
  }

  async expectConfirmed(): Promise<void> {
    await this.expectText(/booking confirmed/i);
  }

  async expectNotConfirmed(): Promise<void> {
    await this.expectNoText(/booking confirmed/i);
  }

  async expectError(message: string | RegExp): Promise<void> {
    await this.expectText(message);
  }
}
