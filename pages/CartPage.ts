import { Locator, Page } from '@playwright/test';

export class CartPage {
  private readonly page: Page;

  // Locators
  private readonly pageHeading: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.pageHeading = page.getByRole('heading', { name: /^Shopping Cart/ });
  }

  /**
   * Gets the table row for a product.
   * @param productName - Product name in the cart
   * @returns Locator - matching product row
   */
  private getProductRow(productName: string): Locator {
    return this.page.getByRole('row').filter({
      has: this.page.getByRole('link', { name: productName, exact: true }),
    });
  }

  private async getProductColumnText(productName: string, columnName: string): Promise<string> {
    const productRow = this.getProductRow(productName);
    const table = productRow.locator('xpath=ancestor::table');
    const headers = await table.getByRole('row').first().getByRole('cell').allTextContents();
    const columnIndex = headers.findIndex((header) => header.trim() === columnName);

    if (columnIndex === -1) {
      throw new Error(`Cart column "${columnName}" was not found`);
    }

    return ((await productRow.getByRole('cell').nth(columnIndex).textContent()) ?? '').trim();
  }

  /**
   * Checks whether the shopping cart page is displayed.
   * @returns Promise<boolean> - true when the shopping cart heading is visible
   */
  async isCartPageExists(): Promise<boolean> {
    return this.pageHeading.isVisible();
  }

  /**
   * Checks whether a product is present in the cart.
   * @param productName - Expected product name
   * @returns Promise<boolean> - true when the matching row is visible
   */
  async isProductInCart(productName: string): Promise<boolean> {
    return this.getProductRow(productName).isVisible();
  }

  /**
   * Gets the cart quantity for a product.
   * @param productName - Product name in the cart
   * @returns Promise<string> - quantity value
   */
  async getProductQuantity(productName: string): Promise<string> {
    return this.getProductRow(productName).getByRole('textbox').inputValue();
  }

  /**
   * Gets the unit price for a product.
   * @param productName - Product name in the cart
   * @returns Promise<string> - unit price
   */
  async getUnitPrice(productName: string): Promise<string> {
    return this.getProductColumnText(productName, 'Unit Price');
  }

  /**
   * Gets the total price for a product row.
   * @param productName - Product name in the cart
   * @returns Promise<string> - product-row total
   */
  async getProductTotal(productName: string): Promise<string> {
    return this.getProductColumnText(productName, 'Total');
  }

  /**
   * Gets the final shopping cart total.
   * @returns Promise<string> - final cart total
   */
  async getCartTotal(): Promise<string> {
    const totalRow = this.page
      .getByRole('row')
      .filter({ has: this.page.getByText(/^Total:?$/) })
      .last();
    return ((await totalRow.getByRole('cell').last().textContent()) ?? '').trim();
  }
}
