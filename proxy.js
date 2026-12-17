import { NextResponse } from "next/server";
import { COOKIE_NAME, verifyToken } from "@/lib/session";

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/login" || pathname === "/admin/setup") return NextResponse.next();
  const payload = await verifyToken(request.cookies.get(COOKIE_NAME)?.value);
  if (!payload) return NextResponse.redirect(new URL("/admin/login", request.url));
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };
