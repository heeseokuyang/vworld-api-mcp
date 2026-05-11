import { describe, expect, it, vi, beforeEach } from "vitest";
import { getLandCharacteristicsTool } from "../../../src/tools/ned/get-land-characteristics.js";

const mockClient = { requestJson: vi.fn() };

describe("vworld_get_land_characteristics", () => {
  beforeEach(() => mockClient.requestJson.mockReset());

  it("requires pnu", () => {
    expect(getLandCharacteristicsTool.tool.inputSchema.required).toContain("pnu");
  });

  it("calls getLandCharacteristics NED endpoint with pnu", async () => {
    mockClient.requestJson.mockResolvedValueOnce({});
    await getLandCharacteristicsTool.handler({ pnu: "1168010100100010000" }, { client: mockClient as never });
    const url = mockClient.requestJson.mock.calls[0][0];
    expect(url).toContain("/ned/data/getLandCharacteristics");
    const params = mockClient.requestJson.mock.calls[0][1];
    expect(params.pnu).toBe("1168010100100010000");
  });

  it("passes year as stdrYear when provided", async () => {
    mockClient.requestJson.mockResolvedValueOnce({});
    await getLandCharacteristicsTool.handler({ pnu: "1168010100100010000", year: 2021 }, { client: mockClient as never });
    const params = mockClient.requestJson.mock.calls[0][1];
    expect(params.stdrYear).toBe(2021);
  });
});
