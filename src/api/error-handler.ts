export class VworldApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode: number,
    public raw?: unknown,
  ) {
    super(message);
    this.name = "VworldApiError";
  }
}

const STATUS_MAP: Record<string, number> = {
  PARAM_REQUIRED: 400,
  INVALID_TYPE: 400,
  INVALID_RANGE: 400,
  INVALID_KEY: 401,
  INCORRECT_KEY: 401,
  UNAVAILABLE_KEY: 503,
  OVER_REQUEST_LIMIT: 429,
  SYSTEM_ERROR: 500,
  UNKNOWN_ERROR: 500,
};

export function parseVworldError(body: unknown): VworldApiError | null {
  if (!body || typeof body !== "object") return null;
  const resp = (body as { response?: { status?: string; error?: { code?: string; text?: string } } }).response;
  if (!resp) return null;

  if (resp.status === "OK") return null;
  if (resp.status === "NOT_FOUND") {
    return new VworldApiError("NOT_FOUND", "조회된 데이터가 없습니다", 404, body);
  }
  if (resp.status === "ERROR") {
    const code = resp.error?.code || "UNKNOWN";
    const text = resp.error?.text || "Unknown v-world API error";
    const statusCode = STATUS_MAP[code] ?? 500;
    return new VworldApiError(code, text, statusCode, body);
  }
  return null;
}
