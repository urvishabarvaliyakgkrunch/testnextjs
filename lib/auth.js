import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE_NAME, SESSION_SECONDS, createToken, verifyToken } from "./session";
import { hashPassword, verifyPassword } from "./password";
import {
  findAdminByEmail, findAdminById,
  countRecentFailures, recordFailure, clearFailures,
} from "./admins";

let dummyHash;

// Same admin is looked up once per request, even though the layout and the page both check it
const adminById = cache((id) => findAdminById(id));

export async function authenticate(email, password) {
  if ((await countRecentFailures(email)) >= 5) {
    return { error: "Too many failed attempts. Try again in 15 minutes." };
  }
  const admin = await findAdminByEmail(email);
  // Always run a hash check so timing does not reveal whether the email exists
  dummyHash ??= hashPassword("dummy-password");
  const ok = verifyPassword(password, admin ? admin.password_hash : dummyHash) && !!admin;
  if (!ok) {
    await recordFailure(email);
    return { error: "Incorrect email or password." };
  }
  await clearFailures(email);
  return { admin };
}

export async function startSession(admin) {
  const jar = await cookies();
  jar.set(COOKIE_NAME, await createToken(admin), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function endSession() {
  const jar = await cookies();
  jar.delete(COOKIE_NAME);
}

// Call in every admin page and Server Action (a second layer of protection besides the proxy).
// Returns the current admin: { id, email, role }
export async function requireAdmin() {
  const jar = await cookies();
  const payload = await verifyToken(jar.get(COOKIE_NAME)?.value);
  if (!payload) redirect("/admin/login");
  // Old-format tokens (from before admins moved to the DB) have no numeric subject
  const id = Number(payload.sub);
  if (!Number.isInteger(id)) redirect("/admin/login");
  const admin = await adminById(id);
  if (!admin) redirect("/admin/login");
  return { id: admin.id, email: admin.email, role: admin.role };
}

export async function requireOwner() {
  const admin = await requireAdmin();
  if (admin.role !== "owner") redirect("/admin");
  return admin;
}
