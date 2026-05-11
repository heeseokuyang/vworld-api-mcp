import { describe, expect, it, vi, beforeEach } from "vitest";
import { getBuildingHoTool } from "../../../src/tools/ned/get-building-ho.js";

const mockClient = { requestJson: vi.fn() };

describe("vworld_get_building_ho", () => {
  beforeEach(() => mockClient.requestJson.mockReset());

  it("requires pnu", () => {
    expect(getBuildingHoTool.tool.inputSchema.required).toContain("pnu");
  });

  it("calls getBuildingHo NED endpoint with pnu", async () => {
    mockClient.requestJson.mockResolvedValueOnce({});
    await getBuildingHoTool.handler({ pnu: "1168010100100010000" }, { client: mockClient as never });
    const url = mockClient.requestJson.mock.calls[0][0];
    expect(url).toContain("/ned/data/getBuildingHo");
    const params = mockClient.requestJson.mock.calls[0][1];
    expect(params.pnu).toBe("1168010100100010000");
  });
});
