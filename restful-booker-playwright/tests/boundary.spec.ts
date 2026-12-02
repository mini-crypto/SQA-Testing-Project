import { test } from '../fixtures/pages.fixture';
import contact from '../test-data/contact.json';
import { textOfLength } from '../utils/helpers';

/**
 * Boundary Value Analysis on the contact form.
 * Limits (taken from the form's own validation messages):
 *   Phone   11 - 21 characters
 *   Subject  5 - 100 characters
 *   Message 20 - 2000 characters
 */
test.describe('Contact form - Boundary Value Analysis', () => {
  test.beforeEach(async ({ contactPage }) => {
    await contactPage.goto();
  });

  test('TC_21_BVA_ContactPhone_10Chars - Phone with 10 characters (one below minimum)', { tag: '@bva' }, async ({ contactPage }) => {
    await contactPage.submitForm({ ...contact.valid, phone: contact.boundary.phoneBelowMin });
    await contactPage.expectError(/Phone must be between 11 and 21 characters/i);
    await contactPage.expectNoConfirmation();
  });

  test('TC_22_BVA_ContactPhone_11Chars - Phone with 11 characters (minimum)', { tag: '@bva' }, async ({ contactPage }) => {
    await contactPage.submitForm({ ...contact.valid, phone: contact.boundary.phoneAtMin });
    await contactPage.expectSuccess(contact.valid.name);
  });

  test('TC_23_BVA_ContactSubject_4Chars - Subject with 4 characters (one below minimum)', { tag: '@bva' }, async ({ contactPage }) => {
    await contactPage.submitForm({ ...contact.valid, subject: contact.boundary.subjectBelowMin });
    await contactPage.expectError(/Subject must be between 5 and 100 characters/i);
    await contactPage.expectNoConfirmation();
  });

  test('TC_24_BVA_ContactMessage_19Chars - Message with 19 characters (one below minimum)', { tag: '@bva' }, async ({ contactPage }) => {
    await contactPage.submitForm({ ...contact.valid, message: textOfLength(contact.boundary.messageBelowMinLength) });
    await contactPage.expectError(/Message must be between 20 and 2000 characters/i);
    await contactPage.expectNoConfirmation();
  });

  test('TC_25_BVA_ContactMessage_20Chars - Message with 20 characters (minimum)', { tag: '@bva' }, async ({ contactPage }) => {
    await contactPage.submitForm({ ...contact.valid, message: textOfLength(contact.boundary.messageAtMinLength) });
    await contactPage.expectSuccess(contact.valid.name);
  });
});
