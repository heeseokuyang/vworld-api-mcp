import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import type { ToolDefinition } from "../../server.js";
import { DEFAULT_CRS } from "../../api/endpoints.js";

const tool: Tool = {
  name: "vworld_get_static_map_url",
  description:
    "v-world StaticMap API URL을 생성한다. LLM이 사용자에게 지도 URL을 제공해 브라우저로 확인할 수 있게 한다. " +
    "응답은 PNG 이미지이므로 직접 호출하지 않고 URL만 생성.",
  inputSchema: {
    type: "object",
    properties: {
      center: {
        type: "string",
        description: "지도 중심 좌표 'lon,lat' (예: '127.025,37.531')",
      },
      zoom: {
        type: "number",
        description: "지도 줌 레벨 (6~18)",
        minimum: 6,
        maximum: 18,
      },
      width: {
        type: "number",
        description: "이미지 너비 (px, 최대 1024)",
        default: 800,
        maximum: 1024,
      },
      height: {
        type: "number",
        description: "이미지 높이 (px, 최대 1024)",
        default: 600,
        maximum: 1024,
      },
      basemap: {
        type: "string",
        enum: ["GRAPHIC", "NONE", "GRAPHIC_WHITE", "GRAPHIC_NIGHT", "PHOTO", "PHOTO_HYBRID"],
        description: "지도 유형 (GRAPHIC=기본지도, PHOTO=영상지도, PHOTO_HYBRID=영상+시설물)",
        default: "GRAPHIC",
      },
      format: {
        type: "string",
        enum: ["png", "jpeg", "bmp"],
        description: "이미지 포맷",
        default: "png",
      },
      layers: {
        type: "string",
        description: "오버레이할 WFS 레이어 목록 (쉼표 구분, 예: 'lt_c_adsido,lt_c_uq111')",
      },
      styles: {
        type: "string",
        description: "레이어 스타일 목록 (쉼표 구분, layers와 1:1 매칭)",
      },
      crs: {
        type: "string",
        description: "center 좌표계",
        default: DEFAULT_CRS,
      },
    },
    required: ["center", "zoom"],
  },
};

export const getStaticMapUrlTool: ToolDefinition = {
  tool,
  async handler(args, { client }) {
    const center = String(args.center);
    const zoom = Number(args.zoom);
    const width = Number(args.width ?? 800);
    const height = Number(args.height ?? 600);
    const basemap = String(args.basemap ?? "GRAPHIC");
    const format = String(args.format ?? "png");
    const crs = String(args.crs ?? "EPSG:4326");
    const layers = args.layers as string | undefined;
    const styles = args.styles as string | undefined;

    const url = client.buildPublicUrl("https://api.vworld.kr/req/image", {
      service: "image",
      request: "GetMap",
      version: "2.0",
      center,
      zoom,
      size: `${width},${height}`,
      basemap,
      format,
      crs,
      layers,
      styles,
    });

    return {
      url,
      preview_info: {
        center,
        zoom,
        size: `${width}x${height}`,
        basemap,
        layers: layers || "(없음)",
      },
      usage_hint: "이 URL을 브라우저로 열거나 HTML <img src=\"...\">에 넣어 사용하세요.",
    };
  },
};
