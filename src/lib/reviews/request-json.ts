export class RequestBodyError extends Error {
  constructor(readonly status: 400 | 413 | 415) {
    super("Invalid request body");
    this.name = "RequestBodyError";
  }
}

function isJsonContentType(value: string | null): boolean {
  const mediaType = value?.split(";", 1)[0]?.trim().toLowerCase();
  return mediaType === "application/json" || Boolean(mediaType?.endsWith("+json"));
}

export async function readBoundedJsonBody(request: Request, maxBytes: number): Promise<unknown> {
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 1) {
    throw new RangeError("maxBytes must be a positive safe integer");
  }
  if (!isJsonContentType(request.headers.get("content-type"))) {
    throw new RequestBodyError(415);
  }

  const contentLength = request.headers.get("content-length");
  if (contentLength !== null) {
    if (!/^\d+$/.test(contentLength)) throw new RequestBodyError(400);
    const declaredLength = Number(contentLength);
    if (!Number.isSafeInteger(declaredLength)) throw new RequestBodyError(400);
    if (declaredLength > maxBytes) throw new RequestBodyError(413);
  }

  const reader = request.body?.getReader();
  if (!reader) throw new RequestBodyError(400);

  const bytes = new Uint8Array(maxBytes);
  let byteLength = 0;

  try {
    while (true) {
      let chunk: ReadableStreamReadResult<Uint8Array>;
      try {
        chunk = await reader.read();
      } catch {
        throw new RequestBodyError(400);
      }
      if (chunk.done) break;
      if (!chunk.value) continue;

      if (chunk.value.byteLength > maxBytes - byteLength) {
        await reader.cancel().catch(() => undefined);
        throw new RequestBodyError(413);
      }
      bytes.set(chunk.value, byteLength);
      byteLength += chunk.value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }

  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(0, byteLength));
  } catch {
    throw new RequestBodyError(400);
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new RequestBodyError(400);
  }
}
