import { Locator, Page } from '@playwright/test';

export type RegistrationData = {
  firstName: string;
  lastName: string;
  email: string;
  telephone: string;
  password: string;
  passwordConfirmation: string;
};

export class RegisterPage {
  private readonly page: Page;

  // Locators
  private readonly pageHeading: Locator;
  private readonly firstNameInput: Locator;
  private readonly lastNameInput: Locator;
  private readonly emailInput: Locator;
  private readonly telephoneInput: Locator;
  private readonly passwordInput: Locator;
  private readonly passwordConfirmationInput: Locator;
  private readonly privacyPolicyCheckbox: Locator;
  private readonly continueButton: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.pageHeading = page.getByRole('heading', { name: 'Register Account', exact: true });
    this.firstNameInput = page.getByRole('textbox', { name: '* First Name' });
    this.lastNameInput = page.getByRole('textbox', { name: '* Last Name' });
    this.emailInput = page.getByRole('textbox', { name: '* E-Mail' });
    this.telephoneInput = page.getByRole('textbox', { name: '* Telephone', exact: true });
    this.passwordInput = page.getByRole('textbox', { name: '* Password', exact: true });
    this.passwordConfirmationInput = page.getByRole('textbox', {
      name: '* Password Confirm',
      exact: true,
    });
    this.privacyPolicyCheckbox = page.locator('input[name="agree"]');
    this.continueButton = page.getByRole('button', { name: 'Continue', exact: true });
  }

  /**
   * Checks whether the registration page is displayed.
   * @returns Promise<boolean> - true when the registration heading is visible
   */
  async isRegistrationPageExists(): Promise<boolean> {
    await this.pageHeading.waitFor({ state: 'visible' });
    return true;
  }

  /**
   * Completes the registration form with customer data.
   * @param userData - Customer registration details
   */
  async completeRegistration(userData: RegistrationData): Promise<void> {
    await this.firstNameInput.fill(userData.firstName);
    await this.lastNameInput.fill(userData.lastName);
    await this.emailInput.fill(userData.email);
    if (await this.telephoneInput.isVisible()) {
      await this.telephoneInput.fill(userData.telephone);
    }
    await this.passwordInput.fill(userData.password);
    if (await this.passwordConfirmationInput.isVisible()) {
      await this.passwordConfirmationInput.fill(userData.passwordConfirmation);
    }
    await this.privacyPolicyCheckbox.check();
  }

  /**
   * Submits the registration form.
   */
  async submitRegistration(): Promise<void> {
    await this.continueButton.click();
  }
}
