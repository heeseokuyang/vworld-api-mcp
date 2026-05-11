import { describe, expect, it, vi, beforeEach } from "vitest";
import { getLandPriceTool } from "../../../src/tools/ned/get-land-price.js";

const mockClient = { requestJson: vi.fn() };

describe("vworld_get_land_price", () => {
  beforeEach(() => mockClient.requestJson.mockReset());

  it("requires pnu", () => {
    expect(getLandPriceTool.tool.inputSchema.required).toContain("pnu");
  });

  it("calls NED endpoint with pnu", async () => {
    mockClient.requestJson.mockResolvedValueOnce({
      indvdLandPrices: { field: [{ pnu: "1168010100100010000", pblntfPclnd: "12340000" }] },
    });
    await getLandPriceTool.handler({ pnu: "1168010100100010000" }, { client: mockClient as never });
    const url = mockClient.requestJson.mock.calls[0][0];
    expect(url).toContain("/ned/data/getIndvdLandPriceAttr");
    const params = mockClient.requestJson.mock.calls[0][1];
    expect(params.pnu).toBe("1168010100100010000");
  });
});
