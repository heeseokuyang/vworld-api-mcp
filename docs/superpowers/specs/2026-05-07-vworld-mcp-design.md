# vworld-api-mcp 설계 문서

**작성일:** 2026-05-07
**상태:** 설계 단계 (사용자 검토 대기)
**작성자:** brainstorming 세션 (assembly-orchestrator)

---

## 1. 개요

### 1.1 목적
v-world(국토교통부 공간정보 오픈플랫폼)의 OpenAPI를 Model Context Protocol(MCP)로 노출해, LLM 클라이언트(Claude Desktop·Claude Code·기타 MCP 호환 클라이언트)가 자연어로 한국 공간정보를 조회·분석할 수 있게 한다.

### 1.2 범위
v-world의 16개 공식 API 카테고리 중 **텍스트 응답이 가능한 5개 카테고리만 포함**한다.

| 포함 | 응답 형식 | MCP 적합성 |
|---|---|---|
| Geocoder API | JSON | ⭐⭐⭐⭐⭐ |
| 검색 API | JSON | ⭐⭐⭐⭐⭐ |
| WMS/WFS API (WFS만) | GeoJSON | ⭐⭐⭐⭐⭐ |
| 2D데이터 API | JSON | ⭐⭐⭐⭐ |
| 국가중점데이터 API (NED) | JSON | ⭐⭐⭐⭐⭐ |

| 제외 | 이유 |
|---|---|
| 2D지도 / 3D지도 / 3D분석·시뮬레이션 API | 브라우저·WebGL 렌더링 전용 |
| WMTS / TMS / 배경지도 / 백터지도 API | 타일 이미지(PNG) 응답 |
| StaticMap / 범례이미지 API | 이미지 응답 |
| WMS (WMS/WFS 묶음 중 WMS) | 이미지 응답 |
| 2D모바일 / 3D모바일 / 3D데스크톱 API | 클라이언트 SDK |

### 1.3 비목표 (Non-goals)
- 지도 타일·이미지 렌더링 (LLM 활용 부적합)
- v-world 외부 데이터 통합 (다른 공공데이터 포털 API)
- 클라이언트 SDK 기능 (지도 컨트롤·시각화)

---

## 2. 핵심 설계 결정

### 2.1 아키텍처: 하이브리드 (B안)

조사 결과 **Anthropic 공식 가이드 + GeoServer MCP 선례 + WFS 표준**이 모두 일치하는 패턴:

```
Layer 1 — 항상 로드 (~6 도구)
  ├─ 자주 쓰는 변환 함수 (geocode, reverse_geocode, search)
  └─ WFS 카탈로그 + 통합 query (list_layers, describe_layer, query_features)

Layer 2 — defer-loaded (~12 도구)
  └─ NED 12 서비스 (이질적 스키마, 특정 use case만)
```

### 2.2 결정 근거

| 근거 | 출처 |
|---|---|
| "More tools don't always lead to better outcomes" | [Anthropic — Writing tools for agents](https://www.anthropic.com/engineering/writing-tools-for-agents) |
| Tool Search Tool 적용 시 토큰 95% 절감, 정확도 49→74% (Opus 4) | [Anthropic — Advanced tool use](https://www.anthropic.com/engineering/advanced-tool-use) |
| WFS 표준은 GetCapabilities/DescribeFeatureType/GetFeature 3-step 패턴 | OGC WFS 1.1.0 / 2.0.0 표준 |
| GeoServer MCP는 177 레이어를 1개 `query_features`로 통합 | [GeoServer MCP](https://github.com/mahdin75/geoserver-mcp) |
| MCP-Bench: 100+ distractor 도구 추가 시 "의미상 비슷하지만 잘못된 도구" 자주 선택 | Accenture Research |
| 사용자의 lofin-api-mcp가 Two-Step Retrieval로 검증됨 (146 API → 3 도구) | 사용자 검증 사례 |

### 2.3 프로필 시스템 (필수)

`MCP_PROFILE` 환경변수로 사용자가 도구 노출 범위를 선택:

| 프로필 | 도구 수 | 용도 |
|---|---|---|
| `lite` | 3 | lofin 스타일 (guide/search/query) |
| `standard` ✅ 기본 | 6 always + 12 defer | B안 하이브리드 |
| `full` | 18 (모두 always) | 모든 도구 직접 노출 |
| `realestate` | 6 + NED 4개 always | 부동산 분석 특화 |
| (custom) | 사용자 정의 | `MCP_TOOLS_ALWAYS=...` 직접 지정 |

### 2.4 Phase 0 검증 결과 (이미 완료)

`_workspace/discovered-vworld.json` 자동 수집 결과:

| 항목 | 결과 |
|---|---|
| Geocoder API | 3/3 검증 OK |
| 검색 API (4 type) | 4/4 검증 OK |
| WFS GetCapabilities | ✅ 177개 typename 자동 수집 |
| 2D Data API typename | uppercase/lowercase case 불일치 발견 |
| NED 서비스 | 12/12 모두 일반 키로 접근 가능 |

---

## 3. 도구 카탈로그

### 3.1 Layer 1 — 항상 로드 (6 도구)

#### `vworld_list_layers`
- **용도:** WFS 레이어·NED 서비스 카탈로그 검색 (디스커버리)
- **파라미터:** `keyword?`, `domain?` (admin/cadastral/building/road/zoning/facility/environment/disaster/ned)
- **응답:** `[{name, title, abstract, domain, geometry_type, params_hint}]`
- **MCP 가치:** 모든 워크플로의 첫 호출

#### `vworld_describe_layer`
- **용도:** 특정 레이어/서비스의 스키마·필드·예시 반환
- **파라미터:** `layer_or_service: string`
- **응답:** `{name, fields: [{name, type, description}], srs, sample_filter, params}`
- **MCP 가치:** query_features 호출 전 스키마 확인

#### `vworld_query_features`
- **용도:** WFS 통합 조회 (177 레이어 → 1 도구)
- **파라미터:** `layer: string`, `bbox?`, `cql_filter?`, `attr_filter?`, `max_features?`, `srs?`(default EPSG:4326), `output_format?`(default GeoJSON)
- **응답:** GeoJSON FeatureCollection
- **구현 메모:** WFS는 lowercase typename, 2D Data API는 mixed case → client.ts에서 자동 정규화

#### `vworld_geocode`
- **용도:** 주소 → 좌표 (forward geocoding)
- **파라미터:** `address: string`, `type?`("ROAD" | "PARCEL" | "BOTH"), `crs?`(default EPSG:4326), `refine?`
- **응답:** `{x, y, refined_address, type, level}`
- **MCP 가치:** 가장 자주 쓰이는 변환

#### `vworld_reverse_geocode`
- **용도:** 좌표 → 주소 (reverse geocoding)
- **파라미터:** `lon: number`, `lat: number`, `crs?`, `type?`
- **응답:** `{address_road, address_parcel, district}`
- **MCP 가치:** 위치 기반 분석의 마무리

#### `vworld_search`
- **용도:** 통합 검색 (장소·주소·행정구역·도로 4 type)
- **파라미터:** `query: string`, `type: "PLACE" | "ADDRESS" | "DISTRICT" | "ROAD"`, `category?`, `size?`(1~1000), `page?`
- **응답:** `{total, items: [{title, address, category, point}]}`
- **MCP 가치:** 자연어 입력 처리의 입구

### 3.2 Layer 2 — defer-loaded (12 도구)

NED 서비스는 각자 입력·출력 스키마가 다르므로 통합 도구로 묶지 않고 개별 wrapper로 노출. 단 `defer_loading: true`로 평소엔 LLM 컨텍스트에 포함하지 않음.

| # | 도구 | NED 서비스 | 주요 입력 |
|---|---|---|---|
| 1 | `vworld_get_land_price` | getIndvdLandPriceAttr | pnu, year |
| 2 | `vworld_get_house_price` | getIndvdHousePriceAttr | pnu, year |
| 3 | `vworld_get_apartment_price` | getApartHousePriceAttr | pnu, year |
| 4 | `vworld_get_real_estate_trade` | getRealEstateTradePriceAttr | region_code, period, deal_type |
| 5 | `vworld_get_land_characteristics` | getLandCharacteristics | pnu |
| 6 | `vworld_get_land_use_plan` | getLandUsePlanAttr | pnu |
| 7 | `vworld_get_building_use` | getBuildingUseService | pnu |
| 8 | `vworld_get_building_ledger` | getBldRgst | pnu |
| 9 | `vworld_get_building_ho` | getBuildingHo | pnu |
| 10 | `vworld_get_building_title` | getBuildingTitle | pnu |
| 11 | `vworld_get_land_forest_info` | getLandForestInfo | pnu |
| 12 | `vworld_get_land_shape_info` | getLandShapeInfo | pnu |

### 3.3 도구 분류 메타 규칙

```typescript
// src/tools/registry.ts
export const TOOL_REGISTRY = {
  always_loaded: ["vworld_list_layers", "vworld_describe_layer",
                  "vworld_query_features", "vworld_geocode",
                  "vworld_reverse_geocode", "vworld_search"],
  defer_loaded: ["vworld_get_land_price", /* ... NED 12개 */],
};
```

**규칙:**
- 한 도구는 정확히 한 layer에 소속
- 프로필 변경 시 layer 재배치는 `TOOL_REGISTRY` 한 곳만 수정
- 도구 코드 자체엔 layer 정보 없음 (관심사 분리)

---

## 4. API 클라이언트 설계

### 4.1 공통 파라미터 자동 주입 (`src/api/client.ts`)

모든 v-world 호출에 자동으로 추가:
- `key` ← `process.env.VWORLD_API_KEY`
- `domain` ← `process.env.VWORLD_DOMAIN`
- `format=json` (기본값)
- `errorformat=json`

도구 코드는 도메인 파라미터(address, layer 등)만 신경.

### 4.2 엔드포인트 매핑

| API | Base URL |
|---|---|
| Geocoder v2 | `https://api.vworld.kr/req/address` |
| 검색 v2 | `https://api.vworld.kr/req/search` |
| WFS v2 | `https://api.vworld.kr/req/wfs` |
| 2D Data v2 | `https://api.vworld.kr/req/data` |
| NED | `https://api.vworld.kr/ned/data/{serviceName}` |

### 4.3 Case 정규화

WFS는 lowercase typename, 2D Data는 mixed case 불일치 발견(Phase 0).

**전략:** 사용자 입력 → 정규화 캐시 조회 → 미스이면 endpoint별 시도 + 캐시 저장.

```typescript
// src/api/case-normalizer.ts
const caseCache = new Map<string, { wfs: string; data: string }>();

async function normalizeForEndpoint(typename: string, endpoint: "wfs" | "data") {
  const cached = caseCache.get(typename);
  if (cached) return cached[endpoint];

  // WFS는 항상 lowercase로 시도
  if (endpoint === "wfs") return typename.toLowerCase();

  // 2D Data는 원본 → 실패하면 lowercase → 실패하면 uppercase 순서로 시도
  // 한 번 성공한 case를 캐시에 저장
  for (const candidate of [typename, typename.toLowerCase(), typename.toUpperCase()]) {
    if (await tryGetFeature(candidate)) {
      caseCache.set(typename, { wfs: typename.toLowerCase(), data: candidate });
      return candidate;
    }
  }
  throw new Error(`No valid case for typename: ${typename}`);
}
```

**Phase 0 검증 결과로 알려진 매핑** (`src/catalog/case-overrides.json`):
- `LP_PA_CBND_BUBUN`: WFS=`lp_pa_cbnd_bubun`, 2D Data=`LP_PA_CBND_BUBUN` (uppercase OK)
- `LT_C_UQ111`~`LT_C_UQ114`: WFS=lowercase, 2D Data=uppercase OK
- `LT_C_ADSIDO`/`LT_C_ADSIGG`/`LT_C_ADEMD`/`AOT_BUILDING`/`LT_C_LHBLBL`: 2D Data uppercase REJECT → WFS endpoint 사용 강제

### 4.4 에러 처리

v-world 에러 응답:
```json
{"response": {"status": "ERROR", "error": {"code": "...", "text": "..."}}}
{"response": {"status": "NOT_FOUND", ...}}
```

→ `client.ts`에서 표준화된 에러 객체로 변환:
- `INVALID_KEY` → 401
- `INVALID_RANGE` → 400 (typename 오류)
- `NOT_FOUND` → 404 (해당 영역에 데이터 없음)
- 기타 → 500

### 4.5 Rate Limiting

- Geocoder: 일 40,000건
- 일반: 일 30,000건 추정
- → `src/api/rate-limiter.ts`로 클라이언트 측 추적 + 경고

---

## 5. 프로필 시스템 (`src/config.ts`)

### 5.1 프로필 정의

```typescript
export const PROFILES: Record<string, ProfileConfig> = {
  lite: {
    always_loaded: ["vworld_guide", "vworld_search_catalog", "vworld_query_any"],
    defer_loaded: [],
    description: "lofin-style 3-tool catalog pattern",
  },
  standard: {
    always_loaded: [...LAYER_1_TOOLS],
    defer_loaded: [...LAYER_2_TOOLS],
    description: "Hybrid catalog + frequent tools (default)",
  },
  full: {
    always_loaded: [...LAYER_1_TOOLS, ...LAYER_2_TOOLS],
    defer_loaded: [],
    description: "All tools always loaded",
  },
  realestate: {
    always_loaded: [...LAYER_1_TOOLS,
      "vworld_get_land_price",
      "vworld_get_real_estate_trade",
      "vworld_get_building_ledger",
      "vworld_get_land_use_plan"],
    defer_loaded: [
      "vworld_get_house_price",
      "vworld_get_apartment_price",
      "vworld_get_land_characteristics",
      "vworld_get_building_use",
      "vworld_get_building_ho",
      "vworld_get_building_title",
      "vworld_get_land_forest_info",
      "vworld_get_land_shape_info",
    ],
    description: "Real estate analysis profile",
  },
};
```

### 5.2 프로필 선택 로직

```typescript
const profile = process.env.MCP_PROFILE || "standard";
// 또는 사용자 정의:
const customAlways = process.env.MCP_TOOLS_ALWAYS?.split(",");
```

---

## 6. 환경 변수

### 6.1 `.env.local` 스키마

```bash
# 필수
VWORLD_API_KEY=...                    # v-world 인증키 (UUID)
VWORLD_DOMAIN=localhost               # 인증키 발급 시 등록한 도메인

# 선택
MCP_PROFILE=standard                  # lite | standard | full | realestate (default: standard)

# 커스텀 프로필 (지정 시 MCP_PROFILE 값을 무시함)
MCP_TOOLS_ALWAYS=vworld_geocode,vworld_search   # 쉼표 구분 도구 목록
MCP_TOOLS_DEFER=vworld_get_land_price,...       # 명시된 것만 defer
                                                  # 둘 다 미지정인 도구는 등록 자체 안 됨

VWORLD_CACHE_TTL=3600                 # 응답 캐시 TTL (초, 0=비활성, default: 3600)
LOG_LEVEL=info                        # debug | info | warn | error (default: info)
```

**프로필 결정 로직 (`src/config.ts`):**
1. `MCP_TOOLS_ALWAYS` 또는 `MCP_TOOLS_DEFER` 둘 중 하나라도 있으면 → 커스텀 모드
2. 둘 다 없으면 → `MCP_PROFILE`(default `standard`) 사용
3. 커스텀 모드에서 명시되지 않은 도구는 등록되지 않음 (LLM 컨텍스트에 노출 X)

### 6.2 보안

- `.env.local`은 `.gitignore`로 커밋 차단
- 키 노출 방지: 로그·에러 메시지에 `***` 마스킹

---

## 7. 디렉토리 구조

```
vworld-api-mcp/
├─ src/
│  ├─ index.ts                  # MCP 서버 엔트리
│  ├─ server.ts                 # MCP 서버 설정
│  ├─ config.ts                 # 환경변수·프로필
│  ├─ api/
│  │  ├─ client.ts              # 공통 fetch + 인증·에러·캐시
│  │  ├─ endpoints.ts           # API URL 매핑
│  │  ├─ case-normalizer.ts     # typename case 정규화
│  │  └─ rate-limiter.ts
│  ├─ tools/
│  │  ├─ registry.ts            # TOOL_REGISTRY 분류
│  │  ├─ index.ts               # registerAllTools(server, profile)
│  │  ├─ catalog/               # Layer 1: list/describe/query
│  │  │  ├─ list-layers.ts
│  │  │  ├─ describe-layer.ts
│  │  │  └─ query-features.ts
│  │  ├─ geocoding/             # Layer 1: geocode/reverse/search
│  │  │  ├─ geocode.ts
│  │  │  ├─ reverse-geocode.ts
│  │  │  └─ search.ts
│  │  └─ ned/                   # Layer 2: NED 12개
│  │     ├─ get-land-price.ts
│  │     ├─ get-building-ledger.ts
│  │     └─ ...
│  ├─ catalog/
│  │  └─ wfs-typenames.json     # 177 typename 정적 카탈로그 (캐시)
│  └─ types/
│     └─ vworld.d.ts            # v-world API 응답 타입
├─ tests/
│  ├─ tools/
│  ├─ api/
│  └─ fixtures/                 # 실제 v-world 응답 샘플
├─ docs/
│  ├─ superpowers/specs/        # 본 문서 위치
│  ├─ tool-mapping.md           # 도구 → API 매핑 표
│  └─ profiles.md               # 프로필 가이드
├─ scripts/
│  └─ refresh-typenames.ts      # WFS GetCapabilities 재수집
├─ _workspace/                  # 분석 산출물 (커밋 안 됨)
│  ├─ discover-vworld.mjs
│  ├─ discovered-vworld.json
│  ├─ analyze-typenames.mjs
│  └─ grouping-mapping.md
├─ package.json
├─ tsconfig.json
├─ vitest.config.ts
├─ .env.local.example
├─ .gitignore
├─ README.md
└─ LICENSE
```

---

## 8. 단계별 출시 계획

### v0.1 — MVP (1.5~2주)

**목표:** Layer 1 6도구 + 프로필 시스템 골격 + 기본 NED 4개 (defer-loaded)

**포함:**
- ✅ Layer 1 도구 6개 모두
- ✅ Layer 2 NED 4개 (`get_land_price`, `get_real_estate_trade`, `get_building_ledger`, `get_land_use_plan`)
- ✅ 프로필 시스템 (lite/standard/full)
- ✅ client.ts 공통 인증·에러·case 정규화
- ✅ Rate limiter
- ✅ 통합 테스트 (실제 v-world API 호출)
- ✅ README + 사용 예시

**제외:**
- 나머지 NED 8개 (v0.2)
- 커스텀 프로필 검증
- 캐시 (v0.2)

### v0.2 — 확장 (+2~3일)

**목표:** NED 풀세트 + 캐시 + realestate 프로필

**포함:**
- Layer 2 NED 8개 추가 (총 12개)
- `realestate` 프로필
- 응답 캐시 (`VWORLD_CACHE_TTL`)
- 호출 로깅 (`mcp-logger.ts`)

### v0.3 — 안정화 + 자동화 (+2~3일)

**목표:** 사용 패턴 분석 + 자동 재배치 가이드

**포함:**
- WFS GetCapabilities 자동 갱신 스크립트 (월 1회)
- 사용 통계 분석 도구
- 커스텀 프로필 가이드
- 보안 검토
- npm publish

---

## 9. 동작 시나리오 (검증용)

### 시나리오 1: 단순 지오코딩
```
사용자: "세종시 도움5로 19 좌표 알려줘"
LLM:    vworld_geocode(address="세종시 도움5로 19", type="ROAD")
응답:   {x: 127.2587, y: 36.5037, refined_address: "..."}
```
**호출 수:** 1 / **로드된 도구:** Layer 1 6개

### 시나리오 2: WFS 데이터 조회
```
사용자: "세종시 행정구역 경계 GeoJSON 줘"
LLM-1: vworld_list_layers(keyword="행정구역")
       → [lt_c_adsido, lt_c_adsigg, lt_c_ademd]
LLM-2: vworld_query_features(layer="lt_c_adsigg",
       cql_filter="SIG_KOR_NM='세종시'")
응답:   GeoJSON FeatureCollection
```
**호출 수:** 2 / **로드된 도구:** Layer 1 6개

### 시나리오 3: 부동산 분석 (NED defer-load)
```
사용자: "강남구 역삼동 OO번지 공시지가 알려줘"
LLM-1: vworld_geocode(address="역삼동 OO") → PNU 획득
LLM-2: (NED defer 도구 자동 로드)
LLM-3: vworld_get_land_price(pnu="...", year=2025)
응답:   {price_per_m2: 12340000, year: 2025, ...}
```
**호출 수:** 2~3 / **로드된 도구:** Layer 1 6개 + NED 1~12개 (필요시)

---

## 10. 미해결 사항 (Open Decisions)

| # | 항목 | 현재 결정 | 검증 시점 |
|---|---|---|---|
| O1 | NED 12개 중 Layer 1으로 옮길 도구 | 없음 (모두 defer) | v0.2 사용 로그 분석 |
| O2 | WFS typename case 정규화 매핑 테이블 | 자동 — WFS는 lowercase, 2D Data는 시도 후 fallback | v0.1 구현 시 검증 |
| O3 | `vworld_search`의 category enum 확정 | docs/discovered-categories.json 추가 수집 필요 | v0.1 구현 전 |
| O4 | `vworld_query_features`의 `cql_filter` vs `attr_filter` 둘 다 지원? | 일단 둘 다 받고 client에서 변환 | v0.1 |
| O5 | 응답 페이지네이션 디폴트 | size=10, page=1 (v-world 기본값) | — |
| O6 | 캐시 백엔드 | 메모리 (간단) → 옵션으로 SQLite | v0.2 |
| O7 | NPM 패키지 이름 | `vworld-api-mcp` | publish 전 |

---

## 11. 위험 (Risks)

| 위험 | 가능성 | 완화책 |
|---|---|---|
| v-world API 명세 변경 | 중 | v0.3에 자동 typename 갱신 스크립트 |
| Rate limit 초과 | 낮음 | Rate-limiter + 캐시 |
| 도메인 인증 실패 (localhost 외) | 중 | README에 도메인 등록 가이드 명시 |
| MCP SDK의 `defer_loading` 미지원 | 낮음 | fallback: 프로필별 always_loaded만 등록 |
| NED 일부 서비스 인증 등급 차이 | 중 | Phase 0에서 검증 (12/12 OK 확인됨) |

---

## 12. 참고 자료

### v-world 공식
- [v-world 개발자 센터](https://www.vworld.kr/dev/v4dv_apidocs_s001.do)
- [Geocoder API 2.0 레퍼런스](https://www.vworld.kr/dev/v4dv_geocoderguide2_s001.do)
- [검색 API 2.0 레퍼런스](https://www.vworld.kr/dev/v4dv_search2_s001.do)
- [WFS API 2.0 레퍼런스](https://www.vworld.kr/dev/v4dv_wmsguide2_s001.do)
- [2D 데이터 API 2.0 레퍼런스](https://www.vworld.kr/dev/v4dv_2ddataguide2_s001.do)

### MCP 설계
- [Anthropic — Writing tools for agents](https://www.anthropic.com/engineering/writing-tools-for-agents)
- [Anthropic — Code execution with MCP](https://www.anthropic.com/engineering/code-execution-with-mcp)
- [Anthropic — Advanced tool use](https://www.anthropic.com/engineering/advanced-tool-use)

### 선례
- [GeoServer MCP Server](https://github.com/mahdin75/geoserver-mcp) — WFS 카탈로그 패턴 가장 가까운 사례
- [GitHub MCP Server](https://github.com/github/github-mcp-server) — toolset 게이팅
- [AWS MCP Servers](https://github.com/awslabs/mcp) — generic dispatch 극단
- 사용자의 lofin-api-mcp (로컬 사례) — Two-Step Retrieval 검증 사례 (3 도구로 146 API 커버)

### 학술
- MCP-Bench (Accenture Research) — "more tools → worse selection" 경험적 확증
- MCP-Atlas — 1,000 tasks / 220 tools / 도구 선택 오류 패턴 분석

---

## 13. 부록 — Phase 0 산출물

검증된 인벤토리:
- `_workspace/discovered-vworld.json` (177 typename + 12 NED 서비스)
- `_workspace/grouping-mapping.md` (자동 분류 보고서)

검증된 API:
- Geocoder: 3/3 호출 성공
- 검색: 4/4 호출 성공
- WFS GetCapabilities: 177 typename 자동 수집
- NED: 12/12 일반 키로 접근 가능

---

**다음 단계:** 사용자 검토 → writing-plans 스킬로 구현 계획 작성
