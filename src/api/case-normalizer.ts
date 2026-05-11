// Phase 0 디스커버리에서 발견된 매핑
// - WFS endpoint는 항상 lowercase
// - 2D Data endpoint에서 uppercase로 동작하는 typename + reject되는 typename 알려져 있음

const DATA_API_REJECTS = new Set([
  "lt_c_adsido",
  "lt_c_adsigg",
  "lt_c_ademd",
  "aot_building",
  "lt_c_lhblbl",
]);

const DATA_API_UPPERCASE_OVERRIDES: Record<string, string> = {
  "LP_PA_CBND_BUBUN": "LP_PA_CBND_BUBUN",
  "LT_C_UQ111": "LT_C_UQ111",
  "LT_C_UQ112": "LT_C_UQ112",
  "LT_C_UQ113": "LT_C_UQ113",
  "LT_C_UQ114": "LT_C_UQ114",
};

export function normalizeForWfs(typename: string): string {
  return typename.toLowerCase();
}

export function normalizeForData(typename: string): string | null {
  const lower = typename.toLowerCase();
  if (DATA_API_REJECTS.has(lower)) return null;
  // uppercase override
  const upper = typename.toUpperCase();
  if (DATA_API_UPPERCASE_OVERRIDES[upper]) {
    return DATA_API_UPPERCASE_OVERRIDES[upper];
  }
  // 알려지지 않은 typename은 입력 그대로
  return typename;
}

export type CaseStrategy = "wfs-only" | "data-only" | "both";

export function getCaseStrategy(typename: string): CaseStrategy {
  const lower = typename.toLowerCase();
  if (DATA_API_REJECTS.has(lower)) return "wfs-only";
  return "both";
}
