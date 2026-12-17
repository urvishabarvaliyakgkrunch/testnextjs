import { cache } from "react";
import { getSql } from "./db";

const listProductsCached = cache(async (activeOnly) => {
  const sql = await getSql();
  return activeOnly
    ? sql`SELECT id, name, description, price::float AS price, stock, image_url, active, created_at FROM products WHERE active ORDER BY id DESC`
    : sql`SELECT id, name, description, price::float AS price, stock, image_url, active, created_at FROM products ORDER BY id DESC`;
});

export const listProducts = ({ activeOnly = false } = {}) => listProductsCached(Boolean(activeOnly));

export async function getProduct(id) {
  const sql = await getSql();
  const [r] = await sql`SELECT id, name, description, price::float AS price, stock, image_url, active, created_at FROM products WHERE id = ${id}`;
  return r || null;
}

export async function createProduct({ name, description, price, stock, imageUrl, active }) {
  const sql = await getSql();
  const [r] = await sql`INSERT INTO products (name, description, price, stock, image_url, active)
    VALUES (${name}, ${description}, ${price}, ${stock}, ${imageUrl}, ${active}) RETURNING id`;
  return r.id;
}

export async function updateProduct(id, { name, description, price, stock, imageUrl, active }) {
  const sql = await getSql();
  await sql`UPDATE products SET name = ${name}, description = ${description}, price = ${price},
    stock = ${stock}, image_url = ${imageUrl}, active = ${active} WHERE id = ${id}`;
}

export async function deleteProduct(id) {
  const sql = await getSql();
  await sql`DELETE FROM products WHERE id = ${id}`;
}

export async function getProductsByIds(ids) {
  if (!ids.length) return [];
  const sql = await getSql();
  return sql`SELECT id, name, description, price::float AS price, stock, image_url, active, created_at
    FROM products WHERE id = ANY(${ids})`;
}
