import { getSql } from "./db";

const map = (r) => ({ ...r, createdAt: r.created_at });

export async function saveSubmission({ name, email, message }) {
  const sql = await getSql();
  await sql`INSERT INTO submissions (name, email, message) VALUES (${name}, ${email}, ${message})`;
}

export async function listSubmissions({ q = "", status = "all", page = 1, pageSize = 20 }) {
  const sql = await getSql();
  const like = `%${q}%`;
  const offset = (page - 1) * pageSize;
  const [{ total }] = await sql`SELECT count(*)::int AS total FROM submissions
    WHERE (${status} = 'all' OR status = ${status})
      AND (${q} = '' OR name ILIKE ${like} OR email ILIKE ${like} OR message ILIKE ${like})`;
  const rows = await sql`SELECT id, name, email, message, status, created_at FROM submissions
    WHERE (${status} = 'all' OR status = ${status})
      AND (${q} = '' OR name ILIKE ${like} OR email ILIKE ${like} OR message ILIKE ${like})
    ORDER BY id DESC LIMIT ${pageSize} OFFSET ${offset}`;
  return { rows: rows.map(map), total };
}

export async function getSubmission(id) {
  const sql = await getSql();
  const [r] = await sql`SELECT id, name, email, message, status, created_at FROM submissions WHERE id = ${id}`;
  return r ? map(r) : null;
}

export async function allSubmissions() {
  const sql = await getSql();
  const rows = await sql`SELECT id, name, email, message, status, created_at FROM submissions ORDER BY id DESC`;
  return rows.map(map);
}

export async function getStats() {
  const sql = await getSql();
  const [totals] = await sql`SELECT
    count(*)::int AS total,
    count(*) FILTER (WHERE created_at >= date_trunc('day', now() AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'Asia/Kolkata')::int AS today,
    count(*) FILTER (WHERE status = 'new')::int AS new_count,
    count(*) FILTER (WHERE status = 'done')::int AS done_count
    FROM submissions`;
  const days = await sql`SELECT to_char(g.day, 'Dy DD') AS label, count(s.id)::int AS n
    FROM generate_series(
      (now() AT TIME ZONE 'Asia/Kolkata')::date - 6,
      (now() AT TIME ZONE 'Asia/Kolkata')::date,
      interval '1 day') AS g(day)
    LEFT JOIN submissions s ON (s.created_at AT TIME ZONE 'Asia/Kolkata')::date = g.day::date
    GROUP BY g.day ORDER BY g.day`;
  const recent = await sql`SELECT id, name, email, message, status, created_at FROM submissions ORDER BY id DESC LIMIT 5`;
  return { ...totals, days, recent: recent.map(map) };
}

export async function deleteSubmission(id) {
  const sql = await getSql();
  await sql`DELETE FROM submissions WHERE id = ${id}`;
}

export async function setSubmissionStatus(id, status) {
  const sql = await getSql();
  await sql`UPDATE submissions SET status = ${status} WHERE id = ${id}`;
}
