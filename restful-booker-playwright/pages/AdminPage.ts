import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface RoomDetails {
  name?: string;
  type?: string; // Single | Twin | Double | Family | Suite
  accessible?: boolean;
  price?: string;
  features?: string[]; // e.g. ['WiFi', 'TV']
}

/** Admin area after login: top menu and the room management form/list. */
export class AdminPage extends BasePage {
  readonly roomsLink: Locator;
  readonly messagesLink: Locator;
  readonly logoutLink: Locator;
  readonly roomNameInput: Locator;
  readonly typeSelect: Locator;
  readonly accessibleSelect: Locator;
  readonly priceInput: Locator;
  readonly createButton: Locator;

  constructor(page: Page) {
    super(page);
    // Menu items are links in most versions of the site; allow buttons too.
    this.roomsLink = this.menuItem(/^rooms$/i);
    this.messagesLink = this.menuItem(/messages/i);
    this.logoutLink = this.menuItem(/^logout$/i);

    this.roomNameInput = page.locator('#roomName').or(page.getByTestId('roomName'));
    this.typeSelect = page.locator('#type');
    this.accessibleSelect = page.locator('#accessible');
    this.priceInput = page.locator('#roomPrice').or(page.getByTestId('roomPrice'));
    this.createButton = page.locator('#createRoom').or(page.getByRole('button', { name: /^create$/i }));
  }

  private menuItem(name: RegExp): Locator {
    return this.page
      .getByRole('link', { name })
      .or(this.page.getByRole('button', { name }))
      .first();
  }

  async expectLoggedIn(): Promise<void> {
    await expect(this.logoutLink).toBeVisible();
  }

  async logout(): Promise<void> {
    await this.logoutLink.click();
  }

  async openMessages(): Promise<void> {
    await this.messagesLink.click();
  }

  async createRoom(room: RoomDetails): Promise<void> {
    if (room.name) await this.roomNameInput.fill(room.name);
    if (room.type) await this.typeSelect.selectOption({ label: room.type });
    if (room.accessible !== undefined) await this.accessibleSelect.selectOption(String(room.accessible));
    if (room.price) await this.priceInput.fill(room.price);
    for (const feature of room.features ?? []) {
      await this.page.getByLabel(feature, { exact: true }).check();
    }
    await this.createButton.click();
  }

  async expectRoomListed(name: string): Promise<void> {
    await expect(this.page.getByText(name).first()).toBeVisible();
  }

  async expectError(message: string | RegExp): Promise<void> {
    await this.expectText(message);
  }
}
