import { expect, test } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';

test('User registration flow @master @sanity @regression @web', async ({
  homePage,
  registerPage,
  accountSuccessPage,
}) => {
  const userData = {
    firstName: RandomDataUtil.getFirstName(),
    lastName: RandomDataUtil.getLastName(),
    email: RandomDataUtil.getEmail(),
    telephone: RandomDataUtil.getPhoneNumber(),
    password: RandomDataUtil.getPassword(),
    passwordConfirmation: '',
  };
  userData.passwordConfirmation = userData.password;

  await test.step('1) Navigate to the customer registration page', async () => {
    await homePage.clickRegister();
    expect(await registerPage.isRegistrationPageExists()).toBeTruthy();
  });

  await test.step('2) Complete and submit the registration form', async () => {
    await registerPage.completeRegistration(userData);
    await registerPage.submitRegistration();
  });

  await test.step('3) Verify account creation and authenticated navigation', async () => {
    expect(await accountSuccessPage.isAccountCreated()).toBeTruthy();
    expect(await accountSuccessPage.isAccountNavigationAvailable()).toBeTruthy();
  });

  console.log('✅ User registration completed successfully!');
});
