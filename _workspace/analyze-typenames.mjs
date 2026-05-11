// =============================================================================
// 177개 WFS typename을 8개 도메인 그룹에 자동 매핑
// =============================================================================

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const data = JSON.parse(fs.readFileSync(path.join(ROOT, "_workspace/discovered-vworld.json"), "utf8"));

// ---------------------------------------------------------------------------
// 그룹화 규칙 (제목 키워드 기반)
// ---------------------------------------------------------------------------
const GROUPS = [
  {
    id: "admin_boundary",
    tool: "vworld_admin_boundary",
    label: "행정구역 경계",
    keywords: ["광역시도", "시군구", "읍면동", "행정동", "법정동", "행정경계", "도로명주소", "행정구역"],
    name_patterns: [/adsido/, /adsigg/, /ademd/, /admdong/],
  },
  {
    id: "cadastral",
    tool: "vworld_cadastral",
    label: "지적·필지",
    keywords: ["지적", "필지", "연속지적도", "토지경계", "임야"],
    name_patterns: [/cbnd/, /pa_cbnd/, /lp_pa/],
  },
  {
    id: "building",
    tool: "vworld_building_geom",
    label: "건물·건축물 형상",
    keywords: ["건물", "건축물", "도로명건물"],
    name_patterns: [/aot_building/, /building/, /lhblbl/, /bldg/],
  },
  {
    id: "road_traffic",
    tool: "vworld_road_geom",
    label: "도로·교통",
    keywords: ["도로", "교통", "철도", "지하철", "정거장", "주차장", "차도", "교차로", "신호등", "교통노드", "등산로", "철도노선"],
    name_patterns: [/moctnode/, /trafficlight/, /road/, /traffic/, /drivewaysection/, /climb/, /frstclimb/, /climball/, /sub/, /way/],
  },
  {
    id: "zoning",
    tool: "vworld_zoning",
    label: "용도지역지구",
    keywords: ["도시지역", "관리지역", "농림지역", "자연환경보전지역", "용도지구", "경관지구", "고도지구", "방화지구", "방재지구", "보호지구", "도시계획", "지구", "구역", "용도제한"],
    name_patterns: [/_uq11[1-9]/, /_uq1[2-9]/, /_uq[2-9]/, /_uq130/, /upisuq/, /up\d/],
  },
  {
    id: "facility",
    tool: "vworld_facility",
    label: "시설 (학교·공공·문화)",
    keywords: ["학교", "초등학교", "중학교", "고등학교", "대학교", "통학구역", "학교군", "체육", "도서관", "박물관", "병원", "전통시장", "상권", "사업지구", "단지"],
    name_patterns: [/sch/, /desch/, /dmsch/, /tradsijang/, /mainbiz/, /lhzone/, /damyoj/],
  },
  {
    id: "environment",
    tool: "vworld_environment",
    label: "자연·환경·수자원",
    keywords: ["자연공원", "도립자연공원", "국립공원", "수자원", "하천", "호수", "환경", "대기", "수질", "생태", "임야", "산림", "권역", "유역"],
    name_patterns: [/wgisnpdo/, /um30/, /wkmbbsn/],
  },
  {
    id: "disaster",
    tool: "vworld_disaster_zone",
    label: "재난·방재·항공",
    keywords: ["위험", "방재", "방화", "재해", "재난", "위험구역", "위험지구", "비행", "항공", "관제", "시계비행", "비행정보", "이착륙장"],
    name_patterns: [/up201/, /aist/, /ais/, /firc/, /aisdng/, /aisfld/, /aisvfr/],
  },
];

// ---------------------------------------------------------------------------
// 분류 함수
// ---------------------------------------------------------------------------
function classify(typename) {
  const name = typename.name.toLowerCase();
  const title = typename.title || "";
  const matches = [];

  for (const g of GROUPS) {
    let score = 0;
    let reason = [];
    for (const kw of g.keywords) {
      if (title.includes(kw)) {
        score += 10;
        reason.push(`title="${kw}"`);
      }
    }
    for (const pat of g.name_patterns) {
      if (pat.test(name)) {
        score += 5;
        reason.push(`name~/${pat.source}/`);
      }
    }
    if (score > 0) matches.push({ group: g.id, label: g.label, tool: g.tool, score, reason });
  }

  matches.sort((a, b) => b.score - a.score);
  return matches;
}

// ---------------------------------------------------------------------------
// 분류 실행
// ---------------------------------------------------------------------------
const buckets = {};
const unclassified = [];
const ambiguous = [];

for (const tn of data.wfs_typenames) {
  const matches = classify(tn);
  if (matches.length === 0) {
    unclassified.push(tn);
    continue;
  }
  const top = matches[0];
  const second = matches[1];
  // 동점이거나 차이 5 이하면 ambiguous
  if (second && top.score - second.score <= 5) {
    ambiguous.push({ ...tn, candidates: matches.slice(0, 3) });
  }
  if (!buckets[top.group]) {
    buckets[top.group] = { tool: top.tool, label: top.label, items: [] };
  }
  buckets[top.group].items.push({ name: tn.name, title: tn.title, score: top.score });
}

// ---------------------------------------------------------------------------
// 보고서 생성
// ---------------------------------------------------------------------------
let md = "# v-world typename → MCP 도구 그룹 매핑 보고서\n\n";
md += `**생성:** ${new Date().toISOString()}\n`;
md += `**총 typename:** ${data.wfs_typenames.length}개 (WFS GetCapabilities 자동 수집)\n\n`;

md += "## 📊 요약\n\n";
md += `| 그룹 | 도구 | 항목 수 |\n|---|---|---|\n`;
for (const g of GROUPS) {
  const b = buckets[g.id];
  md += `| ${g.label} | \`${g.tool}\` | ${b ? b.items.length : 0} |\n`;
}
md += `| **미분류** | — | ${unclassified.length} |\n`;
md += `| **애매(2개 이상 후보)** | — | ${ambiguous.length} |\n\n`;

md += "## 📋 그룹별 typename 상세\n\n";
for (const g of GROUPS) {
  const b = buckets[g.id];
  md += `### ${g.label} (${g.tool}) — ${b ? b.items.length : 0}개\n\n`;
  if (b && b.items.length) {
    md += "| typename | title |\n|---|---|\n";
    for (const it of b.items) {
      md += `| \`${it.name}\` | ${it.title} |\n`;
    }
  } else {
    md += "_없음_\n";
  }
  md += "\n";
}

md += "## ⚠️ 미분류 typename\n\n";
if (unclassified.length === 0) {
  md += "_없음_\n\n";
} else {
  md += "| typename | title |\n|---|---|\n";
  for (const tn of unclassified) {
    md += `| \`${tn.name}\` | ${tn.title} |\n`;
  }
  md += "\n";
}

md += "## ⚠️ 애매한 typename (2개 이상 후보)\n\n";
if (ambiguous.length === 0) {
  md += "_없음_\n\n";
} else {
  md += "| typename | title | 후보 |\n|---|---|---|\n";
  for (const a of ambiguous) {
    const cands = a.candidates.map((c) => `${c.label}(${c.score})`).join(", ");
    md += `| \`${a.name}\` | ${a.title} | ${cands} |\n`;
  }
  md += "\n";
}

// 국가중점데이터 그룹 매핑 (NED)
md += "## 🟢 국가중점데이터(NED) 서비스 매핑\n\n";
const NED_GROUPS = {
  vworld_land_info: ["getLandCharacteristics", "getLandForestInfo", "getLandShapeInfo"],
  vworld_real_estate_price: ["getIndvdLandPriceAttr", "getIndvdHousePriceAttr", "getApartHousePriceAttr", "getRealEstateTradePriceAttr"],
  vworld_building_info: ["getBuildingUseService", "getBldRgst", "getBuildingHo", "getBuildingTitle"],
  vworld_land_use_plan: ["getLandUsePlanAttr"],
};
md += "| 도구 | 서비스 |\n|---|---|\n";
for (const [tool, svcs] of Object.entries(NED_GROUPS)) {
  md += `| \`${tool}\` | ${svcs.map((s) => `\`${s}\``).join(", ")} |\n`;
}
md += "\n";

// 메타·검증
md += "## 🔍 검증된 API\n\n";
md += `- **Geocoder:** ${data.summary.geocoder_ok}/${data.summary.geocoder_total} OK\n`;
md += `- **Search:** ${data.summary.search_ok}/${data.summary.search_total} OK\n`;
md += `- **WFS GetCapabilities:** ${data.summary.wfs_capabilities_ok ? "✅" : "❌"} (${data.summary.wfs_typenames_count}개 typename)\n`;
md += `- **NED 서비스:** ${data.summary.ned_service_accessible}/${data.summary.ned_service_total} 접근 가능\n\n`;

md += "## 💡 발견된 이슈\n\n";
md += "1. **WFS와 2D Data API의 case 불일치** — WFS는 lowercase(`lt_c_adsido`), 2D Data는 일부만 uppercase 작동(`LT_C_UQ111` OK, `LT_C_ADSIDO` REJECT)\n";
md += "   → MCP 구현 시 client.ts에서 자동 case 정규화 필요\n";
md += "2. **WFS typename 수가 문서(158)보다 많음(177)** — 최신 데이터셋 반영\n";
md += "3. **NED 12개 서비스 모두 일반 키로 접근 가능** — 별도 신청 불요 (사용자 키는 충분한 권한)\n";

const outPath = path.join(ROOT, "_workspace/grouping-mapping.md");
fs.writeFileSync(outPath, md, "utf8");

console.log("\n=== 분류 결과 요약 ===");
for (const g of GROUPS) {
  const b = buckets[g.id];
  console.log(`  ${g.label}: ${b ? b.items.length : 0}개`);
}
console.log(`  미분류: ${unclassified.length}개`);
console.log(`  애매: ${ambiguous.length}개`);
console.log(`\n📁 보고서: ${outPath}`);
