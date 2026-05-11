import type { ToolDefinition } from "../server.js";
import { resolveProfile, type ResolveProfileInput } from "./registry.js";

import { geocodeTool } from "./geocoding/geocode.js";
import { reverseGeocodeTool } from "./geocoding/reverse-geocode.js";
import { searchTool } from "./geocoding/search.js";
import { listLayersTool } from "./catalog/list-layers.js";
import { describeLayerTool } from "./catalog/describe-layer.js";
import { queryFeaturesTool } from "./catalog/query-features.js";
import { getLandPriceTool } from "./ned/get-land-price.js";
import { getRealEstateTradeTool } from "./ned/get-real-estate-trade.js";
import { getBuildingLedgerTool } from "./ned/get-building-ledger.js";
import { getLandUsePlanTool } from "./ned/get-land-use-plan.js";
import { getHousePriceTool } from "./ned/get-house-price.js";
import { getApartmentPriceTool } from "./ned/get-apartment-price.js";
import { getLandCharacteristicsTool } from "./ned/get-land-characteristics.js";
import { getBuildingUseTool } from "./ned/get-building-use.js";
import { getBuildingHoTool } from "./ned/get-building-ho.js";
import { getBuildingTitleTool } from "./ned/get-building-title.js";
import { getLandForestInfoTool } from "./ned/get-land-forest-info.js";
import { getLandShapeInfoTool } from "./ned/get-land-shape-info.js";
import { getStaticMapUrlTool } from "./map/static-map.js";
import { getWmsUrlTool } from "./map/wms-url.js";

// v0.3: 20 tools total (6 Layer1 base + 2 map URL + 12 Layer2 NED)
export const TOOL_REGISTRY: Record<string, ToolDefinition> = {
  vworld_geocode: geocodeTool,
  vworld_reverse_geocode: reverseGeocodeTool,
  vworld_search: searchTool,
  vworld_list_layers: listLayersTool,
  vworld_describe_layer: describeLayerTool,
  vworld_query_features: queryFeaturesTool,
  vworld_get_static_map_url: getStaticMapUrlTool,
  vworld_get_wms_url: getWmsUrlTool,
  vworld_get_land_price: getLandPriceTool,
  vworld_get_real_estate_trade: getRealEstateTradeTool,
  vworld_get_building_ledger: getBuildingLedgerTool,
  vworld_get_land_use_plan: getLandUsePlanTool,
  vworld_get_house_price: getHousePriceTool,
  vworld_get_apartment_price: getApartmentPriceTool,
  vworld_get_land_characteristics: getLandCharacteristicsTool,
  vworld_get_building_use: getBuildingUseTool,
  vworld_get_building_ho: getBuildingHoTool,
  vworld_get_building_title: getBuildingTitleTool,
  vworld_get_land_forest_info: getLandForestInfoTool,
  vworld_get_land_shape_info: getLandShapeInfoTool,
};

export interface CollectedTools {
  always: ToolDefinition[];
  defer: ToolDefinition[];
}

export function collectTools(input: ResolveProfileInput): CollectedTools {
  const resolved = resolveProfile(input);
  const always = resolved.always
    .map((name) => TOOL_REGISTRY[name])
    .filter((t): t is ToolDefinition => t !== undefined);
  const defer = resolved.defer
    .map((name) => TOOL_REGISTRY[name])
    .filter((t): t is ToolDefinition => t !== undefined);
  return { always, defer };
}
