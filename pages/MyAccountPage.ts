import { Locator, Page } from '@playwright/test';

export class MyAccountPage {
  private readonly page: Page;

  // Locators
  private readonly pageHeading: Locator;
  private readonly editAccountLink: Locator;
  private readonly logoutLink: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.pageHeading = page.getByRole('heading', { name: 'My Account', exact: true }).first();
    this.editAccountLink = page.getByRole('link', {
      name: 'Edit your account information',
      exact: true,
    });
    this.logoutLink = page.getByRole('link', { name: 'Logout', exact: true });
  }

  /**
   * Checks whether the My Account page is displayed.
   * @returns Promise<boolean> - true when the page heading is visible
   */
  async isMyAccountPageExists(): Promise<boolean> {
    await this.pageHeading.waitFor({ state: 'visible' });
    return true;
  }

  /**
   * Checks whether the authenticated account dashboard is visible.
   * @returns Promise<boolean> - true when an account-management link is visible
   */
  async isAccountDashboardVisible(): Promise<boolean> {
    await this.editAccountLink.waitFor({ state: 'visible' });
    return true;
  }

  /**
   * Logs out the authenticated customer.
   */
  async clickLogout(): Promise<void> {
    await this.logoutLink.click();
  }
}
