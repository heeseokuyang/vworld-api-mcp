import { describe, expect, it, vi, beforeEach } from "vitest";
import { getBuildingLedgerTool } from "../../../src/tools/ned/get-building-ledger.js";

const mockClient = { requestJson: vi.fn() };

describe("vworld_get_building_ledger", () => {
  beforeEach(() => mockClient.requestJson.mockReset());
  it("requires pnu", () => {
    expect(getBuildingLedgerTool.tool.inputSchema.required).toContain("pnu");
  });
  it("calls getBldRgst endpoint", async () => {
    mockClient.requestJson.mockResolvedValueOnce({});
    await getBuildingLedgerTool.handler({ pnu: "1168010100100010000" }, { client: mockClient as never });
    expect(mockClient.requestJson.mock.calls[0][0]).toContain("/ned/data/getBldRgst");
  });
});
