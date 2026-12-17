"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { authenticate, startSession, endSession, requireAdmin, requireOwner } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";
import { deleteSubmission, setSubmissionStatus } from "@/lib/storage";
import { logActivity } from "@/lib/activity";
import { countAdmins, createAdmin, deleteAdmin, findAdminByEmail, findAdminById, updateAdminPassword } from "@/lib/admins";

const EMAIL_RE = /^\S+@\S+\.\S+$/;

export async function login(prevState, formData) {
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");
  if (!EMAIL_RE.test(email) || !password) return { error: "Enter your email and password." };
  const result = await authenticate(email, password);
  if (result.error) return { error: result.error };
  await startSession(result.admin);
  await logActivity(result.admin.email, "login", "");
  redirect("/admin");
}

// First-run setup: only works while there are no admins at all
export async function createFirstAdmin(prevState, formData) {
  if ((await countAdmins()) > 0) redirect("/admin/login");
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const confirm = String(formData.get("confirm") || "");
  if (!EMAIL_RE.test(email)) return { error: "Enter a valid email." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  if (password !== confirm) return { error: "Passwords do not match." };
  await createAdmin({ email, passwordHash: hashPassword(password), role: "owner" });
  const admin = await findAdminByEmail(email);
  await startSession(admin);
  await logActivity(email, "setup", "owner account created");
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

export async function removeSubmission(formData) {
  const me = await requireAdmin();
  const id = Number(formData.get("id"));
  if (Number.isInteger(id)) {
    await deleteSubmission(id);
    await logActivity(me.email, "submission.delete", `#${id}`);
  }
  revalidatePath("/admin", "layout");
  if (formData.get("back") === "1") redirect("/admin/submissions");
}

export async function changeStatus(formData) {
  const me = await requireAdmin();
  const id = Number(formData.get("id"));
  const status = formData.get("status") === "done" ? "done" : "new";
  if (Number.isInteger(id)) {
    await setSubmissionStatus(id, status);
    await logActivity(me.email, "submission.status", `#${id} -> ${status}`);
  }
  revalidatePath("/admin", "layout");
}

export async function addAdmin(prevState, formData) {
  const me = await requireOwner();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  if (!EMAIL_RE.test(email)) return { error: "Enter a valid email." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  if (await findAdminByEmail(email)) return { error: "An admin with this email already exists." };
  await createAdmin({ email, passwordHash: hashPassword(password) });
  await logActivity(me.email, "admin.add", email);
  revalidatePath("/admin/users");
  return { ok: `Admin ${email} added.` };
}

export async function removeAdmin(formData) {
  const me = await requireOwner();
  const id = Number(formData.get("id"));
  if (Number.isInteger(id) && id !== me.id) {
    await deleteAdmin(id); // owner accounts are never deleted
    await logActivity(me.email, "admin.remove", `#${id}`);
  }
  revalidatePath("/admin/users");
}

export async function changePassword(prevState, formData) {
  const me = await requireAdmin();
  const current = String(formData.get("current") || "");
  const next = String(formData.get("next") || "");
  const confirm = String(formData.get("confirm") || "");
  const row = await findAdminById(me.id);
  if (!row || !verifyPassword(current, row.password_hash)) return { error: "Current password is incorrect." };
  if (next.length < 8) return { error: "New password must be at least 8 characters." };
  if (next !== confirm) return { error: "New passwords do not match." };
  await updateAdminPassword(me.id, hashPassword(next));
  await logActivity(me.email, "password.change", "");
  return { ok: "Password updated." };
}
