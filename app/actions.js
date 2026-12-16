"use server";

import { saveSubmission } from "@/lib/storage";
import { sendMail } from "@/lib/mail";

export async function submitContact(prevState, formData) {
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const message = String(formData.get("message") || "").trim();

  if (!name || !/^\S+@\S+\.\S+$/.test(email) || !message) {
    return { ok: false, error: "Please fill in all fields correctly." };
  }

  await saveSubmission({ name, email, message });

  let mailed = false;
  try {
    mailed = await sendMail({ name, email, message });
  } catch (e) {
    console.error("Mail error:", e.message);
  }

  return {
    ok: true,
    message: mailed
      ? "Thank you! Your message was saved and the email was sent."
      : "Your message was saved (email is not configured yet).",
  };
}
