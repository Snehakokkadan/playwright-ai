import { expect, test } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

type Cart = {
  id: number;
  userId: number;
  date: string;
  products: Array<{
    productId: number;
    quantity: number;
  }>;
  __v?: number;
};

const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
const CART_ID = Number(process.env.CART_ID ?? 1);
const USER_ID = Number(process.env.USER_ID ?? 1);
const LIMIT = Number(process.env.LIMIT ?? 3);
const START_DATE = process.env.START_DATE ?? '2020-01-01';
const END_DATE = process.env.END_DATE ?? '2020-12-31';

function expectCartFields(cart: Cart): void {
  expect(cart.id, 'Cart ID should be a positive number').toBeGreaterThan(0);
  expect(cart.userId, 'Cart user ID should be a positive number').toBeGreaterThan(0);
  expect(cart.date, 'Cart date should not be empty').not.toBe('');
  expect(Array.isArray(cart.products), 'Cart products should be an array').toBeTruthy();
  expect(cart.products.length, 'Cart should contain at least one product').toBeGreaterThan(0);
}

test('GET - All carts @master @sanity @api', async ({ request }) => {
  const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CARTS}`);

  expect(response.status(), 'All-carts request should return HTTP 200').toBe(200);

  const carts = (await response.json()) as Cart[];
  expect(Array.isArray(carts), 'Carts response should be an array').toBeTruthy();
  expect(carts.length, 'Carts response should not be empty').toBeGreaterThan(0);
  carts.forEach(expectCartFields);
});

test('GET - Cart by ID @master @sanity @api', async ({ request }) => {
  const route = Routes.GET_CART_BY_ID.replace('{id}', String(CART_ID));
  const response = await request.get(`${BASE_URL}${route}`);

  expect(response.status(), 'Cart-by-ID request should return HTTP 200').toBe(200);

  const cart = (await response.json()) as Cart;
  expect(cart.id, 'Returned cart ID should match the requested ID').toBe(CART_ID);
  expectCartFields(cart);
});

test('GET - Carts by date range @master @regression @api', async ({ request }) => {
  const route = Routes.GET_CARTS_BY_DATE_RANGE.replace('{startdate}', START_DATE).replace(
    '{enddate}',
    END_DATE,
  );
  const response = await request.get(`${BASE_URL}${route}`);

  expect(response.status(), 'Date-range carts request should return HTTP 200').toBe(200);

  const carts = (await response.json()) as Cart[];
  const startTime = new Date(START_DATE).getTime();
  const endTime = new Date(END_DATE).getTime();
  expect(Array.isArray(carts), 'Date-range carts response should be an array').toBeTruthy();
  carts.forEach((cart) => {
    const cartTime = new Date(cart.date).getTime();
    expect(cartTime, 'Cart date should be on or after the requested start date').toBeGreaterThanOrEqual(
      startTime,
    );
    expect(cartTime, 'Cart date should be on or before the requested end date').toBeLessThanOrEqual(
      endTime,
    );
  });
});

test('GET - Carts by user ID @master @regression @api', async ({ request }) => {
  const route = Routes.GET_USER_CART.replace('{userId}', String(USER_ID));
  const response = await request.get(`${BASE_URL}${route}`);

  expect(response.status(), 'User carts request should return HTTP 200').toBe(200);

  const carts = (await response.json()) as Cart[];
  expect(Array.isArray(carts), 'User carts response should be an array').toBeTruthy();
  expect(carts.length, 'User carts response should not be empty').toBeGreaterThan(0);
  carts.forEach((cart) => {
    expect(cart.userId, 'Every cart should belong to the requested user').toBe(USER_ID);
  });
});

test('GET - Carts with limit @master @regression @api', async ({ request }) => {
  const route = Routes.GET_CARTS_WITH_LIMIT.replace('{limit}', String(LIMIT));
  const response = await request.get(`${BASE_URL}${route}`);

  expect(response.status(), 'Limited-carts request should return HTTP 200').toBe(200);

  const carts = (await response.json()) as Cart[];
  expect(Array.isArray(carts), 'Limited-carts response should be an array').toBeTruthy();
  expect(carts.length, 'Returned cart count should match the requested limit').toBe(LIMIT);
});

for (const order of ['asc', 'desc'] as const) {
  test(`GET - Carts sorted ${order === 'asc' ? 'ascending' : 'descending'} @master @regression @api`, async ({
    request,
  }) => {
    const route = Routes.GET_CARTS_SORTED.replace('{order}', order);
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status(), `${order} cart sort should return HTTP 200`).toBe(200);

    const carts = (await response.json()) as Cart[];
    const cartIds = carts.map((cart) => cart.id);
    const expectedIds = [...cartIds].sort((first, second) =>
      order === 'asc' ? first - second : second - first,
    );
    expect(cartIds, `Cart IDs should be in ${order} order`).toEqual(expectedIds);
  });
}

test('POST - Create cart @master @regression @api', async ({ request }) => {
  const payload = RandomDataUtil.generateCartPayload(USER_ID);
  const response = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, { data: payload });

  expect(response.status(), 'Cart creation should return HTTP 201').toBe(201);

  const createdCart = (await response.json()) as Cart;
  expect(createdCart.id, 'Created cart should have an ID').toBeGreaterThan(0);
  expect(createdCart.userId).toBe(payload.userId);
  expect(createdCart.date).toBe(payload.date);
  expect(createdCart.products).toEqual(payload.products);
});

test('PUT - Update cart @master @regression @api', async ({ request }) => {
  const payload = RandomDataUtil.generateUpdatedCartPayload(USER_ID);
  payload.products[0].quantity += 1;
  const route = Routes.UPDATE_CART.replace('{id}', String(CART_ID));
  const response = await request.put(`${BASE_URL}${route}`, { data: payload });

  expect(response.status(), 'Cart update should return HTTP 200').toBe(200);

  const updatedCart = (await response.json()) as Cart;
  expect(updatedCart.id, 'Updated cart ID should match the requested ID').toBe(CART_ID);
  expect(updatedCart.userId).toBe(payload.userId);
  expect(updatedCart.date).toBe(payload.date);
  expect(updatedCart.products).toEqual(payload.products);
});

test('DELETE - Cart @master @regression @api', async ({ request }) => {
  const route = Routes.DELETE_CART.replace('{id}', String(CART_ID));
  const response = await request.delete(`${BASE_URL}${route}`);

  expect(response.status(), 'Cart deletion should return HTTP 200').toBe(200);

  const responseText = await response.text();
  if (responseText) {
    const deletedCart = JSON.parse(responseText) as { id?: number } | null;
    if (deletedCart) {
      expect(deletedCart.id, 'Deleted cart ID should match the requested ID').toBe(CART_ID);
    }
  }
});
