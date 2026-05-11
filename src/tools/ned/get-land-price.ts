import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import type { ToolDefinition } from "../../server.js";
import { VWORLD_ENDPOINTS } from "../../api/endpoints.js";

const tool: Tool = {
  name: "vworld_get_land_price",
  description: "개별공시지가 조회 (PNU 19자리). 연도별 공시지가 이력 반환.",
  inputSchema: {
    type: "object",
    properties: {
      pnu: { type: "string", description: "필지 고유번호 PNU (19자리, 예: 1168010100100010000)" },
      year: { type: "number", description: "조회 연도 (생략 시 모든 연도)" },
      numOfRows: { type: "number", description: "결과 수", default: 10 },
      pageNo: { type: "number", description: "페이지", default: 1 },
    },
    required: ["pnu"],
  },
};

export const getLandPriceTool: ToolDefinition = {
  tool,
  async handler(args, { client }) {
    return await client.requestJson(VWORLD_ENDPOINTS.ned("getIndvdLandPriceAttr"), {
      pnu: String(args.pnu),
      stdrYear: args.year as number | undefined,
      numOfRows: Number(args.numOfRows ?? 10),
      pageNo: Number(args.pageNo ?? 1),
    });
  },
};
