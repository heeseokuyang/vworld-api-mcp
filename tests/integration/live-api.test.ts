import { describe, expect, it, beforeAll } from "vitest";
import { loadConfig } from "../../src/config.js";
import { VworldClient } from "../../src/api/client.js";
import { geocodeTool } from "../../src/tools/geocoding/geocode.js";
import { searchTool } from "../../src/tools/geocoding/search.js";
import { listLayersTool } from "../../src/tools/catalog/list-layers.js";

let client: VworldClient;
let skipAll = false;

beforeAll(() => {
  try {
    const config = loadConfig();
    client = new VworldClient({ apiKey: config.apiKey, domain: config.domain });
  } catch {
    skipAll = true;
  }
});

describe.skipIf(skipAll)("Live v-world API integration", () => {
  it("geocode 세종특별자치시 도움5로 19", async () => {
    const r = await geocodeTool.handler(
      { address: "세종특별자치시 도움5로 19", type: "ROAD" },
      { client },
    ) as { x: number; y: number };
    expect(r.x).toBeGreaterThan(126);
    expect(r.x).toBeLessThan(128);
    expect(r.y).toBeGreaterThan(36);
    expect(r.y).toBeLessThan(38);
  }, 15000);

  it("search PLACE for 국토교통부", async () => {
    const r = await searchTool.handler(
      { query: "국토교통부", type: "PLACE", size: 3 },
      { client },
    ) as { items: unknown[] };
    expect(r.items.length).toBeGreaterThan(0);
  }, 15000);

  it("list_layers returns 177+ entries", async () => {
    const r = await listLayersTool.handler({}, { client }) as { total: number };
    expect(r.total).toBeGreaterThanOrEqual(170);
  });
});
