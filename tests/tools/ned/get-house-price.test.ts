import { describe, expect, it, vi, beforeEach } from "vitest";
import { getHousePriceTool } from "../../../src/tools/ned/get-house-price.js";

const mockClient = { requestJson: vi.fn() };

describe("vworld_get_house_price", () => {
  beforeEach(() => mockClient.requestJson.mockReset());

  it("requires pnu", () => {
    expect(getHousePriceTool.tool.inputSchema.required).toContain("pnu");
  });

  it("calls getIndvdHousePriceAttr NED endpoint with pnu", async () => {
    mockClient.requestJson.mockResolvedValueOnce({});
    await getHousePriceTool.handler({ pnu: "1168010100100010000" }, { client: mockClient as never });
    const url = mockClient.requestJson.mock.calls[0][0];
    expect(url).toContain("/ned/data/getIndvdHousePriceAttr");
    const params = mockClient.requestJson.mock.calls[0][1];
    expect(params.pnu).toBe("1168010100100010000");
  });

  it("passes year as stdrYear when provided", async () => {
    mockClient.requestJson.mockResolvedValueOnce({});
    await getHousePriceTool.handler({ pnu: "1168010100100010000", year: 2023 }, { client: mockClient as never });
    const params = mockClient.requestJson.mock.calls[0][1];
    expect(params.stdrYear).toBe(2023);
  });
});
