import { neon } from "@neondatabase/serverless";

let ready = false;

async function getSql() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set (check .env.local)");
  }
  const sql = neon(process.env.DATABASE_URL);
  if (!ready) {
    // The table is created automatically on first use
    await sql`CREATE TABLE IF NOT EXISTS submissions (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
    await sql`ALTER TABLE submissions ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'new'`;
    ready = true;
  }
  return sql;
}

export async function readSubmissions() {
  const sql = await getSql();
  const rows = await sql`SELECT id, name, email, message, status, created_at FROM submissions ORDER BY id DESC`;
  return rows.map((r) => ({ ...r, createdAt: r.created_at }));
}

export async function saveSubmission({ name, email, message }) {
  const sql = await getSql();
  await sql`INSERT INTO submissions (name, email, message) VALUES (${name}, ${email}, ${message})`;
}

export async function searchSubmissions(q = "") {
  const sql = await getSql();
  const like = `%${q}%`;
  const rows = await sql`SELECT id, name, email, message, status, created_at FROM submissions
    WHERE ${q} = '' OR name ILIKE ${like} OR email ILIKE ${like} OR message ILIKE ${like}
    ORDER BY id DESC LIMIT 200`;
  return rows.map((r) => ({ ...r, createdAt: r.created_at }));
}

export async function getStats() {
  const sql = await getSql();
  const [r] = await sql`SELECT
    count(*)::int AS total,
    count(*) FILTER (WHERE created_at >= date_trunc('day', now()))::int AS today,
    count(*) FILTER (WHERE status = 'new')::int AS new_count
    FROM submissions`;
  return r;
}

export async function deleteSubmission(id) {
  const sql = await getSql();
  await sql`DELETE FROM submissions WHERE id = ${id}`;
}

export async function setSubmissionStatus(id, status) {
  const sql = await getSql();
  await sql`UPDATE submissions SET status = ${status} WHERE id = ${id}`;
}
