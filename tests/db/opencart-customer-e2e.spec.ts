import dotenv from 'dotenv';
import { RowDataPacket } from 'mysql2';
import { expect, test } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { executeQuery } from '../../utils/dbClient';

dotenv.config();

type CustomerRow = RowDataPacket & {
  firstname: string;
  lastname: string;
  email: string;
  status: number;
  date_added: Date | null;
};

const ADMIN_APP_URL =
  process.env.ADMIN_APP_URL || 'http://localhost/opencart/admin/index.php';
const ADMIN_USERNAME = process.env.ADMIN_USERNAME;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

if (!ADMIN_USERNAME || !ADMIN_PASSWORD) {
  throw new Error('ADMIN_USERNAME and ADMIN_PASSWORD must be configured in .env');
}

test('E2E - Validate registered customer in Admin and MySQL @master @regression @db @e2edb', async ({
  homePage,
  registerPage,
  accountSuccessPage,
  adminCustomersPage,
}) => {
  const password = RandomDataUtil.getPassword();
  const customer = {
    firstName: RandomDataUtil.getFirstName(),
    lastName: RandomDataUtil.getLastName(),
    email: RandomDataUtil.getEmail().toLowerCase(),
    telephone: RandomDataUtil.getPhoneNumber(),
    password,
    passwordConfirmation: password,
  };

  try {
    await test.step('Register the customer through the frontend', async () => {
      await homePage.clickRegister();
      expect(
        await registerPage.isRegistrationPageExists(),
        'The customer registration page should be displayed',
      ).toBeTruthy();

      await registerPage.completeRegistration(customer);
      await registerPage.submitRegistration();

      expect(
        await accountSuccessPage.isAccountCreated(),
        'The account-created confirmation should be displayed',
      ).toBeTruthy();
    });

    await test.step('Verify the customer in the Admin Portal', async () => {
      await adminCustomersPage.open(ADMIN_APP_URL);
      await adminCustomersPage.login(ADMIN_USERNAME, ADMIN_PASSWORD);
      await adminCustomersPage.openCustomers();

      const customerRow = await adminCustomersPage.filterByEmail(customer.email);
      await expect(
        customerRow,
        `Customer ${customer.email} should exist in the Admin Portal`,
      ).toHaveCount(1);

      await adminCustomersPage.openCustomerDetails(customerRow);
      const adminCustomer = await adminCustomersPage.getCustomerDetails();

      expect(adminCustomer.firstName, 'Admin first name should match registration').toBe(
        customer.firstName,
      );
      expect(adminCustomer.lastName, 'Admin last name should match registration').toBe(
        customer.lastName,
      );
      expect(adminCustomer.email, 'Admin email should match registration').toBe(customer.email);
      expect(adminCustomer.enabled, 'The registered customer should be enabled').toBeTruthy();
    });

    await test.step('Verify the customer in MySQL', async () => {
      const [rows] = await executeQuery<CustomerRow[]>(
        `SELECT firstname, lastname, email, status, date_added
         FROM oc_customer
         WHERE email = ?`,
        [customer.email],
      );

      expect(rows, `Exactly one database row should exist for ${customer.email}`).toHaveLength(1);

      const [databaseCustomer] = rows;
      expect(databaseCustomer.firstname, 'Database first name should match registration').toBe(
        customer.firstName,
      );
      expect(databaseCustomer.lastname, 'Database last name should match registration').toBe(
        customer.lastName,
      );
      expect(databaseCustomer.email, 'Database email should match registration').toBe(
        customer.email,
      );
      expect(databaseCustomer.status, 'Database customer status should be enabled').toBe(1);
      expect(databaseCustomer.date_added, 'Database date_added should be populated').not.toBeNull();
    });
  } finally {
    await executeQuery('DELETE FROM oc_customer WHERE email = ?', [customer.email]);
  }
});
