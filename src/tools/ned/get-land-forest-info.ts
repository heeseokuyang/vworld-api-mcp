import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import type { ToolDefinition } from "../../server.js";
import { VWORLD_ENDPOINTS } from "../../api/endpoints.js";

const tool: Tool = {
  name: "vworld_get_land_forest_info",
  description: "토지·임야정보 조회 (PNU 19자리). 임야 여부·소유 형태·면적 등 반환.",
  inputSchema: {
    type: "object",
    properties: {
      pnu: { type: "string", description: "필지 고유번호 PNU (19자리, 예: 1168010100100010000)" },
      numOfRows: { type: "number", description: "결과 수", default: 10 },
      pageNo: { type: "number", description: "페이지", default: 1 },
    },
    required: ["pnu"],
  },
};

export const getLandForestInfoTool: ToolDefinition = {
  tool,
  async handler(args, { client }) {
    return await client.requestJson(VWORLD_ENDPOINTS.ned("getLandForestInfo"), {
      pnu: String(args.pnu),
      numOfRows: Number(args.numOfRows ?? 10),
      pageNo: Number(args.pageNo ?? 1),
    });
  },
};
