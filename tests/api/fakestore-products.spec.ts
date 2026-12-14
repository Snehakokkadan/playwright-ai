import { expect, test } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

type Product = {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating?: {
    rate: number;
    count: number;
  };
};

const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
const PRODUCT_ID = Number(process.env.PRODUCT_ID ?? 1);
const LIMIT = Number(process.env.LIMIT ?? 3);

function expectProductFields(product: Product): void {
  expect(product.id, 'Product ID should be a positive number').toBeGreaterThan(0);
  expect(product.title, 'Product title should not be empty').not.toBe('');
  expect(product.price, 'Product price should be positive').toBeGreaterThan(0);
  expect(product.category, 'Product category should not be empty').not.toBe('');
  expect(product.image, 'Product image should not be empty').not.toBe('');
}

test('GET - All products @master @sanity @api', async ({ request }) => {
  const response = await request.get(`${BASE_URL}${Routes.GET_ALL_PRODUCTS}`);

  expect(response.status(), 'All-products request should return HTTP 200').toBe(200);

  const products = (await response.json()) as Product[];
  expect(Array.isArray(products), 'Products response should be an array').toBeTruthy();
  expect(products.length, 'Products response should not be empty').toBeGreaterThan(0);
  products.forEach(expectProductFields);
});

test('GET - Product by ID @master @sanity @api', async ({ request }) => {
  const route = Routes.GET_PRODUCT_BY_ID.replace('{id}', String(PRODUCT_ID));
  const response = await request.get(`${BASE_URL}${route}`);

  expect(response.status(), 'Product-by-ID request should return HTTP 200').toBe(200);

  const product = (await response.json()) as Product;
  expect(product.id, 'Returned product ID should match the requested ID').toBe(PRODUCT_ID);
  expectProductFields(product);
});

test('GET - Products with limit @master @regression @api', async ({ request }) => {
  const route = Routes.GET_PRODUCTS_WITH_LIMIT.replace('{limit}', String(LIMIT));
  const response = await request.get(`${BASE_URL}${route}`);

  expect(response.status(), 'Limited-products request should return HTTP 200').toBe(200);

  const products = (await response.json()) as Product[];
  expect(Array.isArray(products), 'Limited-products response should be an array').toBeTruthy();
  expect(products.length, 'Returned product count should match the requested limit').toBe(LIMIT);
});

test('GET - Products sorted ascending @master @regression @api', async ({ request }) => {
  const route = Routes.GET_PRODUCTS_SORTED.replace('{order}', 'asc');
  const response = await request.get(`${BASE_URL}${route}`);

  expect(response.status(), 'Ascending product sort should return HTTP 200').toBe(200);

  const products = (await response.json()) as Product[];
  const productIds = products.map((product) => product.id);
  expect(productIds, 'Product IDs should be in ascending order').toEqual(
    [...productIds].sort((first, second) => first - second),
  );
});

test('GET - Products sorted descending @master @regression @api', async ({ request }) => {
  const route = Routes.GET_PRODUCTS_SORTED.replace('{order}', 'desc');
  const response = await request.get(`${BASE_URL}${route}`);

  expect(response.status(), 'Descending product sort should return HTTP 200').toBe(200);

  const products = (await response.json()) as Product[];
  const productIds = products.map((product) => product.id);
  expect(productIds, 'Product IDs should be in descending order').toEqual(
    [...productIds].sort((first, second) => second - first),
  );
});

test('GET - All product categories @master @sanity @api', async ({ request }) => {
  const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CATEGORIES}`);

  expect(response.status(), 'Categories request should return HTTP 200').toBe(200);

  const categories = (await response.json()) as string[];
  expect(Array.isArray(categories), 'Categories response should be an array').toBeTruthy();
  expect(categories.length, 'Categories response should not be empty').toBeGreaterThan(0);
  categories.forEach((category) => expect(category, 'Category should not be empty').not.toBe(''));
});

test('GET - Products by category @master @regression @api', async ({ request }) => {
  const category = 'electronics';
  const route = Routes.GET_PRODUCTS_BY_CATEGORY.replace('{category}', category);
  const response = await request.get(`${BASE_URL}${route}`);

  expect(response.status(), 'Products-by-category request should return HTTP 200').toBe(200);

  const products = (await response.json()) as Product[];
  expect(Array.isArray(products), 'Category products response should be an array').toBeTruthy();
  expect(products.length, 'Category products response should not be empty').toBeGreaterThan(0);
  products.forEach((product) => {
    expect(product.category, 'Every product should belong to the requested category').toBe(category);
  });
});

test('POST - Create product @master @regression @api', async ({ request }) => {
  const payload = RandomDataUtil.generateProductPayload();
  const response = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, { data: payload });

  expect(response.status(), 'Product creation should return HTTP 201').toBe(201);

  const createdProduct = (await response.json()) as Product;
  expect(createdProduct.id, 'Created product should have an ID').toBeGreaterThan(0);
  expect(createdProduct.title).toBe(payload.title);
  expect(createdProduct.price).toBe(payload.price);
  expect(createdProduct.description).toBe(payload.description);
  expect(createdProduct.image).toBe(payload.image);
  expect(createdProduct.category).toBe(payload.category);
});

test('PUT - Update product @master @regression @api', async ({ request }) => {
  const payload = RandomDataUtil.generateUpdatedProductPayload();
  const route = Routes.UPDATE_PRODUCT.replace('{id}', String(PRODUCT_ID));
  const response = await request.put(`${BASE_URL}${route}`, { data: payload });

  expect(response.status(), 'Product update should return HTTP 200').toBe(200);

  const updatedProduct = (await response.json()) as Product;
  expect(updatedProduct.id, 'Updated product ID should match the requested ID').toBe(PRODUCT_ID);
  expect(updatedProduct.title).toBe(payload.title);
  expect(updatedProduct.price).toBe(payload.price);
  expect(updatedProduct.description).toBe(payload.description);
  expect(updatedProduct.image).toBe(payload.image);
  expect(updatedProduct.category).toBe(payload.category);
});

test('DELETE - Product @master @regression @api', async ({ request }) => {
  const route = Routes.DELETE_PRODUCT.replace('{id}', String(PRODUCT_ID));
  const response = await request.delete(`${BASE_URL}${route}`);

  expect(response.status(), 'Product deletion should return HTTP 200').toBe(200);

  const responseText = await response.text();
  if (responseText) {
    const deletedProduct = JSON.parse(responseText) as Product;
    expect(deletedProduct.id, 'Deleted product ID should match the requested ID').toBe(PRODUCT_ID);
  }
});
