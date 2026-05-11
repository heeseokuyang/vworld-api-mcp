// =============================================================================
// v-world API 디스커버리 스크립트 (1회용 분석 도구)
// =============================================================================
// 목적: typename·service 인벤토리를 자동 수집해 MCP 도구 그룹화 매핑에 활용
// 출력: _workspace/discovered-vworld.json
//
// 실행:
//   cd D:\Users\KEI\Desktop\vworld-api-mcp
//   node _workspace/discover-vworld.mjs
// =============================================================================

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

// ---------------------------------------------------------------------------
// 1. .env.local 로드
// ---------------------------------------------------------------------------
function loadEnv() {
  const envPath = path.join(ROOT, ".env.local");
  if (!fs.existsSync(envPath)) {
    throw new Error(".env.local not found at " + envPath);
  }
  const txt = fs.readFileSync(envPath, "utf8");
  const env = {};
  for (const line of txt.split(/\r?\n/)) {
    const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
    if (m) env[m[1]] = m[2].trim();
  }
  return env;
}

const env = loadEnv();
const KEY = env.VWORLD_API_KEY;
const DOMAIN = env.VWORLD_DOMAIN || "localhost";

if (!KEY || KEY === "여기에_키_입력") {
  console.error("❌ VWORLD_API_KEY가 .env.local에 설정되어 있지 않습니다.");
  process.exit(1);
}

console.log(`✅ Loaded env: KEY=${KEY.slice(0, 6)}...${KEY.slice(-4)} (len=${KEY.length}), DOMAIN=${DOMAIN}\n`);

// ---------------------------------------------------------------------------
// 2. 공통 fetch 헬퍼
// ---------------------------------------------------------------------------
async function fetchJson(url, label) {
  try {
    const res = await fetch(url);
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch {}
    return {
      label,
      url: url.replace(KEY, "***"),
      status: res.status,
      ok: res.ok,
      body_preview: text.slice(0, 500),
      parsed: json,
    };
  } catch (e) {
    return { label, url: url.replace(KEY, "***"), error: String(e) };
  }
}

async function fetchText(url, label) {
  try {
    const res = await fetch(url);
    const text = await res.text();
    return {
      label,
      url: url.replace(KEY, "***"),
      status: res.status,
      ok: res.ok,
      body_preview: text.slice(0, 800),
      body_full: text,
    };
  } catch (e) {
    return { label, url: url.replace(KEY, "***"), error: String(e) };
  }
}

// ---------------------------------------------------------------------------
// 3. 검사 항목 정의
// ---------------------------------------------------------------------------

// Geocoder v2 (주소→좌표 / 좌표→주소)
const geocoderTests = [
  {
    label: "Geocoder.getCoord (도로명)",
    url: `https://api.vworld.kr/req/address?service=address&request=GetCoord&version=2.0&crs=EPSG:4326&address=${encodeURIComponent("세종특별자치시 도움5로 19")}&format=json&type=ROAD&key=${KEY}`,
  },
  {
    label: "Geocoder.getCoord (지번)",
    url: `https://api.vworld.kr/req/address?service=address&request=GetCoord&version=2.0&crs=EPSG:4326&address=${encodeURIComponent("서울특별시 종로구 세종로 1")}&format=json&type=PARCEL&key=${KEY}`,
  },
  {
    label: "Geocoder.getAddress (좌표→주소)",
    url: `https://api.vworld.kr/req/address?service=address&request=GetAddress&version=2.0&crs=EPSG:4326&point=${encodeURIComponent("127.425,36.480")}&format=json&type=BOTH&key=${KEY}`,
  },
];

// Search v2 (4 type)
const searchTests = [
  {
    label: "Search.PLACE",
    url: `https://api.vworld.kr/req/search?service=search&request=search&version=2.0&type=PLACE&query=${encodeURIComponent("국토교통부")}&format=json&size=3&page=1&key=${KEY}`,
  },
  {
    label: "Search.ADDRESS (ROAD)",
    url: `https://api.vworld.kr/req/search?service=search&request=search&version=2.0&type=ADDRESS&category=ROAD&query=${encodeURIComponent("세종 도움5로 19")}&format=json&size=3&page=1&key=${KEY}`,
  },
  {
    label: "Search.ADDRESS (PARCEL)",
    url: `https://api.vworld.kr/req/search?service=search&request=search&version=2.0&type=ADDRESS&category=PARCEL&query=${encodeURIComponent("세종특별자치시 어진동")}&format=json&size=3&page=1&key=${KEY}`,
  },
  {
    label: "Search.DISTRICT",
    url: `https://api.vworld.kr/req/search?service=search&request=search&version=2.0&type=DISTRICT&query=${encodeURIComponent("세종시")}&format=json&size=3&page=1&key=${KEY}`,
  },
];

// WFS GetCapabilities (golden source for typename inventory)
const wfsCapabilitiesUrl = `https://api.vworld.kr/req/wfs?key=${KEY}&domain=${encodeURIComponent(DOMAIN)}&service=WFS&version=2.0.0&request=GetCapabilities`;
const wfsCapabilitiesUrlV1 = `https://api.vworld.kr/req/wfs?key=${KEY}&domain=${encodeURIComponent(DOMAIN)}&service=WFS&version=1.1.0&request=GetCapabilities`;

// 2D Data API 알려진 typename 검증 (각 1회 GetFeature 호출)
const dataTypenameTests = [
  "LP_PA_CBND_BUBUN",   // 연속지적도
  "LT_C_ADSIDO",         // 시도
  "LT_C_ADSIGG",         // 시군구
  "LT_C_ADEMD",          // 읍면동
  "AOT_BUILDING",        // 건물
  "LT_C_UQ111",          // 도시지역
  "LT_C_UQ112",          // 관리지역
  "LT_C_UQ113",          // 농림지역
  "LT_C_UQ114",          // 자연환경보전지역
  "LT_C_LHBLBL",         // 도로명건물
];

// 국가중점데이터 (NED) 알려진 service 검증
const nedServiceTests = [
  "getIndvdLandPriceAttr",      // 개별공시지가
  "getIndvdHousePriceAttr",     // 개별주택가격
  "getApartHousePriceAttr",     // 공동주택가격
  "getLandCharacteristics",     // 토지특성정보
  "getLandUsePlanAttr",         // 토지이용계획
  "getRealEstateTradePriceAttr",// 부동산실거래가
  "getBuildingUseService",      // 용도별건물정보
  "getBldRgst",                 // 건축물대장
  "getBuildingHo",              // 건축물 호수
  "getBuildingTitle",           // 건축물 표제부
  "getLandForestInfo",          // 토지임야정보
  "getLandShapeInfo",           // 토지형상정보
];

// ---------------------------------------------------------------------------
// 4. 실행
// ---------------------------------------------------------------------------

const result = {
  meta: {
    generated_at: new Date().toISOString(),
    api_key_redacted: `${KEY.slice(0, 6)}...${KEY.slice(-4)}`,
    domain: DOMAIN,
  },
  geocoder: [],
  search: [],
  wfs_capabilities: null,
  wfs_typenames: [],
  data_typename_tests: [],
  ned_service_tests: [],
  summary: {},
};

console.log("━━━ Geocoder API ━━━");
for (const t of geocoderTests) {
  const r = await fetchJson(t.url, t.label);
  console.log(`  [${r.status ?? "ERR"}] ${t.label}`);
  result.geocoder.push(r);
}

console.log("\n━━━ Search API ━━━");
for (const t of searchTests) {
  const r = await fetchJson(t.url, t.label);
  console.log(`  [${r.status ?? "ERR"}] ${t.label}`);
  result.search.push(r);
}

console.log("\n━━━ WFS GetCapabilities (typename 인벤토리 수집) ━━━");
let wfsResp = await fetchText(wfsCapabilitiesUrl, "WFS GetCapabilities v2.0.0");
console.log(`  [${wfsResp.status ?? "ERR"}] v2.0.0 — body length: ${(wfsResp.body_full || "").length}`);
if (!wfsResp.ok || !(wfsResp.body_full || "").includes("FeatureType")) {
  console.log("  v2.0.0 실패 → v1.1.0 재시도");
  wfsResp = await fetchText(wfsCapabilitiesUrlV1, "WFS GetCapabilities v1.1.0");
  console.log(`  [${wfsResp.status ?? "ERR"}] v1.1.0 — body length: ${(wfsResp.body_full || "").length}`);
}
result.wfs_capabilities = {
  label: wfsResp.label,
  url: wfsResp.url,
  status: wfsResp.status,
  ok: wfsResp.ok,
  body_preview: wfsResp.body_preview,
};

// FeatureType 추출 (regex)
if (wfsResp.body_full) {
  const featureBlocks = wfsResp.body_full.match(/<FeatureType[\s\S]*?<\/FeatureType>/g) || [];
  for (const block of featureBlocks) {
    const name = (block.match(/<Name>(.*?)<\/Name>/) || [])[1];
    const title = (block.match(/<Title>(.*?)<\/Title>/) || [])[1];
    const abstract = (block.match(/<Abstract>([\s\S]*?)<\/Abstract>/) || [])[1];
    if (name) {
      result.wfs_typenames.push({ name: name.trim(), title: (title || "").trim(), abstract: (abstract || "").trim().slice(0, 200) });
    }
  }
  console.log(`  ✅ FeatureType 추출: ${result.wfs_typenames.length}개`);
}

// 만약 WFS에서 typename을 못 가져왔으면 검색 API의 데이터 list 시도
if (result.wfs_typenames.length === 0) {
  console.log("  ⚠️  WFS GetCapabilities로 typename을 가져오지 못함. 알려진 typename 검증으로 대체.");
}

console.log("\n━━━ 2D Data API typename 검증 ━━━");
for (const tn of dataTypenameTests) {
  const url = `https://api.vworld.kr/req/data?service=data&request=GetFeature&data=${tn}&version=2.0&key=${KEY}&domain=${encodeURIComponent(DOMAIN)}&format=json&size=1&page=1&geomFilter=BOX(126.97,37.55,127.0,37.58)`;
  const r = await fetchJson(url, `2DData.${tn}`);
  const accessible = r.ok && r.body_preview && !r.body_preview.includes("INVALID_KEY") && !r.body_preview.includes("ERROR");
  console.log(`  [${r.status ?? "ERR"}] ${tn} ${accessible ? "✅" : "⚠️"}`);
  result.data_typename_tests.push({ typename: tn, ...r, accessible });
}

console.log("\n━━━ 국가중점데이터(NED) 서비스 검증 ━━━");
// 일반 PNU(서울 종로구 세종로 1번지 추정값으로 시도)
const samplePnu = "1111017700100010000";
for (const svc of nedServiceTests) {
  const url = `https://api.vworld.kr/ned/data/${svc}?key=${KEY}&domain=${encodeURIComponent(DOMAIN)}&format=json&numOfRows=1&pageNo=1&pnu=${samplePnu}`;
  const r = await fetchJson(url, `NED.${svc}`);
  const accessible = r.ok && r.body_preview && !r.body_preview.includes("INVALID_KEY") && !r.body_preview.toLowerCase().includes("not found") && !r.body_preview.includes("error");
  console.log(`  [${r.status ?? "ERR"}] ${svc} ${accessible ? "✅" : "⚠️"}`);
  result.ned_service_tests.push({ service: svc, ...r, accessible });
}

// ---------------------------------------------------------------------------
// 5. 요약
// ---------------------------------------------------------------------------
result.summary = {
  geocoder_ok: result.geocoder.filter((x) => x.ok).length,
  geocoder_total: result.geocoder.length,
  search_ok: result.search.filter((x) => x.ok).length,
  search_total: result.search.length,
  wfs_capabilities_ok: result.wfs_capabilities?.ok || false,
  wfs_typenames_count: result.wfs_typenames.length,
  data_typename_accessible: result.data_typename_tests.filter((x) => x.accessible).length,
  data_typename_total: result.data_typename_tests.length,
  ned_service_accessible: result.ned_service_tests.filter((x) => x.accessible).length,
  ned_service_total: result.ned_service_tests.length,
};

// ---------------------------------------------------------------------------
// 6. 저장
// ---------------------------------------------------------------------------
const outPath = path.join(ROOT, "_workspace", "discovered-vworld.json");
fs.writeFileSync(outPath, JSON.stringify(result, null, 2), "utf8");

console.log("\n━━━ 요약 ━━━");
console.log(JSON.stringify(result.summary, null, 2));
console.log(`\n📁 결과 저장: ${outPath}`);
