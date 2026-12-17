import { cache } from "react";
import { getSql } from "./db";

export function slugify(s) {
  return String(s).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "post";
}


const listPostsCached = cache(async (publishedOnly) => {
  const sql = await getSql();
  return publishedOnly
    ? sql`SELECT id, title, slug, excerpt, content, image_url, status, created_at, updated_at FROM posts WHERE status = 'published' ORDER BY created_at DESC`
    : sql`SELECT id, title, slug, excerpt, content, image_url, status, created_at, updated_at FROM posts ORDER BY id DESC`;
});

export const listPosts = ({ publishedOnly = false } = {}) => listPostsCached(Boolean(publishedOnly));

export async function getPostById(id) {
  const sql = await getSql();
  const [r] = await sql`SELECT id, title, slug, excerpt, content, image_url, status, created_at, updated_at FROM posts WHERE id = ${id}`;
  return r || null;
}

export async function getPublishedPostBySlug(slug) {
  const sql = await getSql();
  const [r] = await sql`SELECT id, title, slug, excerpt, content, image_url, status, created_at, updated_at
    FROM posts WHERE slug = ${slug} AND status = 'published'`;
  return r || null;
}

async function uniqueSlug(sql, base, ignoreId = 0) {
  let slug = base;
  for (let i = 2; ; i++) {
    const [hit] = await sql`SELECT id FROM posts WHERE slug = ${slug} AND id <> ${ignoreId}`;
    if (!hit) return slug;
    slug = `${base}-${i}`;
  }
}

export async function createPost({ title, excerpt, content, imageUrl, status }) {
  const sql = await getSql();
  const slug = await uniqueSlug(sql, slugify(title));
  const [r] = await sql`INSERT INTO posts (title, slug, excerpt, content, image_url, status)
    VALUES (${title}, ${slug}, ${excerpt}, ${content}, ${imageUrl}, ${status}) RETURNING id`;
  return r.id;
}

export async function updatePost(id, { title, excerpt, content, imageUrl, status }) {
  const sql = await getSql();
  const slug = await uniqueSlug(sql, slugify(title), id);
  await sql`UPDATE posts SET title = ${title}, slug = ${slug}, excerpt = ${excerpt}, content = ${content},
    image_url = ${imageUrl}, status = ${status}, updated_at = now() WHERE id = ${id}`;
}

export async function deletePost(id) {
  const sql = await getSql();
  await sql`DELETE FROM posts WHERE id = ${id}`;
}
