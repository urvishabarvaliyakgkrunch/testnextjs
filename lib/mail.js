import "server-only";
import nodemailer from "nodemailer";
import { getSettings } from "./settings";
import { decryptSecret } from "./secret";

// Email settings come from Admin > Settings > Email (the password is stored encrypted).
export async function getMailConfig() {
  let s = {};
  try {
    s = await getSettings();
  } catch {}
  const pass = decryptSecret(s.smtp_pass);
  const port = Number(s.smtp_port || 587);
  const to = s.mail_to || s.smtp_user;
  if (!s.smtp_host || !s.smtp_user || !pass || !to) return null;
  return { host: s.smtp_host, port, user: s.smtp_user, pass, to, siteName: s.site_name || "Website", source: "admin" };
}

function transport(c) {
  return nodemailer.createTransport({
    host: c.host,
    port: c.port,
    secure: c.port === 465,
    auth: { user: c.user, pass: c.pass },
  });
}

export async function sendMail({ name, email, message }) {
  const c = await getMailConfig();
  if (!c) {
    console.warn("Email is not configured - skipping mail (Admin > Settings > Email)");
    return false;
  }
  await transport(c).sendMail({
    from: `"${c.siteName}" <${c.user}>`,
    to: c.to,
    replyTo: email,
    subject: `New contact message from ${name}`,
    text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
  });
  return true;
}

// Used by the "Send test email" button. Throws with a readable message on failure.
export async function sendTestMail() {
  const c = await getMailConfig();
  if (!c) throw new Error("Email is not configured yet. Save your SMTP details first.");
  await transport(c).sendMail({
    from: `"${c.siteName}" <${c.user}>`,
    to: c.to,
    subject: `Test email from ${c.siteName}`,
    text: `This is a test email from your admin panel.\n\nIf you can read this, contact-form messages will reach ${c.to}.`,
  });
  return c.to;
}
