import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import type { ToolDefinition } from "../../server.js";
import { DEFAULT_CRS } from "../../api/endpoints.js";

const tool: Tool = {
  name: "vworld_get_wms_url",
  description:
    "v-world WMS API URL을 생성한다. layers + bbox로 특정 영역 지도 이미지 URL을 만든다. " +
    "응답은 PNG이므로 직접 호출하지 않고 URL만 반환.",
  inputSchema: {
    type: "object",
    properties: {
      layers: {
        type: "string",
        description: "WMS 레이어 목록 (쉼표 구분, 최대 4개). 예: 'lt_c_uq111,lt_c_uq114'",
      },
      bbox: {
        type: "string",
        description:
          "바운딩 박스. EPSG:4326은 'ymin,xmin,ymax,xmax' / 그 외 'xmin,ymin,xmax,ymax'",
      },
      width: { type: "number", description: "이미지 너비 (px)", default: 800 },
      height: { type: "number", description: "이미지 높이 (px)", default: 600 },
      styles: { type: "string", description: "레이어와 1:1 스타일 (쉼표 구분)" },
      format: {
        type: "string",
        enum: ["image/png", "image/jpeg", "image/gif"],
        description: "이미지 포맷",
        default: "image/png",
      },
      transparent: { type: "boolean", description: "투명 배경 여부", default: false },
      bgcolor: { type: "string", description: "배경색 (예: '0xFFFFFF')", default: "0xFFFFFF" },
      crs: { type: "string", description: "좌표계", default: DEFAULT_CRS },
    },
    required: ["layers", "bbox"],
  },
};

export const getWmsUrlTool: ToolDefinition = {
  tool,
  async handler(args, { client }) {
    const url = client.buildPublicUrl("https://api.vworld.kr/req/wms", {
      service: "WMS",
      version: "1.3.0",
      request: "GetMap",
      layers: String(args.layers),
      bbox: String(args.bbox),
      width: Number(args.width ?? 800),
      height: Number(args.height ?? 600),
      styles: args.styles as string | undefined,
      format: String(args.format ?? "image/png"),
      transparent: args.transparent ? "TRUE" : "FALSE",
      bgcolor: String(args.bgcolor ?? "0xFFFFFF"),
      crs: String(args.crs ?? "EPSG:4326"),
    });

    return {
      url,
      preview_info: {
        layers: String(args.layers),
        bbox: String(args.bbox),
        size: `${args.width ?? 800}x${args.height ?? 600}`,
      },
      usage_hint:
        "이 URL을 브라우저로 열거나 HTML <img src=\"...\">에 넣어 사용하세요. " +
        "⚠️ bbox 영역이 너무 크면 v-world에서 거부할 수 있습니다.",
    };
  },
};
