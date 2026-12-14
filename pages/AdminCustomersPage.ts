import { Locator, Page } from '@playwright/test';

export type AdminCustomerDetails = {
  firstName: string;
  lastName: string;
  email: string;
  enabled: boolean;
};

export class AdminCustomersPage {
  private readonly page: Page;
  private readonly usernameInput: Locator;
  private readonly passwordInput: Locator;
  private readonly loginButton: Locator;
  private readonly dashboardHeading: Locator;
  private readonly customersMenu: Locator;
  private readonly customersLink: Locator;
  private readonly emailFilterInput: Locator;
  private readonly filterButton: Locator;
  private readonly firstNameInput: Locator;
  private readonly lastNameInput: Locator;
  private readonly emailInput: Locator;
  private readonly statusCheckbox: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.getByRole('textbox', { name: 'Username' });
    this.passwordInput = page.getByRole('textbox', { name: 'Password' });
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.dashboardHeading = page.getByRole('heading', { name: 'Dashboard', exact: true });
    this.customersMenu = page.locator('a[href="#collapse-6"]');
    this.customersLink = page.locator(
      '#collapse-6 a[href*="route=customer/customer&"], #collapse-6 a[href*="route=customer/customer%26"]',
    );
    this.emailFilterInput = page.getByRole('textbox', { name: 'E-Mail' });
    this.filterButton = page.getByRole('button', { name: 'Filter' });
    this.firstNameInput = page.getByRole('textbox', { name: '* First Name' });
    this.lastNameInput = page.getByRole('textbox', { name: '* Last Name' });
    this.emailInput = page.getByRole('textbox', { name: '* E-Mail' });
    this.statusCheckbox = page.locator('#input-status');
  }

  async open(adminUrl: string): Promise<void> {
    await this.page.goto(adminUrl);
  }

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
    await this.dashboardHeading.waitFor({ state: 'visible' });

    const securityDialog = this.page.locator('#modal-security');
    await securityDialog.locator('.btn-close').click();
  }

  async openCustomers(): Promise<void> {
    await this.customersMenu.click();
    await this.customersLink.click();
    await this.page.getByRole('heading', { name: 'Customers', exact: true }).waitFor({
      state: 'visible',
    });
  }

  async filterByEmail(email: string): Promise<Locator> {
    await this.emailFilterInput.fill(email);
    await this.filterButton.click();

    return this.page.getByRole('row').filter({ hasText: email });
  }

  async openCustomerDetails(customerRow: Locator): Promise<void> {
    await customerRow.getByRole('link', { name: 'Edit' }).click();
    await this.firstNameInput.waitFor({ state: 'visible' });
  }

  async getCustomerDetails(): Promise<AdminCustomerDetails> {
    return {
      firstName: await this.firstNameInput.inputValue(),
      lastName: await this.lastNameInput.inputValue(),
      email: await this.emailInput.inputValue(),
      enabled: await this.statusCheckbox.isChecked(),
    };
  }
}
