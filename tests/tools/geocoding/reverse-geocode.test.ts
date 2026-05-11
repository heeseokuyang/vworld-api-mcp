import { describe, expect, it, vi, beforeEach } from "vitest";
import { reverseGeocodeTool } from "../../../src/tools/geocoding/reverse-geocode.js";

const mockClient = { requestJson: vi.fn() };

describe("vworld_reverse_geocode", () => {
  beforeEach(() => mockClient.requestJson.mockReset());

  it("tool name and required params", () => {
    expect(reverseGeocodeTool.tool.name).toBe("vworld_reverse_geocode");
    expect(reverseGeocodeTool.tool.inputSchema.required).toContain("lon");
    expect(reverseGeocodeTool.tool.inputSchema.required).toContain("lat");
  });

  it("calls GetAddress with point param", async () => {
    mockClient.requestJson.mockResolvedValueOnce({
      response: {
        status: "OK",
        result: [{ text: "세종시 도움5로 19", structure: { level1: "세종특별자치시" } }],
      },
    });
    const r = await reverseGeocodeTool.handler(
      { lon: 127.025, lat: 37.531 },
      { client: mockClient as never },
    ) as { items: Array<{ text: string }> };
    expect(r.items[0].text).toBe("세종시 도움5로 19");
    const params = mockClient.requestJson.mock.calls[0][1];
    expect(params.point).toBe("127.025,37.531");
    expect(params.request).toBe("GetAddress");
  });
});
