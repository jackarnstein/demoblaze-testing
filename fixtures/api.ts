import { APIRequestContext } from '@playwright/test';
import { Product } from './types';

export async function fetchByCategory(requestClient: APIRequestContext, category: string): Promise<Product[]> {
  const response = await requestClient.post('https://api.demoblaze.com/bycat', {
    data: { cat: category },
    headers: { "Content-Type": "application/json" },
  });
  if (response.status() !== 200) throw new Error(`Failed to fetch category ${category}: ${response.status()}`);
  const body = await response.json();
  return body.Items || [];
}

export async function fetchAndDisplayAllProducts(requestClient: APIRequestContext, categories: string[]): Promise<Product[]> {
  const results = await Promise.all(categories.map(cat => fetchByCategory(requestClient, cat)));
  const allProducts = results.flat();
  return allProducts;
}