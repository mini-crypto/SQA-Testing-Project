import { test } from '../fixtures/pages.fixture';
import contact from '../test-data/contact.json';

/** Builds a regex for the "<Field> may/must not be blank" message (wording differs between versions). */
const blank = (field: string) => new RegExp(`${field} (may|must) not be blank`, 'i');

test.describe('Contact form', () => {
  test.beforeEach(async ({ contactPage }) => {
    await contactPage.goto();
  });

  // ---------- Positive ----------
  test('TC_04_Contact_ValidSubmit - Submit the contact form with valid details', { tag: '@positive' }, async ({ contactPage }) => {
    await contactPage.submitForm(contact.valid);
    await contactPage.expectSuccess(contact.valid.name);
  });

  // ---------- Negative ----------
  test('TC_11_Contact_AllFieldsEmpty - Submit the contact form with every field empty', { tag: '@negative' }, async ({ contactPage }) => {
    await contactPage.submit();
    for (const field of ['Name', 'Email', 'Phone', 'Subject', 'Message']) {
      await contactPage.expectError(blank(field));
    }
    await contactPage.expectNoConfirmation();
  });

  test('TC_12_Contact_InvalidEmail - Submit the contact form with an invalid email address', { tag: '@negative' }, async ({ contactPage }) => {
    await contactPage.submitForm({ ...contact.valid, email: contact.invalidEmail });
    await contactPage.expectError(/must be a well-formed email address/i);
    await contactPage.expectNoConfirmation();
  });

  test('TC_13_Contact_EmptyName - Submit the contact form with the Name field empty', { tag: '@negative' }, async ({ contactPage }) => {
    await contactPage.submitForm({ ...contact.valid, name: '' });
    await contactPage.expectError(blank('Name'));
    await contactPage.expectNoConfirmation();
  });

  test('TC_14_Contact_EmptyMessage - Submit the contact form with the Message field empty', { tag: '@negative' }, async ({ contactPage }) => {
    await contactPage.submitForm({ ...contact.valid, message: '' });
    await contactPage.expectError(/Message (may|must) not be blank|Message must be between 20 and 2000 characters/i);
    await contactPage.expectNoConfirmation();
  });
});
