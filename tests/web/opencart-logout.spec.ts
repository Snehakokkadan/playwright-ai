import { expect, test } from '../../fixtures/pageFixtures';

const validEmail = process.env.APP_EMAIL;
const validPassword = process.env.APP_PASSWORD;

if (!validEmail || !validPassword) {
  throw new Error('APP_EMAIL and APP_PASSWORD must be configured in .env');
}

test('Logout flow @master @sanity @regression @web', async ({
  homePage,
  loginPage,
  myAccountPage,
  logoutPage,
}) => {
  await test.step('1) Log in with configured valid credentials', async () => {
    await homePage.clickLogin();
    await loginPage.login(validEmail, validPassword);
    expect(await myAccountPage.isMyAccountPageExists()).toBeTruthy();
  });

  await test.step('2) Log out and verify the confirmation page', async () => {
    await myAccountPage.clickLogout();
    expect(await logoutPage.isLogoutPageExists()).toBeTruthy();
  });

  await test.step('3) Continue to the homepage and verify guest navigation', async () => {
    await logoutPage.clickContinue();
    expect(await homePage.isHomePageExists()).toBeTruthy();
    expect(await homePage.isGuestNavigationVisible()).toBeTruthy();
  });

  console.log('✅ Customer logout completed successfully!');
});
