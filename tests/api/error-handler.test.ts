import { describe, expect, it } from "vitest";
import { parseVworldError, VworldApiError } from "../../src/api/error-handler.js";

describe("parseVworldError", () => {
  it("returns null for OK status", () => {
    const body = { response: { status: "OK", result: {} } };
    expect(parseVworldError(body)).toBeNull();
  });

  it("returns NOT_FOUND error", () => {
    const body = { response: { status: "NOT_FOUND" } };
    const err = parseVworldError(body);
    expect(err).toBeInstanceOf(VworldApiError);
    expect(err?.code).toBe("NOT_FOUND");
    expect(err?.statusCode).toBe(404);
  });

  it("parses ERROR with code INVALID_KEY", () => {
    const body = { response: { status: "ERROR", error: { code: "INVALID_KEY", text: "키 인증 실패" } } };
    const err = parseVworldError(body);
    expect(err?.code).toBe("INVALID_KEY");
    expect(err?.statusCode).toBe(401);
    expect(err?.message).toContain("키 인증 실패");
  });

  it("parses ERROR with code INVALID_RANGE as 400", () => {
    const body = { response: { status: "ERROR", error: { code: "INVALID_RANGE", text: "잘못된 typename" } } };
    const err = parseVworldError(body);
    expect(err?.statusCode).toBe(400);
  });

  it("returns generic error for unknown ERROR code", () => {
    const body = { response: { status: "ERROR", error: { code: "WTF", text: "?" } } };
    const err = parseVworldError(body);
    expect(err?.statusCode).toBe(500);
    expect(err?.code).toBe("WTF");
  });

  it("returns null when body has no response field", () => {
    expect(parseVworldError({})).toBeNull();
    expect(parseVworldError(null)).toBeNull();
  });
});
