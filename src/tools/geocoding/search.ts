import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import { VWORLD_ENDPOINTS } from "../../api/endpoints.js";
import type { ToolDefinition } from "../../server.js";

const tool: Tool = {
  name: "vworld_search",
  description: "v-world 통합 검색. 장소(PLACE), 주소(ADDRESS), 행정구역(DISTRICT), 도로명(ROAD) 4가지 타입 지원.",
  inputSchema: {
    type: "object",
    properties: {
      query: { type: "string", description: "검색 키워드 (예: '국토교통부', '강남구')" },
      type: {
        type: "string",
        enum: ["PLACE", "ADDRESS", "DISTRICT", "ROAD"],
        description: "검색 타입",
      },
      category: {
        type: "string",
        description: "하위 카테고리 (ADDRESS의 경우 ROAD 또는 PARCEL, DISTRICT의 경우 행정구역 코드 등)",
      },
      size: { type: "number", description: "페이지당 결과 수 (1~1000)", default: 10 },
      page: { type: "number", description: "페이지 번호", default: 1 },
    },
    required: ["query", "type"],
  },
};

export const searchTool: ToolDefinition = {
  tool,
  async handler(args, { client }) {
    const query = String(args.query);
    const type = String(args.type);
    const category = args.category ? String(args.category) : undefined;
    const size = Number(args.size ?? 10);
    const page = Number(args.page ?? 1);

    const body = await client.requestJson<{
      response: { status: string; result: { items: unknown[]; total: number } };
    }>(VWORLD_ENDPOINTS.search, {
      service: "search",
      request: "search",
      version: "2.0",
      query,
      type,
      category,
      size,
      page,
    });

    return {
      total: body.response.result.total,
      items: body.response.result.items,
      query,
      type,
      page,
      size,
    };
  },
};
