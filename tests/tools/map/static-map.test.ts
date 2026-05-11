import { describe, expect, it } from "vitest";
import { getStaticMapUrlTool } from "../../../src/tools/map/static-map.js";

const mockClient = {
  buildPublicUrl: (base: string, params: Record<string, string | number | undefined>) => {
    const url = new URL(base);
    url.searchParams.set("key", "TEST_KEY");
    url.searchParams.set("domain", "localhost");
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
    }
    return url.toString();
  },
};

describe("vworld_get_static_map_url", () => {
  it("tool name is correct", () => {
    expect(getStaticMapUrlTool.tool.name).toBe("vworld_get_static_map_url");
  });

  it("requires center and zoom", () => {
    expect(getStaticMapUrlTool.tool.inputSchema.required).toContain("center");
    expect(getStaticMapUrlTool.tool.inputSchema.required).toContain("zoom");
  });

  it("returns URL with required params", async () => {
    const r = await getStaticMapUrlTool.handler(
      { center: "127.025,37.531", zoom: 14 },
      { client: mockClient as never },
    ) as { url: string };
    expect(r.url).toContain("https://api.vworld.kr/req/image");
    expect(r.url).toContain("center=127.025%2C37.531");
    expect(r.url).toContain("zoom=14");
    expect(r.url).toContain("request=GetMap");
  });

  it("includes default basemap=GRAPHIC", async () => {
    const r = await getStaticMapUrlTool.handler(
      { center: "127,37", zoom: 10 },
      { client: mockClient as never },
    ) as { url: string };
    expect(r.url).toContain("basemap=GRAPHIC");
  });

  it("includes default size 800x600 in size param", async () => {
    const r = await getStaticMapUrlTool.handler(
      { center: "127,37", zoom: 10 },
      { client: mockClient as never },
    ) as { url: string };
    expect(r.url).toContain("size=800%2C600");
  });

  it("accepts custom basemap PHOTO", async () => {
    const r = await getStaticMapUrlTool.handler(
      { center: "127,37", zoom: 10, basemap: "PHOTO" },
      { client: mockClient as never },
    ) as { url: string };
    expect(r.url).toContain("basemap=PHOTO");
  });

  it("returns preview_info and usage_hint", async () => {
    const r = await getStaticMapUrlTool.handler(
      { center: "127,37", zoom: 12 },
      { client: mockClient as never },
    ) as { url: string; preview_info: Record<string, unknown>; usage_hint: string };
    expect(r.preview_info).toBeDefined();
    expect(r.preview_info.center).toBe("127,37");
    expect(r.usage_hint).toContain("URL");
  });

  it("omits layers param when not provided", async () => {
    const r = await getStaticMapUrlTool.handler(
      { center: "127,37", zoom: 10 },
      { client: mockClient as never },
    ) as { url: string };
    expect(r.url).not.toContain("layers=");
  });

  it("includes layers when provided", async () => {
    const r = await getStaticMapUrlTool.handler(
      { center: "127,37", zoom: 10, layers: "lt_c_adsido" },
      { client: mockClient as never },
    ) as { url: string };
    expect(r.url).toContain("layers=lt_c_adsido");
  });
});
