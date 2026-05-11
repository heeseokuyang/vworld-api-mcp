import { describe, expect, it, vi, beforeEach } from "vitest";
import { geocodeTool } from "../../../src/tools/geocoding/geocode.js";

const mockClient = {
  requestJson: vi.fn(),
};

describe("vworld_geocode", () => {
  beforeEach(() => {
    mockClient.requestJson.mockReset();
  });

  it("tool definition exposes correct schema", () => {
    expect(geocodeTool.tool.name).toBe("vworld_geocode");
    expect(geocodeTool.tool.inputSchema.properties).toHaveProperty("address");
    expect(geocodeTool.tool.inputSchema.required).toContain("address");
  });

  it("calls Geocoder API with address", async () => {
    mockClient.requestJson.mockResolvedValueOnce({
      response: {
        status: "OK",
        result: { point: { x: "127.025", y: "37.531" }, refined: { text: "도로명주소" } },
      },
    });
    const r = await geocodeTool.handler(
      { address: "세종특별자치시 도움5로 19" },
      { client: mockClient as never },
    ) as { x: number; y: number; refined_address: string };
    expect(r.x).toBe(127.025);
    expect(r.y).toBe(37.531);
    expect(r.refined_address).toBe("도로명주소");
    const callArgs = mockClient.requestJson.mock.calls[0];
    expect(callArgs[1]).toMatchObject({
      service: "address",
      request: "GetCoord",
      address: "세종특별자치시 도움5로 19",
    });
  });

  it("uses default type=ROAD when not specified", async () => {
    mockClient.requestJson.mockResolvedValueOnce({
      response: { status: "OK", result: { point: { x: "1", y: "2" } } },
    });
    await geocodeTool.handler({ address: "x" }, { client: mockClient as never });
    expect(mockClient.requestJson.mock.calls[0][1].type).toBe("ROAD");
  });

  it("respects type=PARCEL when specified", async () => {
    mockClient.requestJson.mockResolvedValueOnce({
      response: { status: "OK", result: { point: { x: "1", y: "2" } } },
    });
    await geocodeTool.handler({ address: "x", type: "PARCEL" }, { client: mockClient as never });
    expect(mockClient.requestJson.mock.calls[0][1].type).toBe("PARCEL");
  });
});
