import { Locator, Page } from '@playwright/test';

export class LoginPage {
  private readonly page: Page;

  // Locators
  private readonly returningCustomerHeading: Locator;
  private readonly emailInput: Locator;
  private readonly passwordInput: Locator;
  private readonly loginButton: Locator;
  private readonly warningMessage: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.returningCustomerHeading = page.getByRole('heading', {
      name: 'Returning Customer',
      exact: true,
    });
    this.emailInput = page.getByRole('textbox', { name: 'E-Mail Address', exact: true });
    this.passwordInput = page.getByRole('textbox', { name: 'Password', exact: true });
    this.loginButton = page.getByRole('button', { name: 'Login', exact: true });
    this.warningMessage = page.locator('.alert-danger');
  }

  /**
   * Checks whether the login page is displayed.
   * @returns Promise<boolean> - true when the returning-customer heading is visible
   */
  async isLoginPageExists(): Promise<boolean> {
    await this.returningCustomerHeading.waitFor({ state: 'visible' });
    return true;
  }

  /**
   * Logs in with the supplied customer credentials.
   * @param email - Customer email address
   * @param password - Customer password
   */
  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email.trim());
    await this.passwordInput.fill(password.trim());
    await this.loginButton.click();
  }

  /**
   * Logs in with invalid credentials and captures the warning.
   * @param email - Invalid customer email address
   * @param password - Invalid customer password
   * @returns Promise<string> - displayed warning message
   */
  async loginExpectingFailure(email: string, password: string): Promise<string> {
    await this.emailInput.fill(email.trim());
    await this.passwordInput.fill(password.trim());
    await Promise.all([
      this.warningMessage.waitFor({ state: 'visible' }),
      this.loginButton.click(),
    ]);
    return ((await this.warningMessage.textContent()) ?? '').trim();
  }
}
