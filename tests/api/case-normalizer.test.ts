import { describe, expect, it } from "vitest";
import { normalizeForWfs, normalizeForData, getCaseStrategy } from "../../src/api/case-normalizer.js";

describe("case normalizer", () => {
  it("normalizeForWfs always returns lowercase", () => {
    expect(normalizeForWfs("LT_C_ADSIDO")).toBe("lt_c_adsido");
    expect(normalizeForWfs("lt_c_adsido")).toBe("lt_c_adsido");
    expect(normalizeForWfs("Lt_C_AdSiDo")).toBe("lt_c_adsido");
  });

  it("normalizeForData uses override when known", () => {
    expect(normalizeForData("lt_c_adsido")).toBe(null);  // 2D Data REJECT 알려진 case
    expect(normalizeForData("LP_PA_CBND_BUBUN")).toBe("LP_PA_CBND_BUBUN");
    expect(normalizeForData("LT_C_UQ111")).toBe("LT_C_UQ111");
  });

  it("normalizeForData returns input unchanged for unknown typename", () => {
    expect(normalizeForData("UNKNOWN_TYPE")).toBe("UNKNOWN_TYPE");
  });

  it("getCaseStrategy returns 'wfs-only' for known REJECT typenames", () => {
    expect(getCaseStrategy("lt_c_adsido")).toBe("wfs-only");
    expect(getCaseStrategy("aot_building")).toBe("wfs-only");
  });

  it("getCaseStrategy returns 'both' for typenames working in both", () => {
    expect(getCaseStrategy("LP_PA_CBND_BUBUN")).toBe("both");
    expect(getCaseStrategy("LT_C_UQ111")).toBe("both");
  });
});
