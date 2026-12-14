import { Locator, Page } from '@playwright/test';

export class LogoutPage {
  private readonly page: Page;

  // Locators
  private readonly pageHeading: Locator;
  private readonly logoutMessage: Locator;
  private readonly continueLink: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.pageHeading = page.getByRole('heading', { name: 'Account Logout', exact: true });
    this.logoutMessage = page.getByText(
      'You have been logged off your account. It is now safe to leave the computer.',
      { exact: true },
    );
    this.continueLink = page.getByRole('link', { name: 'Continue', exact: true });
  }

  /**
   * Checks whether the logout confirmation page is displayed.
   * @returns Promise<boolean> - true when the logout heading and message are visible
   */
  async isLogoutPageExists(): Promise<boolean> {
    await this.pageHeading.waitFor({ state: 'visible' });
    await this.logoutMessage.waitFor({ state: 'visible' });
    return true;
  }

  /**
   * Continues to the store home page.
   */
  async clickContinue(): Promise<void> {
    await this.continueLink.click();
  }
}
