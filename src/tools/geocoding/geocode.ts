import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import { VWORLD_ENDPOINTS, DEFAULT_CRS } from "../../api/endpoints.js";
import type { ToolDefinition } from "../../server.js";

const tool: Tool = {
  name: "vworld_geocode",
  description: "주소를 좌표(EPSG:4326 경위도)로 변환한다. 도로명주소(ROAD) 또는 지번주소(PARCEL) 입력 가능.",
  inputSchema: {
    type: "object",
    properties: {
      address: {
        type: "string",
        description: "변환할 주소 문자열 (예: '세종특별자치시 도움5로 19')",
      },
      type: {
        type: "string",
        enum: ["ROAD", "PARCEL"],
        description: "주소 타입 (공식상 필수, 미지정 시 ROAD로 폴백). " +
          "도로명주소 입력 시 'ROAD', 지번주소 입력 시 'PARCEL'.",
        default: "ROAD",
      },
      crs: {
        type: "string",
        description: "응답 좌표계 (기본 EPSG:4326)",
        default: DEFAULT_CRS,
      },
    },
    required: ["address"],
  },
};

export const geocodeTool: ToolDefinition = {
  tool,
  async handler(args, { client }) {
    const address = String(args.address);
    const type = (args.type as string) || "ROAD";
    const crs = (args.crs as string) || DEFAULT_CRS;

    const body = await client.requestJson<{
      response: {
        status: string;
        result: { point: { x: string; y: string }; refined?: { text?: string } };
      };
    }>(VWORLD_ENDPOINTS.geocoder, {
      service: "address",
      request: "GetCoord",
      version: "2.0",
      crs,
      address,
      type,
    });

    const { point, refined } = body.response.result;
    return {
      x: parseFloat(point.x),
      y: parseFloat(point.y),
      refined_address: refined?.text,
      type,
      crs,
    };
  },
};
