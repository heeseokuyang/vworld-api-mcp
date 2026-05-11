import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import type { ToolDefinition } from "../../server.js";
import { VWORLD_ENDPOINTS } from "../../api/endpoints.js";

const tool: Tool = {
  name: "vworld_get_building_ledger",
  description: "건축물대장 조회 (PNU). 면적·층수·용도·준공일 등 반환.",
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

export const getBuildingLedgerTool: ToolDefinition = {
  tool,
  async handler(args, { client }) {
    return await client.requestJson(VWORLD_ENDPOINTS.ned("getBldRgst"), {
      pnu: String(args.pnu),
      numOfRows: Number(args.numOfRows ?? 10),
      pageNo: Number(args.pageNo ?? 1),
    });
  },
};
