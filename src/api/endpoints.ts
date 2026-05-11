export const VWORLD_ENDPOINTS = {
  geocoder: "https://api.vworld.kr/req/address",
  search: "https://api.vworld.kr/req/search",
  data: "https://api.vworld.kr/req/data",
  wfs: "https://api.vworld.kr/req/wfs",
  ned: (serviceName: string) => `https://api.vworld.kr/ned/data/${serviceName}`,
} as const;

export const VWORLD_API_VERSION = "2.0";
export const DEFAULT_CRS = "EPSG:4326";
export const DEFAULT_FORMAT = "json";
