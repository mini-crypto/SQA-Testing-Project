import { test, expect } from '../fixtures/pages.fixture';
import booking from '../test-data/booking.json';
import { futureStay } from '../utils/helpers';

test.describe('Room booking', () => {
  // ---------- Positive ----------
  test("TC_05_Booking_OpenRoomReservation - Clicking 'Book now' opens the room reservation page", { tag: '@positive' }, async ({ homePage, bookingPage, page }) => {
    await homePage.goto();
    await homePage.openFirstRoom();
    await expect(page).toHaveURL(/\/reservation\//);
    await expect(bookingPage.reserveNowButton.first()).toBeVisible();
  });

  test('TC_06_Booking_ValidReservation - Book a room with valid guest details', { tag: '@positive' }, async ({ bookingPage }) => {
    await bookingPage.openRoomReservation(futureStay(booking.stayNights));
    await bookingPage.openBookingForm();
    await bookingPage.fillGuest(booking.guest);
    await bookingPage.submitBooking();
    await bookingPage.expectConfirmed();
  });

  // ---------- Negative ----------
  test('TC_18_Booking_EmptyGuestDetails - Reserve a room without entering guest details', { tag: '@negative' }, async ({ bookingPage }) => {
    await bookingPage.openRoomReservation(futureStay(booking.stayNights));
    await bookingPage.openBookingForm();
    await bookingPage.submitBooking();
    await bookingPage.expectError(/should not be blank|must not be (blank|empty)|size must be between/i);
    await bookingPage.expectNotConfirmed();
  });

  test('TC_19_Booking_InvalidEmail - Reserve a room with an invalid email address', { tag: '@negative' }, async ({ bookingPage }) => {
    await bookingPage.openRoomReservation(futureStay(booking.stayNights));
    await bookingPage.openBookingForm();
    await bookingPage.fillGuest({ ...booking.guest, email: booking.invalidEmail });
    await bookingPage.submitBooking();
    await bookingPage.expectError(/must be a well-formed email address/i);
    await bookingPage.expectNotConfirmed();
  });
});
