import { randomUUID } from "node:crypto";
import type { RowDataPacket } from "mysql2";
import { NextRequest, NextResponse } from "next/server";
import { getReviewPool, ensureReviewSchema } from "@/lib/reviews/db";
import { allowRateLimitedAction } from "@/lib/reviews/rate-limit";
import { readBoundedJsonBody, RequestBodyError } from "@/lib/reviews/request-json";
import { parseReviewSubmission } from "@/lib/reviews/validation";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const noStore = { "Cache-Control": "no-store" };

function dateToIso(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? new Date(0).toISOString() : date.toISOString();
}

export async function GET(request: NextRequest) {
  if (!allowRateLimitedAction("public-review-read", 3_600, 60_000)) {
    return NextResponse.json({ error: "Tente novamente em instantes." }, { status: 429, headers: { ...noStore, "Retry-After": "60" } });
  }

  try {
    await ensureReviewSchema();
    const pool = getReviewPool();
    const [rows] = await pool.execute<RowDataPacket[]>(
      "SELECT id, name, rating, comment, created_at FROM mangaef_reviews WHERE status = 'approved' ORDER BY created_at DESC LIMIT 50",
    );
    const [summaryRows] = await pool.execute<RowDataPacket[]>(
      "SELECT COUNT(*) AS review_count, AVG(rating) AS average_rating FROM mangaef_reviews WHERE status = 'approved'",
    );
    const summary = summaryRows[0];
    return NextResponse.json({
      items: rows.map((row) => ({
        id: String(row.id),
        name: String(row.name),
        rating: Number(row.rating),
        comment: String(row.comment),
        createdAt: dateToIso(row.created_at as Date | string),
      })),
      count: Number(summary?.review_count ?? 0),
      average: summary?.average_rating == null ? null : Number(Number(summary.average_rating).toFixed(1)),
    }, { headers: noStore });
  } catch {
    return NextResponse.json({ error: "As avaliações estão temporariamente indisponíveis." }, { status: 503, headers: noStore });
  }
}

export async function POST(request: NextRequest) {
  if (!allowRateLimitedAction("public-review-submit", 60, 60 * 60_000)) {
    return NextResponse.json({ error: "Muitas tentativas. Tente novamente mais tarde." }, { status: 429, headers: { ...noStore, "Retry-After": "3600" } });
  }

  let body: unknown;
  try {
    body = await readBoundedJsonBody(request, 8_192);
  } catch (error) {
    const status = error instanceof RequestBodyError ? error.status : 400;
    const message = status === 413
      ? "A avaliação excede o tamanho permitido."
      : status === 415
        ? "Envie a avaliação em formato JSON."
        : "Não foi possível ler a avaliação.";
    return NextResponse.json({ error: message }, { status, headers: noStore });
  }

  const parsed = parseReviewSubmission(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.message }, { status: 400, headers: noStore });
  if (parsed.value.honeypot) return NextResponse.json({ ok: true }, { status: 201, headers: noStore });

  try {
    await ensureReviewSchema();
    await getReviewPool().execute(
      "INSERT INTO mangaef_reviews (id, name, rating, comment, status) VALUES (?, ?, ?, ?, 'pending')",
      [randomUUID(), parsed.value.name, parsed.value.rating, parsed.value.comment],
    );
    return NextResponse.json({ ok: true }, { status: 201, headers: noStore });
  } catch {
    return NextResponse.json({ error: "Não foi possível registrar sua avaliação agora. Tente novamente." }, { status: 503, headers: noStore });
  }
}
