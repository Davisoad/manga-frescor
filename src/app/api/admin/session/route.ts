import { NextRequest, NextResponse } from "next/server";
import { ensureReviewSchema, getReviewPool } from "@/lib/reviews/db";
import { allowRateLimitedAction } from "@/lib/reviews/rate-limit";
import { readBoundedJsonBody, RequestBodyError } from "@/lib/reviews/request-json";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_TTL_SECONDS,
  adminCookieOptions,
  createAdminSessionToken,
  getAdminSessionRemainingSeconds,
  hasAdminActionHeader,
  isAdminPasswordConfigured,
  revokeAdminSession,
  verifyAdminPassword,
} from "@/lib/reviews/security";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const noStore = { "Cache-Control": "no-store" };

export async function GET(request: NextRequest) {
  if (!hasAdminActionHeader(request)) {
    return NextResponse.json({ error: "Ação não permitida." }, { status: 403, headers: noStore });
  }
  try {
    await ensureReviewSchema();
    const expiresIn = await getAdminSessionRemainingSeconds(request);
    return NextResponse.json({ authenticated: expiresIn !== null, ...(expiresIn === null ? {} : { expiresIn }) }, { headers: noStore });
  } catch {
    return NextResponse.json({ error: "Painel temporariamente indisponível." }, { status: 503, headers: noStore });
  }
}

export async function POST(request: NextRequest) {
  if (!hasAdminActionHeader(request)) {
    return NextResponse.json({ error: "Ação não permitida." }, { status: 403, headers: noStore });
  }
  if (!allowRateLimitedAction("admin-login", 12, 15 * 60_000)) {
    return NextResponse.json({ error: "Muitas tentativas. Aguarde alguns minutos e tente novamente." }, { status: 429, headers: { ...noStore, "Retry-After": "900" } });
  }
  if (!isAdminPasswordConfigured()) {
    return NextResponse.json({ error: "A senha de administração ainda não está configurada." }, { status: 503, headers: noStore });
  }

  let body: unknown;
  try {
    body = await readBoundedJsonBody(request, 2_048);
  } catch (error) {
    const status = error instanceof RequestBodyError ? error.status : 400;
    return NextResponse.json({ error: "Não foi possível validar o acesso." }, { status, headers: noStore });
  }
  const password = typeof body === "object" && body !== null && "password" in body && typeof body.password === "string"
    ? body.password
    : "";
  if (!verifyAdminPassword(password)) {
    return NextResponse.json({ error: "Senha incorreta." }, { status: 401, headers: noStore });
  }

  try {
    await ensureReviewSchema();
    const pool = getReviewPool();
    await pool.execute("DELETE FROM mangaef_admin_sessions WHERE expires_at <= UTC_TIMESTAMP()");
    const session = createAdminSessionToken();
    await pool.execute(
      "INSERT INTO mangaef_admin_sessions (token_hash, expires_at) VALUES (?, UTC_TIMESTAMP() + INTERVAL 8 HOUR)",
      [session.tokenHash],
    );
    const response = NextResponse.json({ authenticated: true, expiresIn: ADMIN_SESSION_TTL_SECONDS }, { headers: noStore });
    response.cookies.set(ADMIN_SESSION_COOKIE, session.cookieValue, adminCookieOptions(request));
    return response;
  } catch {
    return NextResponse.json({ error: "Não foi possível iniciar a sessão agora." }, { status: 503, headers: noStore });
  }
}

export async function DELETE(request: NextRequest) {
  if (!hasAdminActionHeader(request)) {
    return NextResponse.json({ error: "Ação não permitida." }, { status: 403, headers: noStore });
  }
  try {
    await ensureReviewSchema();
    await revokeAdminSession(request);
    const response = NextResponse.json({ ok: true }, { headers: noStore });
    response.cookies.set(ADMIN_SESSION_COOKIE, "", {
      ...adminCookieOptions(request),
      maxAge: 0,
      expires: new Date(0),
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Não foi possível encerrar a sessão agora." }, { status: 503, headers: noStore });
  }
}
