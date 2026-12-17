import { getSql } from "./db";

// Uploaded images are stored in the database, so uploads work on Vercel without any extra service.
export async function saveMedia(contentType, buffer) {
  const sql = await getSql();
  const [r] = await sql`INSERT INTO media (content_type, data) VALUES (${contentType}, ${buffer}) RETURNING id`;
  return r.id;
}

export async function getMedia(id) {
  const sql = await getSql();
  const [r] = await sql`SELECT content_type, data FROM media WHERE id = ${id}`;
  return r || null;
}

export async function deleteMedia(id) {
  const sql = await getSql();
  await sql`DELETE FROM media WHERE id = ${id}`;
}
