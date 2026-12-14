import { expect, test } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

type User = {
  id: number;
  email: string;
  username: string;
  password: string;
  name: {
    firstname: string;
    lastname: string;
  };
  address: {
    city: string;
    street: string;
    number: number;
    zipcode: string;
    geolocation: {
      lat: string;
      long: string;
    };
  };
  phone: string;
};

const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
const USER_ID = Number(process.env.USER_ID ?? 1);
const LIMIT = Number(process.env.LIMIT ?? 3);

function expectUserFields(user: User): void {
  expect(user.id, 'User ID should be a positive number').toBeGreaterThan(0);
  expect(user.email, 'User email should not be empty').not.toBe('');
  expect(user.username, 'Username should not be empty').not.toBe('');
  expect(user.name.firstname, 'User first name should not be empty').not.toBe('');
  expect(user.name.lastname, 'User last name should not be empty').not.toBe('');
}

test('GET - All users @master @sanity @api', async ({ request }) => {
  const response = await request.get(`${BASE_URL}${Routes.GET_ALL_USERS}`);

  expect(response.status(), 'All-users request should return HTTP 200').toBe(200);

  const users = (await response.json()) as User[];
  expect(Array.isArray(users), 'Users response should be an array').toBeTruthy();
  expect(users.length, 'Users response should not be empty').toBeGreaterThan(0);
  users.forEach(expectUserFields);
});

test('GET - User by ID @master @sanity @api', async ({ request }) => {
  const route = Routes.GET_USER_BY_ID.replace('{id}', String(USER_ID));
  const response = await request.get(`${BASE_URL}${route}`);

  expect(response.status(), 'User-by-ID request should return HTTP 200').toBe(200);

  const user = (await response.json()) as User;
  expect(user.id, 'Returned user ID should match the requested ID').toBe(USER_ID);
  expectUserFields(user);
});

test('GET - Users with limit @master @regression @api', async ({ request }) => {
  const route = Routes.GET_USERS_WITH_LIMIT.replace('{limit}', String(LIMIT));
  const response = await request.get(`${BASE_URL}${route}`);

  expect(response.status(), 'Limited-users request should return HTTP 200').toBe(200);

  const users = (await response.json()) as User[];
  expect(Array.isArray(users), 'Limited-users response should be an array').toBeTruthy();
  expect(users.length, 'Returned user count should match the requested limit').toBe(LIMIT);
});

for (const order of ['asc', 'desc'] as const) {
  test(`GET - Users sorted ${order === 'asc' ? 'ascending' : 'descending'} @master @regression @api`, async ({
    request,
  }) => {
    const route = Routes.GET_USERS_SORTED.replace('{order}', order);
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status(), `${order} user sort should return HTTP 200`).toBe(200);

    const users = (await response.json()) as User[];
    const userIds = users.map((user) => user.id);
    const expectedIds = [...userIds].sort((first, second) =>
      order === 'asc' ? first - second : second - first,
    );
    expect(userIds, `User IDs should be in ${order} order`).toEqual(expectedIds);
  });
}

test('POST - Create user @master @regression @api', async ({ request }) => {
  const payload = RandomDataUtil.generateUserPayload();
  const response = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, { data: payload });

  expect(response.status(), 'User creation should return HTTP 201').toBe(201);

  const createdUser = (await response.json()) as { id: number };
  expect(createdUser.id, 'Created user should have an ID').toBeGreaterThan(0);
});

test('PUT - Update user @master @regression @api', async ({ request }) => {
  const payload = RandomDataUtil.generateUserUpdatePayload();
  const route = Routes.UPDATE_USER.replace('{id}', String(USER_ID));
  const response = await request.put(`${BASE_URL}${route}`, { data: payload });

  expect(response.status(), 'User update should return HTTP 200').toBe(200);

  const updatedUser = (await response.json()) as User;
  expect(updatedUser.email).toBe(payload.email);
  expect(updatedUser.username).toBe(payload.username);
  expect(updatedUser.password).toBe(payload.password);
  expect(updatedUser.name).toEqual(payload.name);
  expect(updatedUser.address).toEqual(payload.address);
  expect(updatedUser.phone).toBe(payload.phone);
});

test('DELETE - User @master @regression @api', async ({ request }) => {
  const route = Routes.DELETE_USER.replace('{id}', String(USER_ID));
  const response = await request.delete(`${BASE_URL}${route}`);

  expect(response.status(), 'User deletion should return HTTP 200').toBe(200);

  const responseText = await response.text();
  if (responseText) {
    const deletedUser = JSON.parse(responseText) as { id?: number } | null;
    if (deletedUser) {
      expect(deletedUser.id, 'Deleted user ID should match the requested ID').toBe(USER_ID);
    }
  }
});
