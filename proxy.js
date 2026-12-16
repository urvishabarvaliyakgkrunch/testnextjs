import { NextResponse } from "next/server";
import { COOKIE_NAME, verifyToken } from "@/lib/session";

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const loggedIn = await verifyToken(request.cookies.get(COOKIE_NAME)?.value);

  if (pathname === "/admin/login") {
    if (loggedIn) return NextResponse.redirect(new URL("/admin", request.url));
    return NextResponse.next();
  }
  if (!loggedIn) return NextResponse.redirect(new URL("/admin/login", request.url));
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };
