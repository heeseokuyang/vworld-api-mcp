import { describe, expect, it } from "vitest";
import { getWmsUrlTool } from "../../../src/tools/map/wms-url.js";

const mockClient = {
  buildPublicUrl: (base: string, params: Record<string, string | number | undefined>) => {
    const url = new URL(base);
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
    }
    return url.toString();
  },
};

describe("vworld_get_wms_url", () => {
  it("tool name is correct", () => {
    expect(getWmsUrlTool.tool.name).toBe("vworld_get_wms_url");
  });

  it("requires layers and bbox", () => {
    expect(getWmsUrlTool.tool.inputSchema.required).toContain("layers");
    expect(getWmsUrlTool.tool.inputSchema.required).toContain("bbox");
  });

  it("returns URL with required params", async () => {
    const r = await getWmsUrlTool.handler(
      { layers: "lt_c_uq111", bbox: "127.0,37.5,127.1,37.6" },
      { client: mockClient as never },
    ) as { url: string };
    expect(r.url).toContain("/req/wms");
    expect(r.url).toContain("layers=lt_c_uq111");
    expect(r.url).toContain("request=GetMap");
  });

  it("includes service=WMS and version=1.3.0", async () => {
    const r = await getWmsUrlTool.handler(
      { layers: "lt_c_uq111", bbox: "127.0,37.5,127.1,37.6" },
      { client: mockClient as never },
    ) as { url: string };
    expect(r.url).toContain("service=WMS");
    expect(r.url).toContain("version=1.3.0");
  });

  it("includes bbox in URL", async () => {
    const r = await getWmsUrlTool.handler(
      { layers: "lt_c_uq111", bbox: "37.5,127.0,37.6,127.1" },
      { client: mockClient as never },
    ) as { url: string };
    expect(r.url).toContain("bbox=37.5%2C127.0%2C37.6%2C127.1");
  });

  it("defaults transparent to FALSE", async () => {
    const r = await getWmsUrlTool.handler(
      { layers: "lt_c_uq111", bbox: "127.0,37.5,127.1,37.6" },
      { client: mockClient as never },
    ) as { url: string };
    expect(r.url).toContain("transparent=FALSE");
  });

  it("sets transparent=TRUE when requested", async () => {
    const r = await getWmsUrlTool.handler(
      { layers: "lt_c_uq111", bbox: "127.0,37.5,127.1,37.6", transparent: true },
      { client: mockClient as never },
    ) as { url: string };
    expect(r.url).toContain("transparent=TRUE");
  });

  it("defaults format to image/png", async () => {
    const r = await getWmsUrlTool.handler(
      { layers: "lt_c_uq111", bbox: "127.0,37.5,127.1,37.6" },
      { client: mockClient as never },
    ) as { url: string };
    expect(r.url).toContain("format=image%2Fpng");
  });

  it("returns preview_info and usage_hint", async () => {
    const r = await getWmsUrlTool.handler(
      { layers: "lt_c_uq111", bbox: "127.0,37.5,127.1,37.6" },
      { client: mockClient as never },
    ) as { url: string; preview_info: Record<string, unknown>; usage_hint: string };
    expect(r.preview_info.layers).toBe("lt_c_uq111");
    expect(r.usage_hint).toContain("URL");
  });
});
