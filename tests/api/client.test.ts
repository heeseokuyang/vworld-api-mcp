import { describe, expect, it, beforeEach, vi } from "vitest";
import { VworldClient } from "../../src/api/client.js";
import { VworldApiError } from "../../src/api/error-handler.js";

const mockFetch = vi.fn();
global.fetch = mockFetch as unknown as typeof fetch;

describe("VworldClient", () => {
  beforeEach(() => {
    mockFetch.mockReset();
  });

  it("appends key and domain to query params", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ response: { status: "OK", result: { x: 1 } } }),
    });
    const client = new VworldClient({ apiKey: "test-key", domain: "localhost" });
    await client.requestJson("https://api.vworld.kr/req/address", { service: "address" });
    const call = mockFetch.mock.calls[0][0] as string;
    expect(call).toContain("key=test-key");
    expect(call).toContain("domain=localhost");
    expect(call).toContain("service=address");
  });

  it("returns parsed response.result on OK", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ response: { status: "OK", result: { foo: "bar" } } }),
    });
    const client = new VworldClient({ apiKey: "k", domain: "localhost" });
    const r = await client.requestJson("https://api.vworld.kr/req/address", {});
    expect(r).toEqual({ response: { status: "OK", result: { foo: "bar" } } });
  });

  it("throws VworldApiError when API returns ERROR status", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({
        response: { status: "ERROR", error: { code: "INVALID_KEY", text: "잘못된 키" } },
      }),
    });
    const client = new VworldClient({ apiKey: "k", domain: "localhost" });
    await expect(
      client.requestJson("https://api.vworld.kr/req/address", {}),
    ).rejects.toThrow(VworldApiError);
  });

  it("rate limiter blocks calls when daily limit reached", async () => {
    const client = new VworldClient({ apiKey: "k", domain: "localhost", dailyLimit: 1 });
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ response: { status: "OK", result: {} } }),
    });
    await client.requestJson("https://api.vworld.kr/req/address", {});
    await expect(
      client.requestJson("https://api.vworld.kr/req/address", {}),
    ).rejects.toThrow(/Rate limit/i);
  });

  it("redacts API key from error messages", async () => {
    mockFetch.mockRejectedValueOnce(new Error("Network failed for key=secret-key-123"));
    const client = new VworldClient({ apiKey: "secret-key-123", domain: "localhost" });
    try {
      await client.requestJson("https://api.vworld.kr/req/address", {});
    } catch (e) {
      const msg = (e as Error).message;
      expect(msg).not.toContain("secret-key-123");
      expect(msg).toContain("***");
    }
  });
});
