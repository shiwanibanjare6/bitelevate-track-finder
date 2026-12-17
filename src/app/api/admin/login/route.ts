import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ADMIN_COOKIE, ADMIN_SESSION_SECONDS, createAdminSession, passwordMatches, secureCookie } from "@/lib/admin-auth";

const loginSchema = z.object({ password: z.string().min(1).max(256) }).strict();

export async function POST(request: NextRequest) {
  let raw: unknown;
  try {
    if (request.headers.get("content-type")?.includes("application/json")) raw = await request.json();
    else raw = Object.fromEntries((await request.formData()).entries());
  } catch { return NextResponse.redirect(new URL("/admin/login?error=credentials", request.url), 303); }
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success || !passwordMatches(parsed.data.password)) return NextResponse.redirect(new URL("/admin/login?error=credentials", request.url), 303);
  if (!process.env.ADMIN_SESSION_SECRET) return NextResponse.redirect(new URL("/admin/login?error=config", request.url), 303);

  const response = NextResponse.redirect(new URL("/admin", request.url), 303);
  response.cookies.set(ADMIN_COOKIE, createAdminSession(), {
    httpOnly: true, secure: secureCookie(), sameSite: "lax", path: "/", maxAge: ADMIN_SESSION_SECONDS,
  });
  return response;
}
