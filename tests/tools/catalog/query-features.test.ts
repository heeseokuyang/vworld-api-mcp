import { describe, expect, it, vi, beforeEach } from "vitest";
import { queryFeaturesTool } from "../../../src/tools/catalog/query-features.js";

const mockClient = { requestJson: vi.fn(), requestText: vi.fn() };

describe("vworld_query_features", () => {
  beforeEach(() => {
    mockClient.requestJson.mockReset();
    mockClient.requestText.mockReset();
  });

  it("uses 2D Data API for typenames working with uppercase", async () => {
    mockClient.requestJson.mockResolvedValueOnce({
      response: { status: "OK", result: { featureCollection: { type: "FeatureCollection", features: [] } } },
    });
    await queryFeaturesTool.handler(
      { layer: "LT_C_UQ111", bbox: "127,37,128,38" },
      { client: mockClient as never },
    );
    expect(mockClient.requestJson).toHaveBeenCalled();
    const url = mockClient.requestJson.mock.calls[0][0];
    expect(url).toContain("/req/data");
  });

  it("uses WFS endpoint for typenames rejected by 2D Data", async () => {
    mockClient.requestText.mockResolvedValueOnce({
      status: 200,
      body: '{"type":"FeatureCollection","features":[]}',
    });
    await queryFeaturesTool.handler(
      { layer: "lt_c_adsido", bbox: "127,37,128,38" },
      { client: mockClient as never },
    );
    expect(mockClient.requestText).toHaveBeenCalled();
    const url = mockClient.requestText.mock.calls[0][0];
    expect(url).toContain("/req/wfs");
  });

  it("respects max_features", async () => {
    mockClient.requestJson.mockResolvedValueOnce({
      response: { status: "OK", result: { featureCollection: { type: "FeatureCollection", features: [] } } },
    });
    await queryFeaturesTool.handler(
      { layer: "LT_C_UQ111", max_features: 5 },
      { client: mockClient as never },
    );
    const params = mockClient.requestJson.mock.calls[0][1];
    expect(params.size).toBe(5);
  });
});
