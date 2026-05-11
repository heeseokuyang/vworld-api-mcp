import { describe, expect, it } from "vitest";
import { collectTools } from "../../src/tools/index.js";

describe("collectTools", () => {
  it("standard profile returns 6 always tools (Layer 1)", () => {
    const r = collectTools({ profile: "standard" });
    expect(r.always).toHaveLength(6);
    const names = r.always.map((t) => t.tool.name);
    expect(names).toContain("vworld_geocode");
    expect(names).toContain("vworld_query_features");
    expect(r.defer).toHaveLength(12); // v0.2: 12/12 NED full coverage
  });

  it("realestate profile includes 4 NED in always", () => {
    const r = collectTools({ profile: "realestate" });
    const names = r.always.map((t) => t.tool.name);
    expect(names).toContain("vworld_get_land_price");
    expect(names).toContain("vworld_get_real_estate_trade");
    expect(names).toContain("vworld_get_building_ledger");
    expect(names).toContain("vworld_get_land_use_plan");
  });

  it("full profile includes all implemented tools as always", () => {
    const r = collectTools({ profile: "full" });
    expect(r.always.length).toBe(18); // 6 Layer 1 + 12 Layer 2 (v0.2)
    expect(r.defer).toHaveLength(0);
  });

  it("lite profile is currently a stub (returns 0 tools, not yet implemented)", () => {
    const r = collectTools({ profile: "lite" });
    expect(r.always.length).toBeLessThanOrEqual(3);
  });
});
