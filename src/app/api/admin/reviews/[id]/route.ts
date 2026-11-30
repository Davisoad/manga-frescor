import { NextRequest, NextResponse } from "next/server";
import { ensureReviewSchema, getReviewPool } from "@/lib/reviews/db";
import { readBoundedJsonBody, RequestBodyError } from "@/lib/reviews/request-json";
import { hasAdminActionHeader, isAdminAuthenticated } from "@/lib/reviews/security";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const noStore = { "Cache-Control": "no-store" };

interface ReviewRouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: ReviewRouteContext) {
  if (!hasAdminActionHeader(request)) {
    return NextResponse.json({ error: "Ação não permitida." }, { status: 403, headers: noStore });
  }
  const { id } = await context.params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    return NextResponse.json({ error: "Avaliação não encontrada." }, { status: 404, headers: noStore });
  }
  let body: unknown;
  try {
    body = await readBoundedJsonBody(request, 1_024);
  } catch (error) {
    const status = error instanceof RequestBodyError ? error.status : 400;
    return NextResponse.json({ error: "Ação inválida." }, { status, headers: noStore });
  }
  const action = typeof body === "object" && body !== null && "action" in body && typeof body.action === "string"
    ? body.action
    : "";
  if (action !== "approve" && action !== "reject") {
    return NextResponse.json({ error: "Escolha aprovar ou rejeitar." }, { status: 400, headers: noStore });
  }

  try {
    await ensureReviewSchema();
    if (!(await isAdminAuthenticated(request))) {
      return NextResponse.json({ error: "Entre para moderar avaliações." }, { status: 401, headers: noStore });
    }
    const nextStatus = action === "approve" ? "approved" : "rejected";
    const [result] = await getReviewPool().execute(
      "UPDATE mangaef_reviews SET status = ?, moderated_at = UTC_TIMESTAMP() WHERE id = ? AND status = 'pending'",
      [nextStatus, id],
    );
    if ("affectedRows" in result && result.affectedRows === 0) {
      const [rows] = await getReviewPool().execute<Array<{ id: string } & import("mysql2").RowDataPacket>>(
        "SELECT id FROM mangaef_reviews WHERE id = ? LIMIT 1",
        [id],
      );
      return NextResponse.json(
        { error: rows.length ? "Esta avaliação já foi moderada." : "Avaliação não encontrada." },
        { status: rows.length ? 409 : 404, headers: noStore },
      );
    }
    return NextResponse.json({ ok: true, status: nextStatus }, { headers: noStore });
  } catch {
    return NextResponse.json({ error: "Não foi possível atualizar esta avaliação." }, { status: 503, headers: noStore });
  }
}
