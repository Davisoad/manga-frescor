import type { RowDataPacket } from "mysql2";
import { NextRequest, NextResponse } from "next/server";
import { ensureReviewSchema, getReviewPool } from "@/lib/reviews/db";
import { hasAdminActionHeader, isAdminAuthenticated } from "@/lib/reviews/security";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const noStore = { "Cache-Control": "no-store" };

export async function GET(request: NextRequest) {
  if (!hasAdminActionHeader(request)) {
    return NextResponse.json({ error: "Ação não permitida." }, { status: 403, headers: noStore });
  }
  try {
    await ensureReviewSchema();
    if (!(await isAdminAuthenticated(request))) {
      return NextResponse.json({ error: "Entre para acessar as avaliações." }, { status: 401, headers: noStore });
    }
    const [rows] = await getReviewPool().execute<RowDataPacket[]>(
      "SELECT id, name, rating, comment, status, created_at FROM mangaef_reviews ORDER BY (status = 'pending') DESC, created_at DESC LIMIT 200",
    );
    return NextResponse.json({
      items: rows.map((row) => ({
        id: String(row.id),
        name: String(row.name),
        rating: Number(row.rating),
        comment: String(row.comment),
        status: String(row.status),
        createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : new Date(row.created_at).toISOString(),
      })),
    }, { headers: noStore });
  } catch {
    return NextResponse.json({ error: "Não foi possível carregar as avaliações." }, { status: 503, headers: noStore });
  }
}
