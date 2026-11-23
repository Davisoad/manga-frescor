import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import type { RowDataPacket } from "mysql2";
import { getReviewPool } from "@/lib/reviews/db";

export const ADMIN_SESSION_COOKIE = "mangaef_moderation_session";
export const ADMIN_SESSION_TTL_SECONDS = 8 * 60 * 60;
export const ADMIN_ACTION_HEADER = "x-mangaef-admin-action";

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function signatureFor(token: string, password: string): string {
  return createHmac("sha256", password).update(token).digest("base64url");
}

export function isAdminPasswordConfigured(): boolean {
  return (process.env.ADMIN_PASSWORD?.length ?? 0) >= 16;
}

export function verifyAdminPassword(submitted: string): boolean {
  const expectedPassword = process.env.ADMIN_PASSWORD ?? "";
  if (expectedPassword.length < 16 || submitted.length > 512) return false;
  const expectedDigest = createHash("sha256").update(expectedPassword).digest();
  const submittedDigest = createHash("sha256").update(submitted).digest();
  return timingSafeEqual(expectedDigest, submittedDigest);
}

export function createAdminSessionToken(): { cookieValue: string; tokenHash: string } {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || password.length < 16) throw new Error("ADMIN_PASSWORD is not configured");
  const token = randomBytes(32).toString("base64url");
  const signature = signatureFor(token, password);
  return { cookieValue: `${token}.${signature}`, tokenHash: sha256(token) };
}

export function getVerifiedSessionHash(request: NextRequest): string | null {
  const cookieValue = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const password = process.env.ADMIN_PASSWORD;
  if (!cookieValue || !password || password.length < 16) return null;

  const separator = cookieValue.lastIndexOf(".");
  if (separator <= 0) return null;
  const token = cookieValue.slice(0, separator);
  const suppliedSignature = cookieValue.slice(separator + 1);
  if (!/^[A-Za-z0-9_-]{40,50}$/.test(token) || !/^[A-Za-z0-9_-]{40,50}$/.test(suppliedSignature)) return null;

  const expectedSignature = signatureFor(token, password);
  const expected = Buffer.from(expectedSignature);
  const supplied = Buffer.from(suppliedSignature);
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) return null;
  return sha256(token);
}

export async function getAdminSessionRemainingSeconds(request: NextRequest): Promise<number | null> {
  const tokenHash = getVerifiedSessionHash(request);
  if (!tokenHash) return null;
  const [rows] = await getReviewPool().execute<RowDataPacket[]>(
    "SELECT GREATEST(TIMESTAMPDIFF(SECOND, UTC_TIMESTAMP(), expires_at), 0) AS seconds_remaining FROM mangaef_admin_sessions WHERE token_hash = ? AND expires_at > UTC_TIMESTAMP() LIMIT 1",
    [tokenHash],
  );
  if (rows.length === 0) return null;
  const secondsRemaining = Number(rows[0].seconds_remaining);
  return Number.isSafeInteger(secondsRemaining) && secondsRemaining > 0 ? secondsRemaining : null;
}

export async function isAdminAuthenticated(request: NextRequest): Promise<boolean> {
  return (await getAdminSessionRemainingSeconds(request)) !== null;
}

export async function revokeAdminSession(request: NextRequest): Promise<void> {
  const tokenHash = getVerifiedSessionHash(request);
  if (!tokenHash) return;
  await getReviewPool().execute("DELETE FROM mangaef_admin_sessions WHERE token_hash = ?", [tokenHash]);
}

export function hasAdminActionHeader(request: NextRequest): boolean {
  return request.headers.get(ADMIN_ACTION_HEADER) === "1";
}

export function adminCookieOptions(request: NextRequest) {
  const secure = request.nextUrl.protocol === "https:";
  return {
    httpOnly: true,
    secure,
    sameSite: "lax" as const,
    path: "/",
    maxAge: ADMIN_SESSION_TTL_SECONDS,
  };
}
