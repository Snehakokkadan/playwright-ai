import { expect, test } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

type CreatedResource = {
  id: number;
};

type ProductResponse = CreatedResource & {
  title: string;
  price: number;
  description: string;
  image: string;
  category: string;
};

type UserResponse = CreatedResource & {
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

type CartResponse = CreatedResource & {
  userId: number;
  date: string;
  products: Array<{
    productId: number;
    quantity: number;
  }>;
};

const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
const USER_ID = Number(process.env.USER_ID ?? 1);

test('Workflow - Create, update and delete product @master @regression @api', async ({ request }) => {
  const createPayload = RandomDataUtil.generateProductPayload();
  const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, {
    data: createPayload,
  });

  expect(createResponse.status(), 'Product creation should return HTTP 201').toBe(201);
  const createdProduct = (await createResponse.json()) as ProductResponse;
  expect(createdProduct.id, 'Created product should have an ID').toBeGreaterThan(0);
  expect(createdProduct.title).toBe(createPayload.title);

  const updatePayload = RandomDataUtil.generateUpdatedProductPayload();
  const updateRoute = Routes.UPDATE_PRODUCT.replace('{id}', String(createdProduct.id));
  const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatePayload });

  expect(updateResponse.status(), 'Product update should return HTTP 200').toBe(200);
  const updatedProduct = (await updateResponse.json()) as ProductResponse;
  expect(updatedProduct.id).toBe(createdProduct.id);
  expect(updatedProduct.title).toBe(updatePayload.title);
  expect(updatedProduct.price).toBe(updatePayload.price);
  expect(updatedProduct.description).toBe(updatePayload.description);
  expect(updatedProduct.image).toBe(updatePayload.image);
  expect(updatedProduct.category).toBe(updatePayload.category);

  const deleteRoute = Routes.DELETE_PRODUCT.replace('{id}', String(createdProduct.id));
  const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
  expect(deleteResponse.status(), 'Product deletion should return HTTP 200').toBe(200);
});

test('Workflow - Create, update and delete user @master @regression @api', async ({ request }) => {
  const createPayload = RandomDataUtil.generateUserPayload();
  const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, {
    data: createPayload,
  });

  expect(createResponse.status(), 'User creation should return HTTP 201').toBe(201);
  const createdUser = (await createResponse.json()) as CreatedResource;
  expect(createdUser.id, 'Created user should have an ID').toBeGreaterThan(0);

  const updatePayload = RandomDataUtil.generateUserUpdatePayload();
  const updateRoute = Routes.UPDATE_USER.replace('{id}', String(createdUser.id));
  const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatePayload });

  expect(updateResponse.status(), 'User update should return HTTP 200').toBe(200);
  const updatedUser = (await updateResponse.json()) as UserResponse;
  expect(updatedUser.email).toBe(updatePayload.email);
  expect(updatedUser.username).toBe(updatePayload.username);
  expect(updatedUser.password).toBe(updatePayload.password);
  expect(updatedUser.name).toEqual(updatePayload.name);
  expect(updatedUser.address).toEqual(updatePayload.address);
  expect(updatedUser.phone).toBe(updatePayload.phone);

  const deleteRoute = Routes.DELETE_USER.replace('{id}', String(createdUser.id));
  const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
  expect(deleteResponse.status(), 'User deletion should return HTTP 200').toBe(200);
});

test('Workflow - Create, update and delete cart @master @regression @api', async ({ request }) => {
  const createPayload = RandomDataUtil.generateCartPayload(USER_ID);
  const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, {
    data: createPayload,
  });

  expect(createResponse.status(), 'Cart creation should return HTTP 201').toBe(201);
  const createdCart = (await createResponse.json()) as CartResponse;
  expect(createdCart.id, 'Created cart should have an ID').toBeGreaterThan(0);
  expect(createdCart.userId).toBe(createPayload.userId);
  expect(createdCart.products).toEqual(createPayload.products);

  const updatePayload = RandomDataUtil.generateUpdatedCartPayload(USER_ID);
  updatePayload.products = createdCart.products.map((product, index) => ({
    ...product,
    quantity: index === 0 ? product.quantity + 1 : product.quantity,
  }));
  const updateRoute = Routes.UPDATE_CART.replace('{id}', String(createdCart.id));
  const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatePayload });

  expect(updateResponse.status(), 'Cart update should return HTTP 200').toBe(200);
  const updatedCart = (await updateResponse.json()) as CartResponse;
  expect(updatedCart.id).toBe(createdCart.id);
  expect(updatedCart.userId).toBe(updatePayload.userId);
  expect(updatedCart.date).toBe(updatePayload.date);
  expect(updatedCart.products).toEqual(updatePayload.products);
  expect(updatedCart.products[0].quantity).toBe(createdCart.products[0].quantity + 1);

  const deleteRoute = Routes.DELETE_CART.replace('{id}', String(createdCart.id));
  const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
  expect(deleteResponse.status(), 'Cart deletion should return HTTP 200').toBe(200);
});
