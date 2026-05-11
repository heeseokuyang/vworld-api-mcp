import { describe, expect, it, vi, beforeEach } from "vitest";
import { getLandShapeInfoTool } from "../../../src/tools/ned/get-land-shape-info.js";

const mockClient = { requestJson: vi.fn() };

describe("vworld_get_land_shape_info", () => {
  beforeEach(() => mockClient.requestJson.mockReset());

  it("requires pnu", () => {
    expect(getLandShapeInfoTool.tool.inputSchema.required).toContain("pnu");
  });

  it("calls getLandShapeInfo NED endpoint with pnu", async () => {
    mockClient.requestJson.mockResolvedValueOnce({});
    await getLandShapeInfoTool.handler({ pnu: "1168010100100010000" }, { client: mockClient as never });
    const url = mockClient.requestJson.mock.calls[0][0];
    expect(url).toContain("/ned/data/getLandShapeInfo");
    const params = mockClient.requestJson.mock.calls[0][1];
    expect(params.pnu).toBe("1168010100100010000");
  });
});
