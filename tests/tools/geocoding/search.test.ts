import { describe, expect, it, vi, beforeEach } from "vitest";
import { searchTool } from "../../../src/tools/geocoding/search.js";

const mockClient = { requestJson: vi.fn() };

describe("vworld_search", () => {
  beforeEach(() => mockClient.requestJson.mockReset());

  it("validates type enum", () => {
    const enumVals = (searchTool.tool.inputSchema.properties as { type: { enum: string[] } }).type.enum;
    expect(enumVals).toEqual(["PLACE", "ADDRESS", "DISTRICT", "ROAD"]);
  });

  it("calls search endpoint with query and type", async () => {
    mockClient.requestJson.mockResolvedValueOnce({
      response: { status: "OK", result: { items: [{ title: "국토교통부" }], total: 1 } },
    });
    await searchTool.handler({ query: "국토교통부", type: "PLACE" }, { client: mockClient as never });
    const params = mockClient.requestJson.mock.calls[0][1];
    expect(params.query).toBe("국토교통부");
    expect(params.type).toBe("PLACE");
    expect(params.service).toBe("search");
  });

  it("uses default size=10 page=1", async () => {
    mockClient.requestJson.mockResolvedValueOnce({
      response: { status: "OK", result: { items: [], total: 0 } },
    });
    await searchTool.handler({ query: "x", type: "PLACE" }, { client: mockClient as never });
    const params = mockClient.requestJson.mock.calls[0][1];
    expect(params.size).toBe(10);
    expect(params.page).toBe(1);
  });
});
