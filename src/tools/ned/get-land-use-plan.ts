import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import type { ToolDefinition } from "../../server.js";
import { VWORLD_ENDPOINTS } from "../../api/endpoints.js";

const tool: Tool = {
  name: "vworld_get_land_use_plan",
  description: "토지이용계획 조회 (PNU). 용도지역·용도지구·도시계획 정보 반환.",
  inputSchema: {
    type: "object",
    properties: {
      pnu: { type: "string", description: "필지 PNU (19자리)" },
      numOfRows: { type: "number", default: 10 },
      pageNo: { type: "number", default: 1 },
    },
    required: ["pnu"],
  },
};

export const getLandUsePlanTool: ToolDefinition = {
  tool,
  async handler(args, { client }) {
    return await client.requestJson(VWORLD_ENDPOINTS.ned("getLandUsePlanAttr"), {
      pnu: String(args.pnu),
      numOfRows: Number(args.numOfRows ?? 10),
      pageNo: Number(args.pageNo ?? 1),
    });
  },
};
