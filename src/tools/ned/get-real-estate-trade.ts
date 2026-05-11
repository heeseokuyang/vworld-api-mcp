import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import type { ToolDefinition } from "../../server.js";
import { VWORLD_ENDPOINTS } from "../../api/endpoints.js";

const tool: Tool = {
  name: "vworld_get_real_estate_trade",
  description: "부동산 실거래가 조회 (PNU 또는 지역코드).",
  inputSchema: {
    type: "object",
    properties: {
      pnu: { type: "string", description: "필지 PNU (19자리)" },
      year: { type: "number", description: "조회 연도" },
      numOfRows: { type: "number", default: 10 },
      pageNo: { type: "number", default: 1 },
    },
    required: ["pnu"],
  },
};

export const getRealEstateTradeTool: ToolDefinition = {
  tool,
  async handler(args, { client }) {
    return await client.requestJson(VWORLD_ENDPOINTS.ned("getRealEstateTradePriceAttr"), {
      pnu: String(args.pnu),
      stdrYear: args.year as number | undefined,
      numOfRows: Number(args.numOfRows ?? 10),
      pageNo: Number(args.pageNo ?? 1),
    });
  },
};
