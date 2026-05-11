import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import type { ToolDefinition } from "../../server.js";
import { VWORLD_ENDPOINTS } from "../../api/endpoints.js";
import { normalizeForWfs } from "../../api/case-normalizer.js";
import catalog from "../../catalog/wfs-typenames.json" with { type: "json" };

const tool: Tool = {
  name: "vworld_describe_layer",
  description: "특정 WFS 레이어의 스키마(필드명·타입)와 카탈로그 메타데이터를 반환한다.",
  inputSchema: {
    type: "object",
    properties: {
      layer: { type: "string", description: "WFS typename (예: 'lt_c_adsido' 또는 'LT_C_ADSIDO')" },
    },
    required: ["layer"],
  },
};

interface SchemaField {
  name: string;
  type: string;
}

function parseFields(xml: string): SchemaField[] {
  const fields: SchemaField[] = [];
  const elementRe = /<(?:xsd:)?element\s+name="([^"]+)"\s+type="([^"]+)"/g;
  let m: RegExpExecArray | null;
  while ((m = elementRe.exec(xml)) !== null) {
    fields.push({ name: m[1], type: m[2] });
  }
  return fields;
}

export const describeLayerTool: ToolDefinition = {
  tool,
  async handler(args, { client }) {
    const layer = String(args.layer);
    const wfsName = normalizeForWfs(layer);
    const meta = (catalog.layers as Array<{ name: string; title: string; abstract: string; domain: string }>)
      .find((l) => l.name === wfsName);

    const { body } = await client.requestText(VWORLD_ENDPOINTS.wfs, {
      service: "WFS",
      version: "2.0.0",
      request: "DescribeFeatureType",
      typename: wfsName,
    });

    const allFields = parseFields(body);
    // 첫 번째 element는 typename 자체이므로 제외
    const fields = allFields.filter((f) => f.name !== wfsName);

    return {
      name: wfsName,
      title: meta?.title,
      abstract: meta?.abstract,
      domain: meta?.domain,
      fields,
      sample_filter_examples: [
        `attr_filter: 'sig_kor_nm:LIKE:서울%' (LIKE 검색)`,
        `bbox: '127.0,37.5,127.1,37.6' (좌하·우상 EPSG:4326)`,
      ],
    };
  },
};
