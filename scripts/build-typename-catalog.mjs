// _workspace/discovered-vworld.json에서 typename 인벤토리를 추출해
// src/catalog/wfs-typenames.json으로 변환.
// 도메인 분류는 _workspace/grouping-mapping.md의 매핑을 따름.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const data = JSON.parse(fs.readFileSync(path.join(ROOT, "_workspace/discovered-vworld.json"), "utf8"));

const DOMAIN_RULES = {
  admin: ["광역시도", "시군구", "읍면동", "리", "행정구역"],
  cadastral: ["지적", "필지", "연속지적도"],
  building: ["건물", "건축물"],
  road: ["도로", "교통", "철도", "지하철", "주차", "신호등", "보도", "차도"],
  zoning: ["도시지역", "관리지역", "농림지역", "자연환경보전", "지구", "구역", "도시계획"],
  facility: ["학교", "통학", "도서관", "박물관", "전통시장", "상권", "단지"],
  environment: ["자연공원", "수자원", "환경", "임야", "산림", "권역", "유역", "보호"],
  disaster: ["위험", "방재", "재해", "비행", "항공", "관제"],
};

function classify(title) {
  for (const [domain, kws] of Object.entries(DOMAIN_RULES)) {
    if (kws.some((kw) => title.includes(kw))) return domain;
  }
  return "other";
}

const catalog = {
  generated_at: new Date().toISOString(),
  source: "_workspace/discovered-vworld.json (WFS GetCapabilities)",
  total: data.wfs_typenames.length,
  layers: data.wfs_typenames.map((t) => ({
    name: t.name,
    title: t.title,
    abstract: t.abstract,
    domain: classify(t.title),
  })),
};

const outPath = path.join(ROOT, "src/catalog/wfs-typenames.json");
fs.writeFileSync(outPath, JSON.stringify(catalog, null, 2));
console.log(`✅ Wrote ${catalog.layers.length} typenames to ${outPath}`);
