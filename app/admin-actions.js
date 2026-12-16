"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { checkCredentials, startSession, endSession, requireAdmin } from "@/lib/auth";
import { deleteSubmission, setSubmissionStatus } from "@/lib/storage";

export async function login(prevState, formData) {
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");
  if (!checkCredentials(email, password)) {
    await new Promise((r) => setTimeout(r, 800)); // slows down brute-force attempts
    return { error: "Incorrect email or password." };
  }
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

export async function removeSubmission(formData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (Number.isInteger(id)) await deleteSubmission(id);
  revalidatePath("/admin", "layout");
}

export async function changeStatus(formData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const status = formData.get("status") === "done" ? "done" : "new";
  if (Number.isInteger(id)) await setSubmissionStatus(id, status);
  revalidatePath("/admin", "layout");
}
