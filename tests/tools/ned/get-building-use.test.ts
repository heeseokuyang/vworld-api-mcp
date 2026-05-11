import { describe, expect, it, vi, beforeEach } from "vitest";
import { getBuildingUseTool } from "../../../src/tools/ned/get-building-use.js";

const mockClient = { requestJson: vi.fn() };

describe("vworld_get_building_use", () => {
  beforeEach(() => mockClient.requestJson.mockReset());

  it("requires pnu", () => {
    expect(getBuildingUseTool.tool.inputSchema.required).toContain("pnu");
  });

  it("calls getBuildingUseService NED endpoint with pnu", async () => {
    mockClient.requestJson.mockResolvedValueOnce({});
    await getBuildingUseTool.handler({ pnu: "1168010100100010000" }, { client: mockClient as never });
    const url = mockClient.requestJson.mock.calls[0][0];
    expect(url).toContain("/ned/data/getBuildingUseService");
    const params = mockClient.requestJson.mock.calls[0][1];
    expect(params.pnu).toBe("1168010100100010000");
  });
});
