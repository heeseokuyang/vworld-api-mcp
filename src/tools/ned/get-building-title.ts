import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import type { ToolDefinition } from "../../server.js";
import { VWORLD_ENDPOINTS } from "../../api/endpoints.js";

const tool: Tool = {
  name: "vworld_get_building_title",
  description: "건축물 표제부 조회 (PNU 19자리). 건물 표제부(전체 면적·층수·구조) 반환.",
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

export const getBuildingTitleTool: ToolDefinition = {
  tool,
  async handler(args, { client }) {
    return await client.requestJson(VWORLD_ENDPOINTS.ned("getBuildingTitle"), {
      pnu: String(args.pnu),
      numOfRows: Number(args.numOfRows ?? 10),
      pageNo: Number(args.pageNo ?? 1),
    });
  },
};
