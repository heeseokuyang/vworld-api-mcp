import { describe, expect, it, vi, beforeEach } from "vitest";
import { getRealEstateTradeTool } from "../../../src/tools/ned/get-real-estate-trade.js";

const mockClient = { requestJson: vi.fn() };

describe("vworld_get_real_estate_trade", () => {
  beforeEach(() => mockClient.requestJson.mockReset());

  it("requires pnu", () => {
    expect(getRealEstateTradeTool.tool.inputSchema.required).toContain("pnu");
  });

  it("calls getRealEstateTradePriceAttr endpoint", async () => {
    mockClient.requestJson.mockResolvedValueOnce({ items: [] });
    await getRealEstateTradeTool.handler({ pnu: "1168010100100010000" }, { client: mockClient as never });
    const url = mockClient.requestJson.mock.calls[0][0];
    expect(url).toContain("/ned/data/getRealEstateTradePriceAttr");
  });
});
