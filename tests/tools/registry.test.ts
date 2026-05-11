import { describe, expect, it } from "vitest";
import { resolveProfile, ALL_TOOLS, LAYER_1_TOOLS, LAYER_2_TOOLS } from "../../src/tools/registry.js";

describe("resolveProfile", () => {
  it("standard profile returns Layer 1 always + Layer 2 defer", () => {
    const r = resolveProfile({ profile: "standard" });
    expect(r.always).toEqual(LAYER_1_TOOLS);
    expect(r.defer).toEqual(LAYER_2_TOOLS);
  });

  it("lite profile returns 3 tools (catalog-style)", () => {
    const r = resolveProfile({ profile: "lite" });
    expect(r.always).toHaveLength(3);
    expect(r.always).toContain("vworld_guide");
    expect(r.always).toContain("vworld_search_catalog");
    expect(r.always).toContain("vworld_query_any");
    expect(r.defer).toEqual([]);
  });

  it("full profile loads all 20 tools as always", () => {
    const r = resolveProfile({ profile: "full" });
    expect(r.always).toEqual([...LAYER_1_TOOLS, ...LAYER_2_TOOLS]);
    expect(r.defer).toEqual([]);
  });

  it("realestate profile adds 4 NED to always, defers other 8", () => {
    const r = resolveProfile({ profile: "realestate" });
    expect(r.always).toContain("vworld_geocode");
    expect(r.always).toContain("vworld_get_land_price");
    expect(r.always).toContain("vworld_get_real_estate_trade");
    expect(r.always).toContain("vworld_get_building_ledger");
    expect(r.always).toContain("vworld_get_land_use_plan");
    expect(r.defer).toContain("vworld_get_house_price");
    expect(r.defer).not.toContain("vworld_get_land_price");
  });

  it("custom always/defer overrides profile", () => {
    const r = resolveProfile({
      profile: "standard",
      customAlways: ["vworld_geocode"],
      customDefer: ["vworld_search"],
    });
    expect(r.always).toEqual(["vworld_geocode"]);
    expect(r.defer).toEqual(["vworld_search"]);
  });

  it("ALL_TOOLS contains 20 tools (Layer1=8 + Layer2=12)", () => {
    expect(ALL_TOOLS.length).toBe(20);
    expect(LAYER_1_TOOLS.length).toBe(8);
    expect(LAYER_2_TOOLS.length).toBe(12);
  });
});
