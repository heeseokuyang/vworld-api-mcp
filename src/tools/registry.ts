export const LAYER_1_TOOLS = [
  "vworld_list_layers",
  "vworld_describe_layer",
  "vworld_query_features",
  "vworld_geocode",
  "vworld_reverse_geocode",
  "vworld_search",
  "vworld_get_static_map_url",
  "vworld_get_wms_url",
] as const;

export const LAYER_2_TOOLS = [
  "vworld_get_land_price",
  "vworld_get_house_price",
  "vworld_get_apartment_price",
  "vworld_get_real_estate_trade",
  "vworld_get_land_characteristics",
  "vworld_get_land_use_plan",
  "vworld_get_building_use",
  "vworld_get_building_ledger",
  "vworld_get_building_ho",
  "vworld_get_building_title",
  "vworld_get_land_forest_info",
  "vworld_get_land_shape_info",
] as const;

export const ALL_TOOLS = [...LAYER_1_TOOLS, ...LAYER_2_TOOLS] as const;

export type ToolName = typeof ALL_TOOLS[number] | "vworld_guide" | "vworld_search_catalog" | "vworld_query_any";

export interface ResolvedProfile {
  always: string[];
  defer: string[];
}

export interface ResolveProfileInput {
  profile: "lite" | "standard" | "full" | "realestate";
  customAlways?: string[];
  customDefer?: string[];
}

const REALESTATE_NED_ALWAYS = [
  "vworld_get_land_price",
  "vworld_get_real_estate_trade",
  "vworld_get_building_ledger",
  "vworld_get_land_use_plan",
];

export function resolveProfile(input: ResolveProfileInput): ResolvedProfile {
  // 커스텀이 있으면 프로필 무시
  if (input.customAlways || input.customDefer) {
    return {
      always: input.customAlways ?? [],
      defer: input.customDefer ?? [],
    };
  }

  switch (input.profile) {
    case "lite":
      return {
        always: ["vworld_guide", "vworld_search_catalog", "vworld_query_any"],
        defer: [],
      };
    case "standard":
      return {
        always: [...LAYER_1_TOOLS],
        defer: [...LAYER_2_TOOLS],
      };
    case "full":
      return {
        always: [...LAYER_1_TOOLS, ...LAYER_2_TOOLS],
        defer: [],
      };
    case "realestate": {
      const always = [...LAYER_1_TOOLS, ...REALESTATE_NED_ALWAYS];
      const defer = LAYER_2_TOOLS.filter((t) => !REALESTATE_NED_ALWAYS.includes(t));
      return { always, defer };
    }
  }
}
