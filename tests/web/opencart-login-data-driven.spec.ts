import path from 'path';
import { expect, test } from '../../fixtures/pageFixtures';
import { DataProvider } from '../../utils/DataReader';

type LoginTestData = {
  testName: string;
  email: string;
  password: string;
  expected: string;
};

const dataFilePath = path.resolve(__dirname, '../../testdata/opencart_logindata.xlsx');
const sheetRows = DataProvider.readExcel(dataFilePath) as Array<Array<string | number>>;
const headers = sheetRows[0].map((header) => String(header).toLowerCase());

const loginData: LoginTestData[] = sheetRows.slice(1).map((row) => ({
  testName: String(row[headers.indexOf('testname')] ?? ''),
  email: String(row[headers.indexOf('email')] ?? ''),
  password: String(row[headers.indexOf('password')] ?? ''),
  expected: String(row[headers.indexOf('expected')] ?? '').trim().toLowerCase(),
}));

for (const data of loginData) {
  test(`Data-driven login - ${data.testName} @master @regression @web @datadriven`, async ({
    homePage,
    loginPage,
    myAccountPage,
  }) => {
    let warningMessage = '';

    await test.step('1) Navigate to the customer login page', async () => {
      await homePage.clickLogin();
      expect(await loginPage.isLoginPageExists()).toBeTruthy();
    });

    await test.step('2) Submit credentials from the external data row', async () => {
      if (data.expected === 'success') {
        await loginPage.login(data.email, data.password);
      } else {
        warningMessage = await loginPage.loginExpectingFailure(data.email, data.password);
      }
    });

    await test.step(`3) Verify the expected ${data.expected} result`, async () => {
      if (data.expected === 'success') {
        expect(await myAccountPage.isMyAccountPageExists()).toBeTruthy();
        expect(await myAccountPage.isAccountDashboardVisible()).toBeTruthy();
      } else {
        expect(warningMessage).toContain('Warning:');
        expect(await loginPage.isLoginPageExists()).toBeTruthy();
      }
    });

    console.log(`✅ Data-driven login row "${data.testName}" completed successfully!`);
  });
}
