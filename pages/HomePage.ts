import { Locator, Page } from '@playwright/test';

export class HomePage {
  private readonly page: Page;

  // Locators
  private readonly myAccountButton: Locator;
  private readonly registerLink: Locator;
  private readonly loginLink: Locator;
  private readonly logoutLink: Locator;
  private readonly searchInput: Locator;
  private readonly shoppingCartLink: Locator;
  private readonly storeLogo: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.myAccountButton = page.getByText('My Account', { exact: true }).first();
    this.registerLink = page.getByRole('link', { name: 'Register', exact: true });
    this.loginLink = page.getByRole('link', { name: 'Login', exact: true });
    this.logoutLink = page.getByRole('link', { name: 'Logout', exact: true });
    this.searchInput = page.getByRole('textbox', { name: 'Search', exact: true });
    this.shoppingCartLink = page.getByRole('link', { name: 'Shopping Cart', exact: true }).first();
    this.storeLogo = page
      .getByRole('link', { name: /^(Your Store|Qafox\.com)$/ })
      .first();
  }

  /**
   * Checks whether the home page is displayed.
   * @returns Promise<boolean> - true when the store logo is visible
   */
  async isHomePageExists(): Promise<boolean> {
    await this.storeLogo.waitFor({ state: 'visible' });
    return true;
  }

  /**
   * Opens the My Account menu.
   */
  async clickMyAccount(): Promise<void> {
    await this.myAccountButton.click();
  }

  /**
   * Opens the customer registration page.
   */
  async clickRegister(): Promise<void> {
    await this.clickMyAccount();
    await this.registerLink.click();
  }

  /**
   * Opens the customer login page.
   */
  async clickLogin(): Promise<void> {
    await this.clickMyAccount();
    await this.loginLink.click();
  }

  /**
   * Searches for a product from the store header.
   * @param productName - Product name to search for
   */
  async searchForProduct(productName: string): Promise<void> {
    await this.searchInput.fill(productName);
    await this.searchInput.press('Enter');
  }

  /**
   * Opens the shopping cart.
   */
  async openShoppingCart(): Promise<void> {
    await this.shoppingCartLink.click();
  }

  /**
   * Checks whether authenticated account navigation is available.
   * @returns Promise<boolean> - true when the Logout link is visible
   */
  async isAuthenticatedNavigationVisible(): Promise<boolean> {
    await this.clickMyAccount();
    return this.logoutLink.isVisible();
  }

  /**
   * Checks whether guest account navigation is available.
   * @returns Promise<boolean> - true when Login and Register links are visible
   */
  async isGuestNavigationVisible(): Promise<boolean> {
    await this.clickMyAccount();
    return (await this.loginLink.isVisible()) && (await this.registerLink.isVisible());
  }
}
