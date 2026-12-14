import { expect, test } from '@playwright/test';
import Ajv from 'ajv';
import dotenv from 'dotenv';
import path from 'path';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';

dotenv.config();

const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
const PRODUCT_ID = Number(process.env.PRODUCT_ID ?? 1);
const USER_ID = Number(process.env.USER_ID ?? 1);
const CART_ID = Number(process.env.CART_ID ?? 1);
const ajv = new Ajv({ allErrors: true });

function getSchemaValidationError(schemaFile: string, responseBody: unknown): string | null {
  const schemaPath = path.resolve(__dirname, '../../api/schemas', schemaFile);
  const schema = DataProvider.readJson(schemaPath);
  const validate = ajv.compile(schema);

  if (validate(responseBody)) {
    return null;
  }

  return ajv.errorsText(validate.errors, { separator: '\n' });
}

test('Schema - Validate product response @master @regression @api', async ({ request }) => {
  const route = Routes.GET_PRODUCT_BY_ID.replace('{id}', String(PRODUCT_ID));
  const response = await request.get(`${BASE_URL}${route}`);

  expect(response.status(), 'Product request should return HTTP 200').toBe(200);

  const responseBody: unknown = await response.json();
  const validationError = getSchemaValidationError('product_api_schema.json', responseBody);
  expect(validationError, validationError ?? 'Product response should match its schema').toBeNull();
});

test('Schema - Validate user response @master @regression @api', async ({ request }) => {
  const route = Routes.GET_USER_BY_ID.replace('{id}', String(USER_ID));
  const response = await request.get(`${BASE_URL}${route}`);

  expect(response.status(), 'User request should return HTTP 200').toBe(200);

  const responseBody: unknown = await response.json();
  const validationError = getSchemaValidationError('user_api_schema.json', responseBody);
  expect(validationError, validationError ?? 'User response should match its schema').toBeNull();
});

test('Schema - Validate cart response @master @regression @api', async ({ request }) => {
  const route = Routes.GET_CART_BY_ID.replace('{id}', String(CART_ID));
  const response = await request.get(`${BASE_URL}${route}`);

  expect(response.status(), 'Cart request should return HTTP 200').toBe(200);

  const responseBody: unknown = await response.json();
  const validationError = getSchemaValidationError('cart_api_schema.json', responseBody);
  expect(validationError, validationError ?? 'Cart response should match its schema').toBeNull();
});
