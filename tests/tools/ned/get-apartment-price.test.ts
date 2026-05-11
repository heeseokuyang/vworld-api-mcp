import { describe, expect, it, vi, beforeEach } from "vitest";
import { getApartmentPriceTool } from "../../../src/tools/ned/get-apartment-price.js";

const mockClient = { requestJson: vi.fn() };

describe("vworld_get_apartment_price", () => {
  beforeEach(() => mockClient.requestJson.mockReset());

  it("requires pnu", () => {
    expect(getApartmentPriceTool.tool.inputSchema.required).toContain("pnu");
  });

  it("calls getApartHousePriceAttr NED endpoint with pnu", async () => {
    mockClient.requestJson.mockResolvedValueOnce({});
    await getApartmentPriceTool.handler({ pnu: "1168010100100010000" }, { client: mockClient as never });
    const url = mockClient.requestJson.mock.calls[0][0];
    expect(url).toContain("/ned/data/getApartHousePriceAttr");
    const params = mockClient.requestJson.mock.calls[0][1];
    expect(params.pnu).toBe("1168010100100010000");
  });

  it("passes year as stdrYear when provided", async () => {
    mockClient.requestJson.mockResolvedValueOnce({});
    await getApartmentPriceTool.handler({ pnu: "1168010100100010000", year: 2022 }, { client: mockClient as never });
    const params = mockClient.requestJson.mock.calls[0][1];
    expect(params.stdrYear).toBe(2022);
  });
});
