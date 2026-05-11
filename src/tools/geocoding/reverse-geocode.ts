import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import { VWORLD_ENDPOINTS, DEFAULT_CRS } from "../../api/endpoints.js";
import type { ToolDefinition } from "../../server.js";

const tool: Tool = {
  name: "vworld_reverse_geocode",
  description: "좌표(경위도)를 주소로 변환한다. 가까운 도로명/지번 주소를 반환.",
  inputSchema: {
    type: "object",
    properties: {
      lon: { type: "number", description: "경도 (X)" },
      lat: { type: "number", description: "위도 (Y)" },
      type: {
        type: "string",
        enum: ["ROAD", "PARCEL", "BOTH"],
        description: "응답 주소 타입 (기본 BOTH)",
        default: "BOTH",
      },
      crs: { type: "string", description: "입력 좌표계 (기본 EPSG:4326)", default: DEFAULT_CRS },
    },
    required: ["lon", "lat"],
  },
};

export const reverseGeocodeTool: ToolDefinition = {
  tool,
  async handler(args, { client }) {
    const lon = Number(args.lon);
    const lat = Number(args.lat);
    const type = (args.type as string) || "BOTH";
    const crs = (args.crs as string) || DEFAULT_CRS;

    const body = await client.requestJson<{
      response: { status: string; result: unknown };
    }>(VWORLD_ENDPOINTS.geocoder, {
      service: "address",
      request: "GetAddress",
      version: "2.0",
      crs,
      point: `${lon},${lat}`,
      type,
    });

    const result = body.response.result;
    const items = Array.isArray(result)
      ? result
      : (result != null && typeof result === "object" && "item" in result
          ? (Array.isArray((result as { item: unknown }).item)
              ? (result as { item: unknown[] }).item
              : [(result as { item: unknown }).item])
          : []);

    return {
      items,
      crs,
      type,
    };
  },
};
