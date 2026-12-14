import { expect, test } from '../../fixtures/pageFixtures';
import { Helper } from '../../utils/helper';

test('Product search flow @master @sanity @regression @web', async ({
  homePage,
  searchResultsPage,
}) => {
  const { productName } = Helper.getProductDetails();

  await test.step('1) Search for the configured product', async () => {
    await homePage.searchForProduct(productName);
  });

  await test.step('2) Verify the search results and product name', async () => {
    expect(await searchResultsPage.isSearchResultsPageExists()).toBeTruthy();
    expect(await searchResultsPage.isProductVisible(productName)).toBeTruthy();
    expect(await searchResultsPage.getDisplayedProductName(productName)).toBe(productName);
  });

  console.log('✅ Product search completed successfully!');
});
