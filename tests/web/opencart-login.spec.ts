import { expect, test } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';

const validEmail = process.env.APP_EMAIL;
const validPassword = process.env.APP_PASSWORD;

if (!validEmail || !validPassword) {
  throw new Error('APP_EMAIL and APP_PASSWORD must be configured in .env');
}

test('Valid login flow @master @sanity @regression @web', async ({
  homePage,
  loginPage,
  myAccountPage,
}) => {
  await test.step('1) Navigate to the customer login page', async () => {
    await homePage.clickLogin();
    expect(await loginPage.isLoginPageExists()).toBeTruthy();
  });

  await test.step('2) Log in with configured valid credentials', async () => {
    await loginPage.login(validEmail, validPassword);
  });

  await test.step('3) Verify the authenticated My Account dashboard', async () => {
    expect(await myAccountPage.isMyAccountPageExists()).toBeTruthy();
    expect(await myAccountPage.isAccountDashboardVisible()).toBeTruthy();
  });

  console.log('✅ Valid customer login completed successfully!');
});

test('Invalid login flow @master @regression @web', async ({ homePage, loginPage }) => {
  const invalidEmail = `invalid-${RandomDataUtil.getEmail()}`;
  const invalidPassword = RandomDataUtil.getPassword();
  let warningMessage = '';

  await test.step('1) Navigate to the customer login page', async () => {
    await homePage.clickLogin();
    expect(await loginPage.isLoginPageExists()).toBeTruthy();
  });

  await test.step('2) Submit invalid customer credentials', async () => {
    warningMessage = await loginPage.loginExpectingFailure(invalidEmail, invalidPassword);
  });

  await test.step('3) Verify authentication is rejected', async () => {
    expect(warningMessage).toContain('Warning:');
    expect(await loginPage.isLoginPageExists()).toBeTruthy();
  });

  console.log('✅ Invalid customer login was rejected successfully!');
});
