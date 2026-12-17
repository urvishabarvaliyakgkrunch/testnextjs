import { neon } from "@neondatabase/serverless";

// Bump this when the tables below change; the schema is re-applied once per version.
const SCHEMA_VERSION = "5";

const g = globalThis; // survives hot reloads in development and is shared by every request

async function ensureSchema(sql) {
  // Fast path (one query): the schema is already up to date
  try {
    const [row] = await sql`SELECT value FROM settings WHERE key = '_schema'`;
    if (row?.value === SCHEMA_VERSION) return;
  } catch {
    // settings table does not exist yet: fresh database
  }

  // Everything below is sent to Neon in ONE round trip
  await sql.transaction([
    sql`CREATE TABLE IF NOT EXISTS submissions (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`,
    sql`ALTER TABLE submissions ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'new'`,
    sql`CREATE TABLE IF NOT EXISTS admins (
      id SERIAL PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`,
    sql`CREATE TABLE IF NOT EXISTS login_failures (
      id SERIAL PRIMARY KEY,
      email TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`,
    sql`CREATE TABLE IF NOT EXISTS posts (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      excerpt TEXT NOT NULL DEFAULT '',
      content TEXT NOT NULL DEFAULT '',
      image_url TEXT,
      status TEXT NOT NULL DEFAULT 'draft',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`,
    sql`CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      price NUMERIC(10,2) NOT NULL DEFAULT 0,
      stock INTEGER NOT NULL DEFAULT 0,
      image_url TEXT,
      active BOOLEAN NOT NULL DEFAULT true,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`,
    sql`CREATE TABLE IF NOT EXISTS activity_log (
      id SERIAL PRIMARY KEY,
      admin_email TEXT NOT NULL,
      action TEXT NOT NULL,
      details TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`,
    sql`CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL DEFAULT ''
    )`,
    sql`CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      customer_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      address1 TEXT NOT NULL DEFAULT '',
      address2 TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL DEFAULT '',
      state TEXT NOT NULL DEFAULT '',
      pincode TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      total NUMERIC(12,2) NOT NULL,
      currency TEXT NOT NULL DEFAULT 'inr',
      status TEXT NOT NULL DEFAULT 'pending',
      fulfillment TEXT NOT NULL DEFAULT 'unfulfilled',
      stripe_session_id TEXT,
      stripe_payment_intent TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      paid_at TIMESTAMPTZ
    )`,
    sql`CREATE TABLE IF NOT EXISTS order_items (
      id SERIAL PRIMARY KEY,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER,
      name TEXT NOT NULL,
      price NUMERIC(10,2) NOT NULL,
      qty INTEGER NOT NULL,
      image_url TEXT
    )`,
    sql`CREATE TABLE IF NOT EXISTS media (
      id SERIAL PRIMARY KEY,
      content_type TEXT NOT NULL,
      data BYTEA NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`,
    // indexes for the queries the admin and shop run most
    sql`CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items (order_id)`,
    sql`CREATE INDEX IF NOT EXISTS idx_orders_status_id ON orders (status, id DESC)`,
    sql`CREATE INDEX IF NOT EXISTS idx_submissions_created ON submissions (created_at DESC)`,
    sql`CREATE INDEX IF NOT EXISTS idx_posts_status_created ON posts (status, created_at DESC)`,
    sql`CREATE INDEX IF NOT EXISTS idx_products_active ON products (active, id DESC)`,
    sql`CREATE INDEX IF NOT EXISTS idx_login_failures_email ON login_failures (email, created_at)`,
    sql`CREATE INDEX IF NOT EXISTS idx_activity_created ON activity_log (id DESC)`,
    sql`INSERT INTO settings (key, value) VALUES ('_schema', ${SCHEMA_VERSION})
        ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
  ]);
}

export async function getSql() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set (check .env.local)");
  }
  g.__neon ??= neon(process.env.DATABASE_URL);
  const sql = g.__neon;
  // One shared promise per schema version: concurrent requests wait for the same setup, and a new
  // version (after a code change) is applied even if the dev server kept the old promise in memory.
  if (g.__schemaVersion !== SCHEMA_VERSION) {
    g.__schemaVersion = SCHEMA_VERSION;
    g.__schema = ensureSchema(sql).catch((e) => {
      g.__schemaVersion = undefined;
      g.__schema = undefined;
      throw e;
    });
  }
  await g.__schema;
  return sql;
}
