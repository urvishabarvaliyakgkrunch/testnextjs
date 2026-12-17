import { getSql } from "./db";

// Never throws: logging must not break the action being logged
export async function logActivity(email, action, details = "") {
  try {
    const sql = await getSql();
    await sql`INSERT INTO activity_log (admin_email, action, details)
      VALUES (${String(email).slice(0, 200)}, ${action}, ${String(details).slice(0, 500)})`;
  } catch (e) {
    console.error("Activity log error:", e.message);
  }
}

export async function listActivity({ page = 1, pageSize = 30 }) {
  const sql = await getSql();
  const [{ total }] = await sql`SELECT count(*)::int AS total FROM activity_log`;
  const rows = await sql`SELECT id, admin_email, action, details, created_at FROM activity_log
    ORDER BY id DESC LIMIT ${pageSize} OFFSET ${(page - 1) * pageSize}`;
  return { rows, total };
}
