import { Locator, Page } from '@playwright/test';

export class SearchResultsPage {
  private readonly page: Page;

  // Locators
  private readonly resultsHeading: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.resultsHeading = page.getByRole('heading', {
      name: 'Products meeting the search criteria',
      exact: true,
    });
  }

  private getProductLink(productName: string): Locator {
    return this.page
      .getByRole('heading', { level: 4 })
      .getByRole('link', { name: productName, exact: true });
  }

  /**
   * Checks whether the search results page is displayed.
   * @returns Promise<boolean> - true when the results heading is visible
   */
  async isSearchResultsPageExists(): Promise<boolean> {
    await this.resultsHeading.waitFor({ state: 'visible' });
    return true;
  }

  /**
   * Checks whether an exact product appears in the search results.
   * @param productName - Expected product name
   * @returns Promise<boolean> - true when the product link is visible
   */
  async isProductVisible(productName: string): Promise<boolean> {
    await this.getProductLink(productName).waitFor({ state: 'visible' });
    return true;
  }

  /**
   * Gets the displayed product name.
   * @param productName - Expected product name
   * @returns Promise<string> - displayed product name
   */
  async getDisplayedProductName(productName: string): Promise<string> {
    return ((await this.getProductLink(productName).textContent()) ?? '').trim();
  }

  /**
   * Opens an exact product from the search results.
   * @param productName - Product name to open
   */
  async openProduct(productName: string): Promise<void> {
    await this.getProductLink(productName).click();
  }
}
