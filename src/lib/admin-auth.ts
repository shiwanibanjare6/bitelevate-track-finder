import { createHmac, createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "bitele_admin";
export const ADMIN_SESSION_SECONDS = 8 * 60 * 60;

function sessionSecret() { return process.env.ADMIN_SESSION_SECRET ?? ""; }
function signature(payload: string, secret: string) { return createHmac("sha256", secret).update(payload).digest("base64url"); }

export function passwordMatches(candidate: string) {
  const configured = process.env.ADMIN_PASSWORD ?? "";
  const candidateHash = createHash("sha256").update(candidate).digest();
  const configuredHash = createHash("sha256").update(configured).digest();
  return timingSafeEqual(candidateHash, configuredHash) && Boolean(configured);
}

export function createAdminSession() {
  const secret = sessionSecret();
  if (!secret) throw new Error("ADMIN_SESSION_SECRET is not configured");
  const payload = Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + ADMIN_SESSION_SECONDS })).toString("base64url");
  return `${payload}.${signature(payload, secret)}`;
}

export function verifyAdminSession(token: string | undefined) {
  if (!token) return false;
  const secret = sessionSecret();
  if (!secret) return false;
  const [payload, provided, extra] = token.split(".");
  if (!payload || !provided || extra) return false;
  const expectedBytes = Buffer.from(signature(payload, secret));
  const providedBytes = Buffer.from(provided);
  if (expectedBytes.length !== providedBytes.length || !timingSafeEqual(expectedBytes, providedBytes)) return false;
  try {
    const parsed: unknown = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return typeof parsed === "object" && parsed !== null && "exp" in parsed && typeof parsed.exp === "number" && parsed.exp > Math.floor(Date.now() / 1000);
  } catch { return false; }
}

export async function hasAdminSession() {
  const cookieStore = await cookies();
  return verifyAdminSession(cookieStore.get(ADMIN_COOKIE)?.value);
}

export function secureCookie() { return process.env.NODE_ENV === "production"; }
