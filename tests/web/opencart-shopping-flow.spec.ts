import { expect, test } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { Helper } from '../../utils/helper';

test('End-to-end shopping flow @master @regression @web @end-to-end', async ({
  homePage,
  registerPage,
  accountSuccessPage,
  loginPage,
  myAccountPage,
  logoutPage,
  searchResultsPage,
  productPage,
  cartPage,
}) => {
  const { productName, productQuantity, totalPrice } = Helper.getProductDetails();
  const userData = {
    firstName: RandomDataUtil.getFirstName(),
    lastName: RandomDataUtil.getLastName(),
    email: RandomDataUtil.getEmail(),
    telephone: RandomDataUtil.getPhoneNumber(),
    password: RandomDataUtil.getPassword(),
    passwordConfirmation: '',
  };
  userData.passwordConfirmation = userData.password;

  await test.step('1) Register a new customer', async () => {
    await homePage.clickRegister();
    await registerPage.completeRegistration(userData);
    await registerPage.submitRegistration();
    expect(await accountSuccessPage.isAccountCreated()).toBeTruthy();
  });

  await test.step('2) Log out the newly registered customer', async () => {
    await myAccountPage.clickLogout();
    expect(await logoutPage.isLogoutPageExists()).toBeTruthy();
    await logoutPage.clickContinue();
  });

  await test.step('3) Log in again with the new customer credentials', async () => {
    await homePage.clickLogin();
    await loginPage.login(userData.email, userData.password);
    expect(await myAccountPage.isMyAccountPageExists()).toBeTruthy();
  });

  await test.step('4) Search for and open the configured product', async () => {
    await homePage.searchForProduct(productName);
    await searchResultsPage.openProduct(productName);
    expect(await productPage.isProductDetailsDisplayed(productName)).toBeTruthy();
    expect(await productPage.getProductPrice()).toBe(totalPrice);
  });

  await test.step('5) Add the product to the shopping cart', async () => {
    await productPage.setQuantity(productQuantity);
    await productPage.addToCart();
    expect(await productPage.isProductAddedMessageVisible(productName)).toBeTruthy();
    await productPage.openShoppingCart();
  });

  await test.step('6) Verify the complete shopping cart details', async () => {
    expect(await cartPage.isProductInCart(productName)).toBeTruthy();
    expect(await cartPage.getProductQuantity(productName)).toBe(productQuantity);
    expect(await cartPage.getUnitPrice(productName)).toBe(totalPrice);
    expect(await cartPage.getProductTotal(productName)).toBe(totalPrice);
    expect(await cartPage.getCartTotal()).toBe(totalPrice);
  });

  console.log('✅ End-to-end customer shopping journey completed successfully!');
});
