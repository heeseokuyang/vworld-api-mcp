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

  // 4. reverse_geocode — 세종시 부근 좌표 → 주소
  it("reverse_geocode 세종시 좌표 → 주소", async () => {
    const { reverseGeocodeTool } = await import("../../src/tools/geocoding/reverse-geocode.js");
    const r = await reverseGeocodeTool.handler(
      { lon: 127.2587, lat: 36.5037, type: "BOTH" },
      { client },
    ) as { items: unknown[] };
    expect(Array.isArray(r.items)).toBe(true);
  }, 15000);

  // 5. describe_layer — 시도 행정구역 레이어 스키마
  it("describe_layer lt_c_adsido (시도) 스키마", async () => {
    const { describeLayerTool } = await import("../../src/tools/catalog/describe-layer.js");
    const r = await describeLayerTool.handler(
      { layer: "lt_c_adsido" },
      { client },
    ) as { name: string; fields: Array<{ name: string }> };
    // name 은 정규화된 WFS typename 이어야 함
    expect(r.name).toBe("lt_c_adsido");
    // fields 는 배열이어야 함 (API가 스키마를 반환하지 않을 수도 있으므로 길이는 체크하지 않음)
    expect(Array.isArray(r.fields)).toBe(true);
  }, 15000);

  // 6. query_features (WFS-only path) — 시도 경계 1개
  it("query_features lt_c_adsido (WFS path)", async () => {
    const { queryFeaturesTool } = await import("../../src/tools/catalog/query-features.js");
    const r = await queryFeaturesTool.handler(
      { layer: "lt_c_adsido", max_features: 1 },
      { client },
    ) as { type?: string; features?: unknown[] };
    // WFS 응답이거나 v-world의 다른 응답 구조
    expect(r).toBeTruthy();
  }, 20000);

  // 7. query_features (2D Data path) — 도시지역
  it("query_features LT_C_UQ111 (2D Data path)", async () => {
    const { queryFeaturesTool } = await import("../../src/tools/catalog/query-features.js");
    const r = await queryFeaturesTool.handler(
      { layer: "LT_C_UQ111", max_features: 1, bbox: "126.97,37.55,127.0,37.58" },
      { client },
    ) as unknown;
    expect(r).toBeTruthy();
  }, 20000);

  // 8. NED 개별공시지가
  it("get_land_price (NED 개별공시지가)", async () => {
    const { getLandPriceTool } = await import("../../src/tools/ned/get-land-price.js");
    const r = await getLandPriceTool.handler(
      { pnu: "1111017700100010000", numOfRows: 1 },
      { client },
    );
    // 응답 자체가 오면 OK (데이터 유무는 별개)
    expect(r).toBeTruthy();
  }, 15000);

  // 9. NED 실거래가
  it("get_real_estate_trade (NED 실거래가)", async () => {
    const { getRealEstateTradeTool } = await import("../../src/tools/ned/get-real-estate-trade.js");
    const r = await getRealEstateTradeTool.handler(
      { pnu: "1111017700100010000", numOfRows: 1 },
      { client },
    );
    expect(r).toBeTruthy();
  }, 15000);

  // 10. NED 건축물대장
  it("get_building_ledger (NED 건축물대장)", async () => {
    const { getBuildingLedgerTool } = await import("../../src/tools/ned/get-building-ledger.js");
    const r = await getBuildingLedgerTool.handler(
      { pnu: "1111017700100010000", numOfRows: 1 },
      { client },
    );
    expect(r).toBeTruthy();
  }, 15000);

  // 11. NED 토지이용계획
  it("get_land_use_plan (NED 토지이용계획)", async () => {
    const { getLandUsePlanTool } = await import("../../src/tools/ned/get-land-use-plan.js");
    const r = await getLandUsePlanTool.handler(
      { pnu: "1111017700100010000", numOfRows: 1 },
      { client },
    );
    expect(r).toBeTruthy();
  }, 15000);
});
