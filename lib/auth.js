import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { timingSafeEqual, createHash } from "node:crypto";
import { COOKIE_NAME, SESSION_SECONDS, createToken, verifyToken } from "./session";

function safeEqual(a, b) {
  const ha = createHash("sha256").update(String(a)).digest();
  const hb = createHash("sha256").update(String(b)).digest();
  return timingSafeEqual(ha, hb);
}

export function checkCredentials(email, password) {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return false;
  // always run both checks so timing does not reveal which one failed
  const okEmail = safeEqual(email.toLowerCase(), ADMIN_EMAIL.toLowerCase());
  const okPass = safeEqual(password, ADMIN_PASSWORD);
  return okEmail && okPass;
}

export async function startSession() {
  const jar = await cookies();
  jar.set(COOKIE_NAME, await createToken(), {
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

// Call in every admin page and Server Action (a second layer of protection besides the proxy)
export async function requireAdmin() {
  const jar = await cookies();
  if (!(await verifyToken(jar.get(COOKIE_NAME)?.value))) redirect("/admin/login");
}
