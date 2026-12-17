import { getSql } from "./db";

export async function countAdmins() {
  const sql = await getSql();
  const [r] = await sql`SELECT count(*)::int AS n FROM admins`;
  return r.n;
}

export async function findAdminByEmail(email) {
  const sql = await getSql();
  const [r] = await sql`SELECT id, email, password_hash, role FROM admins WHERE email = ${email.toLowerCase()}`;
  return r || null;
}

export async function findAdminById(id) {
  const sql = await getSql();
  const [r] = await sql`SELECT id, email, password_hash, role FROM admins WHERE id = ${id}`;
  return r || null;
}

export async function listAdmins() {
  const sql = await getSql();
  return sql`SELECT id, email, role, created_at FROM admins ORDER BY id`;
}

export async function createAdmin({ email, passwordHash, role = "admin" }) {
  const sql = await getSql();
  await sql`INSERT INTO admins (email, password_hash, role) VALUES (${email.toLowerCase()}, ${passwordHash}, ${role})`;
}

export async function deleteAdmin(id) {
  const sql = await getSql();
  await sql`DELETE FROM admins WHERE id = ${id} AND role <> 'owner'`;
}

export async function updateAdminPassword(id, passwordHash) {
  const sql = await getSql();
  await sql`UPDATE admins SET password_hash = ${passwordHash} WHERE id = ${id}`;
}

// ---- Login lockout: 5 failed attempts in 15 minutes ----
export async function countRecentFailures(email) {
  const sql = await getSql();
  const [r] = await sql`SELECT count(*)::int AS n FROM login_failures
    WHERE email = ${email.toLowerCase()} AND created_at > now() - interval '15 minutes'`;
  return r.n;
}

export async function recordFailure(email) {
  const sql = await getSql();
  await sql`DELETE FROM login_failures WHERE created_at < now() - interval '1 day'`;
  await sql`INSERT INTO login_failures (email) VALUES (${email.toLowerCase().slice(0, 200)})`;
}

export async function clearFailures(email) {
  const sql = await getSql();
  await sql`DELETE FROM login_failures WHERE email = ${email.toLowerCase()}`;
}
