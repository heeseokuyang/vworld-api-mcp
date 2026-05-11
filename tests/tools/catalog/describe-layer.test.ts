import { describe, expect, it, vi, beforeEach } from "vitest";
import { describeLayerTool } from "../../../src/tools/catalog/describe-layer.js";

const mockClient = { requestText: vi.fn() };

describe("vworld_describe_layer", () => {
  beforeEach(() => mockClient.requestText.mockReset());

  it("calls WFS DescribeFeatureType with lowercase typename", async () => {
    mockClient.requestText.mockResolvedValueOnce({
      status: 200,
      body: `<?xml version="1.0"?><schema><element name="lt_c_adsido"><complexType><sequence>
        <element name="ag_geom" type="MultiSurfacePropertyType"/>
        <element name="sig_kor_nm" type="string"/>
        <element name="sig_cd" type="string"/>
      </sequence></complexType></element></schema>`,
    });
    const r = await describeLayerTool.handler(
      { layer: "LT_C_ADSIDO" },
      { client: mockClient as never },
    ) as { fields: Array<{ name: string; type: string }> };
    const params = mockClient.requestText.mock.calls[0][1];
    expect(params.typename).toBe("lt_c_adsido");
    expect(params.request).toBe("DescribeFeatureType");
    expect(r.fields).toContainEqual({ name: "sig_kor_nm", type: "string" });
  });

  it("returns layer metadata from catalog", async () => {
    mockClient.requestText.mockResolvedValueOnce({
      status: 200,
      body: "<schema/>",
    });
    const r = await describeLayerTool.handler(
      { layer: "lt_c_adsido" },
      { client: mockClient as never },
    ) as { name: string; title: string; domain: string };
    expect(r.name).toBe("lt_c_adsido");
    expect(r.title).toBe("광역시도");
    expect(r.domain).toBe("admin");
  });
});
