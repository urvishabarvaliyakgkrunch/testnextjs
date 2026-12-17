import { cache } from "react";
import { getSql } from "./db";

export const SETTING_FIELDS = [
  { key: "site_name", label: "Site name", default: "My Website" },
  { key: "contact_email", label: "Contact email", default: "" },
  { key: "footer_text", label: "Footer text", default: "" },
  { key: "logo_url", label: "Logo", default: "" },
  // Email (SMTP). smtp_pass is stored encrypted and is never sent to the browser.
  { key: "smtp_host", label: "SMTP host", default: "" },
  { key: "smtp_port", label: "SMTP port", default: "587" },
  { key: "smtp_user", label: "SMTP username", default: "" },
  { key: "smtp_pass", label: "SMTP password", default: "" },
  { key: "mail_to", label: "Send messages to", default: "" },
  // Payments (Stripe). Both are stored encrypted and never sent to the browser.
  { key: "stripe_publishable_key", label: "Stripe publishable key", default: "" },
  { key: "stripe_secret_key", label: "Stripe secret key", default: "" },
  { key: "stripe_webhook_secret", label: "Stripe webhook secret", default: "" },
];

const KEYS = new Set(SETTING_FIELDS.map((f) => f.key));

// Cached per request: the header, footer and page all ask for settings in the same render
export const getSettings = cache(async function getSettings() {
  const sql = await getSql();
  const rows = await sql`SELECT key, value FROM settings`;
  const out = {};
  for (const f of SETTING_FIELDS) out[f.key] = f.default;
  for (const r of rows) if (r.key in out) out[r.key] = r.value;
  return out;
});

// Saves only the keys you pass (other settings are left untouched)
export async function saveSettings(values) {
  const sql = await getSql();
  for (const [key, value] of Object.entries(values)) {
    if (!KEYS.has(key)) continue;
    await sql`INSERT INTO settings (key, value) VALUES (${key}, ${String(value ?? "")})
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
  }
}
