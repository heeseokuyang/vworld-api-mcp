import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import type { ToolDefinition } from "../../server.js";
import catalog from "../../catalog/wfs-typenames.json" with { type: "json" };

const tool: Tool = {
  name: "vworld_list_layers",
  description:
    "v-world WFS 레이어 카탈로그 검색. 키워드 또는 도메인(admin/cadastral/building/road/zoning/facility/environment/disaster)으로 필터링.",
  inputSchema: {
    type: "object",
    properties: {
      keyword: { type: "string", description: "제목·이름에 포함된 키워드 (한글 가능)" },
      domain: {
        type: "string",
        enum: [
          "admin",
          "cadastral",
          "building",
          "road",
          "zoning",
          "facility",
          "environment",
          "disaster",
          "other",
        ],
        description: "도메인 필터",
      },
    },
  },
};

export const listLayersTool: ToolDefinition = {
  tool,
  async handler(args) {
    const keyword = (args.keyword as string | undefined)?.toLowerCase();
    const domain = args.domain as string | undefined;

    let layers = catalog.layers as Array<{ name: string; title: string; abstract: string; domain: string }>;
    if (keyword) {
      layers = layers.filter(
        (l) =>
          l.title.toLowerCase().includes(keyword) ||
          l.name.toLowerCase().includes(keyword),
      );
    }
    if (domain) {
      layers = layers.filter((l) => l.domain === domain);
    }
    return {
      total: layers.length,
      layers,
    };
  },
};
