import { Locator, Page } from '@playwright/test';

export class ProductPage {
  private readonly page: Page;

  // Locators
  private readonly productPrice: Locator;
  private readonly quantityInput: Locator;
  private readonly addToCartButton: Locator;
  private readonly successMessage: Locator;
  private readonly shoppingCartLink: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.productPrice = page.getByRole('heading', { level: 2 }).first();
    this.quantityInput = page.locator('#input-quantity');
    this.addToCartButton = page.getByRole('button', { name: 'Add to Cart', exact: true });
    this.successMessage = page.locator('.alert-success');
    this.shoppingCartLink = page.getByRole('link', { name: 'shopping cart', exact: true });
  }

  /**
   * Checks whether the expected product details are displayed.
   * @param productName - Expected product name
   * @returns Promise<boolean> - true when the product heading is visible
   */
  async isProductDetailsDisplayed(productName: string): Promise<boolean> {
    await this.page
      .getByRole('heading', { level: 1, name: productName, exact: true })
      .waitFor({ state: 'visible' });
    return true;
  }

  /**
   * Gets the displayed product price.
   * @returns Promise<string> - displayed product price
   */
  async getProductPrice(): Promise<string> {
    return ((await this.productPrice.textContent()) ?? '').trim();
  }

  /**
   * Sets the requested product quantity.
   * @param quantity - Quantity to add to the cart
   */
  async setQuantity(quantity: string): Promise<void> {
    await this.quantityInput.fill(quantity);
  }

  /**
   * Adds the product to the shopping cart.
   */
  async addToCart(): Promise<void> {
    await Promise.all([
      this.successMessage.waitFor({ state: 'visible' }),
      this.addToCartButton.click(),
    ]);
  }

  /**
   * Checks whether the product-added confirmation is displayed.
   * @param productName - Expected product name
   * @returns Promise<boolean> - true when the success message contains the product name
   */
  async isProductAddedMessageVisible(productName: string): Promise<boolean> {
    const message = (await this.successMessage.textContent()) ?? '';
    return (await this.successMessage.isVisible()) && message.includes(productName);
  }

  /**
   * Opens the shopping cart from the success message.
   */
  async openShoppingCart(): Promise<void> {
    await this.shoppingCartLink.click();
  }
}
