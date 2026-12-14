import { expect, test } from '../../fixtures/pageFixtures';
import { Helper } from '../../utils/helper';

test('Add product to cart @master @sanity @regression @web', async ({
  homePage,
  searchResultsPage,
  productPage,
  cartPage,
}) => {
  const { productName, productQuantity } = Helper.getProductDetails();

  await test.step('1) Search for and open the configured product', async () => {
    await homePage.searchForProduct(productName);
    await searchResultsPage.openProduct(productName);
    expect(await productPage.isProductDetailsDisplayed(productName)).toBeTruthy();
  });

  await test.step('2) Add the requested quantity to the cart', async () => {
    await productPage.setQuantity(productQuantity);
    await productPage.addToCart();
    expect(await productPage.isProductAddedMessageVisible(productName)).toBeTruthy();
  });

  await test.step('3) Verify the product and quantity in the cart', async () => {
    await productPage.openShoppingCart();
    expect(await cartPage.isCartPageExists()).toBeTruthy();
    expect(await cartPage.isProductInCart(productName)).toBeTruthy();
    expect(await cartPage.getProductQuantity(productName)).toBe(productQuantity);
  });

  console.log('✅ Product was added to the cart successfully!');
});
