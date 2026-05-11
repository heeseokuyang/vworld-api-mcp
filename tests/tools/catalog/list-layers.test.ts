import { describe, expect, it } from "vitest";
import { listLayersTool } from "../../../src/tools/catalog/list-layers.js";

describe("vworld_list_layers", () => {
  it("returns all 177 typenames when no filter", async () => {
    const r = await listLayersTool.handler({}, { client: {} as never }) as {
      total: number;
      layers: unknown[];
    };
    expect(r.total).toBeGreaterThanOrEqual(170);
    expect(r.layers.length).toBe(r.total);
  });

  it("filters by keyword (case-insensitive)", async () => {
    const r = await listLayersTool.handler({ keyword: "행정" }, { client: {} as never }) as {
      total: number;
      layers: Array<{ title: string }>;
    };
    expect(r.total).toBeGreaterThan(0);
    expect(r.layers.every((l) => l.title.includes("행정") || l.title.includes("시도") || l.title.includes("시군구"))).toBeTruthy();
  });

  it("filters by domain", async () => {
    const r = await listLayersTool.handler({ domain: "cadastral" }, { client: {} as never }) as {
      total: number;
      layers: Array<{ domain: string }>;
    };
    expect(r.total).toBeGreaterThan(0);
    expect(r.layers.every((l) => l.domain === "cadastral")).toBeTruthy();
  });
});
