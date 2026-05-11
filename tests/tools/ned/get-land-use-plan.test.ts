import { describe, expect, it, vi, beforeEach } from "vitest";
import { getLandUsePlanTool } from "../../../src/tools/ned/get-land-use-plan.js";

const mockClient = { requestJson: vi.fn() };

describe("vworld_get_land_use_plan", () => {
  beforeEach(() => mockClient.requestJson.mockReset());

  it("requires pnu", () => {
    expect(getLandUsePlanTool.tool.inputSchema.required).toContain("pnu");
  });

  it("calls getLandUsePlanAttr endpoint", async () => {
    mockClient.requestJson.mockResolvedValueOnce({});
    await getLandUsePlanTool.handler({ pnu: "1168010100100010000" }, { client: mockClient as never });
    expect(mockClient.requestJson.mock.calls[0][0]).toContain("/ned/data/getLandUsePlanAttr");
  });
});
