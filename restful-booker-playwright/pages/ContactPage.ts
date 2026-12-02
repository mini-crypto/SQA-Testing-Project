import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface ContactDetails {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

/** The "Contact" form at the bottom of the home page. */
export class ContactPage extends BasePage {
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly phoneInput: Locator;
  readonly subjectInput: Locator;
  readonly messageInput: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    super(page);
    // id first, data-testid as a fallback (older versions of the site used data-testid)
    this.nameInput = page.locator('#name').or(page.getByTestId('ContactName'));
    this.emailInput = page.locator('#email').or(page.getByTestId('ContactEmail'));
    this.phoneInput = page.locator('#phone').or(page.getByTestId('ContactPhone'));
    this.subjectInput = page.locator('#subject').or(page.getByTestId('ContactSubject'));
    this.messageInput = page.locator('#description').or(page.getByTestId('ContactDescription'));
    this.submitButton = page
      .getByRole('button', { name: /^submit$/i })
      .or(page.locator('#submitContact'));
  }

  async goto(): Promise<void> {
    await this.open('/');
    await this.nameInput.scrollIntoViewIfNeeded();
  }

  /** Fills only the fields that are provided; an empty string clears the field. */
  async fillForm(details: Partial<ContactDetails>): Promise<void> {
    const fields: Array<[Locator, string | undefined]> = [
      [this.nameInput, details.name],
      [this.emailInput, details.email],
      [this.phoneInput, details.phone],
      [this.subjectInput, details.subject],
      [this.messageInput, details.message],
    ];
    for (const [locator, value] of fields) {
      if (value !== undefined) await locator.fill(value);
    }
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
  }

  async submitForm(details: Partial<ContactDetails>): Promise<void> {
    await this.fillForm(details);
    await this.submit();
  }

  async expectSuccess(name?: string): Promise<void> {
    await this.expectText(/thanks for getting in touch/i);
    if (name) await this.expectText(name);
  }

  async expectNoConfirmation(): Promise<void> {
    await this.expectNoText(/thanks for getting in touch/i);
  }

  async expectError(message: string | RegExp): Promise<void> {
    await this.expectText(message);
  }
}
