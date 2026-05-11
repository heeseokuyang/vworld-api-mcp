import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import type { ToolDefinition } from "../../server.js";
import { VWORLD_ENDPOINTS, DEFAULT_CRS } from "../../api/endpoints.js";
import { getCaseStrategy, normalizeForWfs, normalizeForData } from "../../api/case-normalizer.js";

const tool: Tool = {
  name: "vworld_query_features",
  description:
    "v-world WFS·2D Data 통합 조회. 177개 typename(레이어)을 단일 도구로 처리. typename은 vworld_list_layers로 발견 후 사용. " +
    "⚠️ bbox 영역은 2km² 이하만 허용 (v-world 제한).",
  inputSchema: {
    type: "object",
    properties: {
      layer: { type: "string", description: "WFS typename (예: 'lt_c_adsido', 'LT_C_UQ111')" },
      bbox: {
        type: "string",
        description: "바운딩 박스 (minLon,minLat,maxLon,maxLat 형식, EPSG:4326). " +
          "⚠️ v-world 제한: 면적 2km² 이하만 허용 (POLYGON/MULTIPOLYGON/BOX 공통).",
      },
      attr_filter: {
        type: "string",
        description: "속성 필터 (예: 'sig_kor_nm:LIKE:서울%')",
      },
      max_features: { type: "number", description: "최대 결과 수 (기본 100)", default: 100 },
      crs: { type: "string", description: "응답 좌표계", default: DEFAULT_CRS },
      page: { type: "number", description: "페이지 번호", default: 1 },
    },
    required: ["layer"],
  },
};

export const queryFeaturesTool: ToolDefinition = {
  tool,
  async handler(args, { client }) {
    const layer = String(args.layer);
    const bbox = args.bbox as string | undefined;
    const attrFilter = args.attr_filter as string | undefined;
    const maxFeatures = Number(args.max_features ?? 100);
    const crs = (args.crs as string) || DEFAULT_CRS;
    const page = Number(args.page ?? 1);

    const strategy = getCaseStrategy(layer);

    if (strategy === "wfs-only") {
      // WFS GetFeature 호출
      const { body, status } = await client.requestText(VWORLD_ENDPOINTS.wfs, {
        service: "WFS",
        version: "2.0.0",
        request: "GetFeature",
        typename: normalizeForWfs(layer),
        srsName: crs,
        outputFormat: "application/json",
        count: maxFeatures,
        bbox,
      });
      if (status !== 200) {
        throw new Error(`WFS GetFeature failed: status=${status}, body=${body.slice(0, 200)}`);
      }
      try {
        return JSON.parse(body);
      } catch {
        throw new Error(`WFS response is not JSON: ${body.slice(0, 200)}`);
      }
    }

    // 2D Data API 호출 (geomFilter 형식)
    const dataName = normalizeForData(layer);
    if (!dataName) {
      throw new Error(`Layer not accessible via 2D Data API: ${layer}`);
    }
    const geomFilter = bbox ? `BOX(${bbox.replaceAll(",", ",")})` : undefined;
    const body = await client.requestJson<{
      response: { status: string; result: { featureCollection?: unknown } };
    }>(VWORLD_ENDPOINTS.data, {
      service: "data",
      request: "GetFeature",
      version: "2.0",
      data: dataName,
      crs,
      geomFilter,
      attrFilter,
      size: maxFeatures,
      page,
    });

    return body.response.result;
  },
};
