import { describe, expect, it, vi, beforeEach } from "vitest";
import { getLandForestInfoTool } from "../../../src/tools/ned/get-land-forest-info.js";

const mockClient = { requestJson: vi.fn() };

describe("vworld_get_land_forest_info", () => {
  beforeEach(() => mockClient.requestJson.mockReset());

  it("requires pnu", () => {
    expect(getLandForestInfoTool.tool.inputSchema.required).toContain("pnu");
  });

  it("calls getLandForestInfo NED endpoint with pnu", async () => {
    mockClient.requestJson.mockResolvedValueOnce({});
    await getLandForestInfoTool.handler({ pnu: "1168010100100010000" }, { client: mockClient as never });
    const url = mockClient.requestJson.mock.calls[0][0];
    expect(url).toContain("/ned/data/getLandForestInfo");
    const params = mockClient.requestJson.mock.calls[0][1];
    expect(params.pnu).toBe("1168010100100010000");
  });
});
