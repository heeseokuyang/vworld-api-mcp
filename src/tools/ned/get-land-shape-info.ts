import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import type { ToolDefinition } from "../../server.js";
import { VWORLD_ENDPOINTS } from "../../api/endpoints.js";

const tool: Tool = {
  name: "vworld_get_land_shape_info",
  description: "토지형상정보 조회 (PNU 19자리). 토지의 형상·지형·경사도 반환.",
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

export const getLandShapeInfoTool: ToolDefinition = {
  tool,
  async handler(args, { client }) {
    return await client.requestJson(VWORLD_ENDPOINTS.ned("getLandShapeInfo"), {
      pnu: String(args.pnu),
      numOfRows: Number(args.numOfRows ?? 10),
      pageNo: Number(args.pageNo ?? 1),
    });
  },
};
