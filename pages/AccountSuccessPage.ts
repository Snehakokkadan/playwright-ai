import { Locator, Page } from '@playwright/test';

export class AccountSuccessPage {
  private readonly page: Page;

  // Locators
  private readonly successHeading: Locator;
  private readonly myAccountLink: Locator;
  private readonly continueLink: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.successHeading = page.getByRole('heading', {
      name: 'Your Account Has Been Created!',
      exact: true,
    });
    this.myAccountLink = page.getByRole('link', { name: 'My Account', exact: true }).first();
    this.continueLink = page.getByRole('link', { name: 'Continue', exact: true });
  }

  /**
   * Checks whether account creation succeeded.
   * @returns Promise<boolean> - true when the success heading is visible
   */
  async isAccountCreated(): Promise<boolean> {
    await this.successHeading.waitFor({ state: 'visible' });
    return true;
  }

  /**
   * Checks whether My Account navigation is available.
   * @returns Promise<boolean> - true when the My Account link is visible
   */
  async isAccountNavigationAvailable(): Promise<boolean> {
    await this.myAccountLink.waitFor({ state: 'visible' });
    return true;
  }

  /**
   * Continues to the My Account dashboard.
   */
  async clickContinue(): Promise<void> {
    await this.continueLink.click();
  }
}
