import { expect, test } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
const USERNAME = process.env.USERNAME;
const PASSWORD = process.env.PASSWORD;

if (!USERNAME || !PASSWORD) {
  throw new Error('USERNAME and PASSWORD must be configured in .env');
}

test('POST - Successful login @master @sanity @api', async ({ request }) => {
  const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
    data: {
      username: USERNAME,
      password: PASSWORD,
    },
  });

  expect(response.status(), 'Successful login should return HTTP 201').toBe(201);

  const responseBody = (await response.json()) as { token?: unknown };

  expect(responseBody.token, 'Authentication response should contain a token').toBeDefined();
  expect(typeof responseBody.token, 'Authentication token should be a string').toBe('string');
  expect((responseBody.token as string).length, 'Authentication token should not be empty').toBeGreaterThan(0);
});

test('POST - Invalid login @master @regression @api', async ({ request }) => {
  const payload = RandomDataUtil.generateInvalidLoginPayload();
  const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, { data: payload });

  expect(response.status(), 'Invalid login should return HTTP 401').toBe(401);

  const errorMessage = await response.text();
  expect(errorMessage, 'Invalid login should return the expected error').toBe(
    'username or password is incorrect',
  );
});
