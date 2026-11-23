export interface ReviewSubmission {
  name: string;
  rating: number;
  comment: string;
  honeypot: string;
}

export type ReviewSubmissionResult =
  | { ok: true; value: ReviewSubmission }
  | { ok: false; message: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function codePointLength(value: string): number {
  return Array.from(value).length;
}

export function parseReviewSubmission(value: unknown): ReviewSubmissionResult {
  if (!isRecord(value)) return { ok: false, message: "Confira os campos da avaliação." };
  if (typeof value.name !== "string" || typeof value.comment !== "string") {
    return { ok: false, message: "Informe seu nome e sua avaliação." };
  }

  const name = value.name
    .normalize("NFC")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const comment = value.comment
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim();

  if (!name || codePointLength(name) > 60) {
    return { ok: false, message: "Seu nome deve ter de 1 a 60 caracteres." };
  }
  if (!Number.isInteger(value.rating) || Number(value.rating) < 1 || Number(value.rating) > 5) {
    return { ok: false, message: "Escolha uma nota de 1 a 5 estrelas." };
  }
  if (!comment || codePointLength(comment) > 600) {
    return { ok: false, message: "A avaliação deve ter de 1 a 600 caracteres." };
  }
  if (typeof value.website !== "undefined" && typeof value.website !== "string") {
    return { ok: false, message: "Confira os campos da avaliação." };
  }

  return {
    ok: true,
    value: {
      name,
      rating: Number(value.rating),
      comment,
      honeypot: typeof value.website === "string" ? value.website.trim() : "",
    },
  };
}
