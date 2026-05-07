# vworld-api-mcp 종합 핸드오프 문서

> **이 문서의 목적:** 새 세션·새 개발자가 이 문서만 읽고도 작업을 이어받을 수 있도록 모든 맥락·결정·진행 상황을 한곳에 정리.

**최종 업데이트:** 2026-05-07
**현재 버전:** v0.1 개발 중 (Task 2/26 완료)
**프로젝트 위치:** `D:\Users\KEI\Desktop\vworld-api-mcp\`

---

## 📑 목차
1. [프로젝트 개요](#1-프로젝트-개요)
2. [주요 결정 사항](#2-주요-결정-사항)
3. [Phase 0 디스커버리 결과](#3-phase-0-디스커버리-결과)
4. [전체 도구 카탈로그](#4-전체-도구-카탈로그)
5. [디렉토리 구조](#5-디렉토리-구조)
6. [환경 변수](#6-환경-변수)
7. [26개 Task 상세](#7-26개-task-상세)
8. [현재 진행 상황](#8-현재-진행-상황)
9. [새 세션에서 이어받기](#9-새-세션에서-이어받기)
10. [참고 자료](#10-참고-자료)

---

## 1. 프로젝트 개요

### 무엇을 만드는가
v-world(국토교통부 공간정보 오픈플랫폼) OpenAPI를 **MCP(Model Context Protocol) 서버**로 노출. LLM 클라이언트(Claude Desktop·Claude Code 등)가 자연어로 한국 공간정보를 조회·분석할 수 있게 한다.

### 왜
- v-world는 16개 카테고리·200+개 데이터셋을 가진 거대 API
- LLM이 직접 사용하려면 인증·파라미터·응답 파싱이 복잡
- MCP로 추상화하면 자연어로 "강남구 공시지가" 같은 질의 가능

### 기술 스택
- **TypeScript 5.8+** (NodeNext 모듈, ESM)
- **Node.js 18+** (실제 개발 환경: v24.14.0)
- **@modelcontextprotocol/sdk ^1.12.0**
- **vitest ^3.1** (테스트)
- **dotenv ^16.4** (환경변수)
- **zod ^3.25** (MCP SDK peer dep)

### 형제 프로젝트 (참고용)
- `D:\Users\KEI\Desktop\api to mcp\` — assembly-api-mcp (국회 OpenAPI MCP, 가장 성숙)
- `D:\Users\KEI\Desktop\lofin-api-mcp\` — 지방재정 OpenAPI MCP (Two-Step Retrieval 3-도구 패턴 사용)
- `D:\Users\KEI\Desktop\fiscal-api-mcp\` — 재정 MCP

---

## 2. 주요 결정 사항

### 2.1 별도 신규 레포 (Option A)
- v-world MCP는 assembly-api-mcp와 도메인이 완전히 다름 (국회 vs 공간정보)
- 따라서 **독립 레포**로 신규 시작 (현 위치)

### 2.2 아키텍처: 하이브리드 B안 (B안)

조사 결과 Anthropic 공식 가이드 + GeoServer MCP 선례 + WFS 표준이 모두 일치하는 패턴:

```
Layer 1 (항상 로드, 6 도구) — 자주 쓰는 변환·카탈로그
  ├─ vworld_geocode               (주소 → 좌표)
  ├─ vworld_reverse_geocode       (좌표 → 주소)
  ├─ vworld_search                (통합 검색: PLACE/ADDRESS/DISTRICT/ROAD)
  ├─ vworld_list_layers           (177 WFS 레이어 + NED 카탈로그)
  ├─ vworld_describe_layer        (레이어 스키마 조회)
  └─ vworld_query_features        (WFS 통합 조회: 177 → 1 도구)

Layer 2 (defer-loaded, 12 도구) — NED 서비스 (특정 use case)
  └─ vworld_get_land_price, vworld_get_building_ledger 등 (12개)
```

### 2.3 프로필 시스템

| 프로필 | 도구 수 | 용도 |
|---|---|---|
| `lite` | 3 | lofin 스타일 카탈로그 패턴 (v0.2 예정) |
| `standard` ✅ 기본 | 6 always + 12 defer | B안 하이브리드 |
| `full` | 18 (모두 always) | 모든 도구 즉시 노출 |
| `realestate` | 6 + NED 4개 always | 부동산 분석 특화 |
| (custom) | 사용자 정의 | `MCP_TOOLS_ALWAYS`/`MCP_TOOLS_DEFER`로 직접 |

### 2.4 결정 근거 (조사 결과)

| 근거 | 출처 |
|---|---|
| "More tools don't always lead to better outcomes" | [Anthropic — Writing tools for agents](https://www.anthropic.com/engineering/writing-tools-for-agents) |
| Tool Search Tool 적용 시 토큰 95% 절감, 정확도 49→74% | [Anthropic — Advanced tool use](https://www.anthropic.com/engineering/advanced-tool-use) |
| GeoServer MCP는 177 레이어를 1개 `query_features`로 통합 | [GeoServer MCP](https://github.com/mahdin75/geoserver-mcp) |
| MCP-Bench: 100+ distractor 도구 추가 시 정확도 ↓ | Accenture Research |
| 사용자의 lofin-api-mcp가 Two-Step Retrieval로 검증됨 (146 API → 3 도구) | 사용자 검증 사례 |

### 2.5 포함/제외 v-world 카테고리

| 포함 (5개) | 응답 형식 |
|---|---|
| Geocoder API | JSON ✅ |
| 검색 API | JSON ✅ |
| WFS API | GeoJSON ✅ |
| 2D 데이터 API | JSON ✅ |
| 국가중점데이터 API (NED) | JSON ✅ |

| 제외 (11개) | 이유 |
|---|---|
| 2D 지도 / 3D 지도 / 3D 분석·시뮬레이션 | 브라우저·WebGL 렌더링 |
| WMTS / TMS / 배경지도 / 백터지도 | 타일 이미지(PNG) |
| StaticMap / 범례이미지 | 이미지 |
| WMS (WMS/WFS 묶음 중 WMS) | 이미지 |
| 2D 모바일 / 3D 모바일 / 3D 데스크톱 | 클라이언트 SDK |

---

## 3. Phase 0 디스커버리 결과

**자동 수집 결과** (`_workspace/discovered-vworld.json`):

| 항목 | 결과 |
|---|---|
| Geocoder API | 3/3 호출 성공 ✅ |
| 검색 API (4 type) | 4/4 호출 성공 ✅ |
| WFS GetCapabilities | **177개 typename 자동 수집** ✅ |
| 2D Data API typename | uppercase/lowercase case **불일치 발견** ⚠️ |
| NED 서비스 | 12/12 모두 일반 키로 접근 가능 ✅ |

### 발견된 이슈

#### Case 불일치 (중요)
WFS와 2D Data API가 같은 typename을 다른 case로 다룸:

| typename | WFS endpoint | 2D Data endpoint |
|---|---|---|
| `LP_PA_CBND_BUBUN` | lowercase OK | uppercase OK |
| `LT_C_UQ111`~`LT_C_UQ114` | lowercase OK | uppercase OK |
| `LT_C_ADSIDO`/`LT_C_ADSIGG`/`LT_C_ADEMD` | lowercase OK | **REJECT** |
| `AOT_BUILDING`/`LT_C_LHBLBL` | lowercase OK | **REJECT** |

→ Task 8 (`case-normalizer.ts`)에서 자동 처리

### 검증된 NED 12 서비스
모두 일반 키 + localhost 도메인으로 접근 가능:
- `getIndvdLandPriceAttr` (개별공시지가)
- `getIndvdHousePriceAttr` (개별주택가격)
- `getApartHousePriceAttr` (공동주택가격)
- `getRealEstateTradePriceAttr` (부동산실거래가)
- `getLandCharacteristics` (토지특성정보)
- `getLandUsePlanAttr` (토지이용계획)
- `getBuildingUseService` (용도별건물정보)
- `getBldRgst` (건축물대장)
- `getBuildingHo` (건축물 호수)
- `getBuildingTitle` (건축물 표제부)
- `getLandForestInfo` (토지임야정보)
- `getLandShapeInfo` (토지형상정보)

---

## 4. 전체 도구 카탈로그

### Layer 1 — 항상 로드 (6 도구)

| 도구 | 용도 | 주요 파라미터 |
|---|---|---|
| `vworld_list_layers` | 카탈로그 검색 (177 + NED) | `keyword?`, `domain?` |
| `vworld_describe_layer` | 레이어 스키마 | `layer` |
| `vworld_query_features` | WFS·Data 통합 조회 | `layer`, `bbox?`, `attr_filter?`, `max_features?` |
| `vworld_geocode` | 주소→좌표 | `address`, `type?`(ROAD/PARCEL), `crs?` |
| `vworld_reverse_geocode` | 좌표→주소 | `lon`, `lat`, `crs?`, `type?` |
| `vworld_search` | 통합 검색 | `query`, `type`(PLACE/ADDRESS/DISTRICT/ROAD), `category?` |

### Layer 2 — defer-loaded (12 도구)

| # | 도구 | NED 서비스 | 주요 입력 |
|---|---|---|---|
| 1 | `vworld_get_land_price` | getIndvdLandPriceAttr | pnu, year |
| 2 | `vworld_get_house_price` | getIndvdHousePriceAttr | pnu, year |
| 3 | `vworld_get_apartment_price` | getApartHousePriceAttr | pnu, year |
| 4 | `vworld_get_real_estate_trade` | getRealEstateTradePriceAttr | pnu, year |
| 5 | `vworld_get_land_characteristics` | getLandCharacteristics | pnu |
| 6 | `vworld_get_land_use_plan` | getLandUsePlanAttr | pnu |
| 7 | `vworld_get_building_use` | getBuildingUseService | pnu |
| 8 | `vworld_get_building_ledger` | getBldRgst | pnu |
| 9 | `vworld_get_building_ho` | getBuildingHo | pnu |
| 10 | `vworld_get_building_title` | getBuildingTitle | pnu |
| 11 | `vworld_get_land_forest_info` | getLandForestInfo | pnu |
| 12 | `vworld_get_land_shape_info` | getLandShapeInfo | pnu |

### v0.1 vs v0.2 범위
- **v0.1 (현재):** Layer 1 6개 + Layer 2 NED 4개 (1~4번) = 총 10개
- **v0.2 (예정):** Layer 2 NED 8개 추가 (5~12번) + lite 프로필(guide/search_catalog/query_any) + 캐시 + mcp-logger

---

## 5. 디렉토리 구조

```
D:\Users\KEI\Desktop\vworld-api-mcp\
├─ package.json                            # ✅ Task 1 (NodeNext, zod 포함)
├─ tsconfig.json                           # ✅ Task 1
├─ vitest.config.ts                        # ✅ Task 1
├─ LICENSE                                 # ✅ Task 2 (MIT)
├─ .gitignore                              # ✅ Phase 0
├─ .env.local                              # ✅ Phase 0 (사용자 키 입력됨)
├─ .env.local.example                      # ✅ Phase 0
├─ README.md                               # ⏳ Task 25에서 정식 작성
├─ src/
│  ├─ index.ts                             # ⏳ Task 23
│  ├─ server.ts                            # ⏳ Task 10
│  ├─ config.ts                            # ⏳ Task 3
│  ├─ api/
│  │  ├─ endpoints.ts                      # ⏳ Task 5
│  │  ├─ client.ts                         # ⏳ Task 9
│  │  ├─ error-handler.ts                  # ⏳ Task 6
│  │  ├─ case-normalizer.ts                # ⏳ Task 8
│  │  └─ rate-limiter.ts                   # ⏳ Task 7
│  ├─ tools/
│  │  ├─ registry.ts                       # ⏳ Task 4
│  │  ├─ index.ts                          # ⏳ Task 22
│  │  ├─ catalog/
│  │  │  ├─ list-layers.ts                 # ⏳ Task 15
│  │  │  ├─ describe-layer.ts              # ⏳ Task 16
│  │  │  └─ query-features.ts              # ⏳ Task 17
│  │  ├─ geocoding/
│  │  │  ├─ geocode.ts                     # ⏳ Task 11
│  │  │  ├─ reverse-geocode.ts             # ⏳ Task 12
│  │  │  └─ search.ts                      # ⏳ Task 13
│  │  └─ ned/
│  │     ├─ get-land-price.ts              # ⏳ Task 18
│  │     ├─ get-real-estate-trade.ts       # ⏳ Task 19
│  │     ├─ get-building-ledger.ts         # ⏳ Task 20
│  │     └─ get-land-use-plan.ts           # ⏳ Task 21
│  └─ catalog/
│     └─ wfs-typenames.json                # ⏳ Task 14 (Phase 0 결과 기반)
├─ tests/
│  ├─ config.test.ts                       # ⏳ Task 3
│  ├─ tools/
│  │  ├─ registry.test.ts                  # ⏳ Task 4
│  │  ├─ index.test.ts                     # ⏳ Task 22
│  │  ├─ catalog/                          # ⏳ Task 15~17
│  │  ├─ geocoding/                        # ⏳ Task 11~13
│  │  └─ ned/                              # ⏳ Task 18~21
│  ├─ api/                                 # ⏳ Task 6~9
│  └─ integration/
│     └─ live-api.test.ts                  # ⏳ Task 24 (실제 v-world 호출)
├─ scripts/
│  └─ build-typename-catalog.mjs           # ⏳ Task 14
├─ docs/
│  ├─ HANDOFF.md                           # ✅ 이 문서
│  ├─ superpowers/
│  │  ├─ specs/
│  │  │  └─ 2026-05-07-vworld-mcp-design.md  # ✅ 설계 문서 (필독)
│  │  └─ plans/
│  │     └─ 2026-05-07-vworld-mcp-v0.1.md    # ✅ 구현 계획 (26 task 상세)
└─ _workspace/                            # 분석 산출물 (커밋 안 됨)
   ├─ discover-vworld.mjs                 # ✅ 디스커버리 스크립트
   ├─ discovered-vworld.json              # ✅ 자동 수집 결과
   ├─ analyze-typenames.mjs               # ✅ 분류 스크립트
   └─ grouping-mapping.md                 # ✅ 그룹 매핑 보고서
```

✅ = 완료, ⏳ = 미완료

---

## 6. 환경 변수

`.env.local` 파일 (이미 키 입력 완료):

```bash
# 필수
VWORLD_API_KEY=...                       # 사용자 발급 36자 UUID
VWORLD_DOMAIN=localhost

# 선택
MCP_PROFILE=standard                     # lite | standard | full | realestate
# MCP_TOOLS_ALWAYS=...                   # 커스텀 (지정 시 프로필 무시)
# MCP_TOOLS_DEFER=...
VWORLD_CACHE_TTL=3600                    # v0.2부터 사용
LOG_LEVEL=info
```

> ⚠️ `.env.local`은 `.gitignore`에 포함되어 있음 — 커밋 금지

---

## 7. 26개 Task 상세

> 모든 task는 TDD(실패 테스트 → 구현 → 통과 → 커밋) 5-step 패턴.
> 자세한 코드는 [`docs/superpowers/plans/2026-05-07-vworld-mcp-v0.1.md`](superpowers/plans/2026-05-07-vworld-mcp-v0.1.md) 참고.

### Phase A — 프로젝트 스캐폴딩

| Task | 내용 | 산출물 |
|---|---|---|
| **1** | package.json·tsconfig·vitest.config 생성, npm install, git init | 3 파일 + 의존성 |
| **2** | 디렉토리 구조 (`src/`, `tests/` 하위) + LICENSE (MIT) | 11 .gitkeep + LICENSE |

### Phase B — 환경설정 & 프로필 시스템

| Task | 내용 | 핵심 export |
|---|---|---|
| **3** | `src/config.ts` — `loadConfig()`로 .env.local 파싱, profile/customAlways/customDefer 처리 | `loadConfig()`, `Config` 타입 |
| **4** | `src/tools/registry.ts` — `LAYER_1_TOOLS`(6개), `LAYER_2_TOOLS`(12개), `resolveProfile()` 함수 | `resolveProfile()`, `ALL_TOOLS` |

### Phase C — API 클라이언트

| Task | 내용 | 핵심 |
|---|---|---|
| **5** | `src/api/endpoints.ts` | `VWORLD_ENDPOINTS` 상수 (geocoder, search, data, wfs, ned) |
| **6** | `src/api/error-handler.ts` (TDD) | `parseVworldError()`, `VworldApiError` 클래스 |
| **7** | `src/api/rate-limiter.ts` (TDD) | `RateLimiter` 클래스 (일일 한도 추적) |
| **8** | `src/api/case-normalizer.ts` (TDD) | `normalizeForWfs()`, `normalizeForData()`, `getCaseStrategy()` — Phase 0 발견된 case 매핑 내장 |
| **9** | `src/api/client.ts` (TDD) | `VworldClient` — fetch wrapper. 인증·rate limit·에러·키 마스킹 자동 |

### Phase D — MCP 서버 골격

| Task | 내용 | 핵심 |
|---|---|---|
| **10** | `src/server.ts` | `createServer()`, `runServer()`, `ToolDefinition` 인터페이스 |

### Phase E — Layer 1 도구 (Geocoding 그룹)

| Task | 도구 | 엔드포인트 |
|---|---|---|
| **11** | `vworld_geocode` (TDD) | Geocoder GetCoord |
| **12** | `vworld_reverse_geocode` (TDD) | Geocoder GetAddress |
| **13** | `vworld_search` (TDD) | Search API (4 type enum) |

### Phase F — Layer 1 도구 (Catalog 그룹)

| Task | 내용 | 비고 |
|---|---|---|
| **14** | `scripts/build-typename-catalog.mjs` 작성 + 실행 → `src/catalog/wfs-typenames.json` 생성 | Phase 0 결과 기반, 8 도메인 자동 분류 |
| **15** | `vworld_list_layers` (TDD) | 정적 카탈로그 검색 (keyword/domain 필터) |
| **16** | `vworld_describe_layer` (TDD) | WFS DescribeFeatureType + 카탈로그 메타 |
| **17** | `vworld_query_features` (TDD) | WFS·Data 통합 (case strategy로 자동 분기) |

### Phase G — Layer 2 도구 (NED v0.1, 4개)

| Task | 도구 | NED 서비스 |
|---|---|---|
| **18** | `vworld_get_land_price` (TDD) | getIndvdLandPriceAttr |
| **19** | `vworld_get_real_estate_trade` (TDD) | getRealEstateTradePriceAttr |
| **20** | `vworld_get_building_ledger` (TDD) | getBldRgst |
| **21** | `vworld_get_land_use_plan` (TDD) | getLandUsePlanAttr |

### Phase H — 통합

| Task | 내용 | 핵심 |
|---|---|---|
| **22** | `src/tools/index.ts` (TDD) — `TOOL_REGISTRY` 객체, `collectTools()` 프로필 기반 도구 수집 | v0.1에서 구현된 10개만 등록 |
| **23** | `src/index.ts` — 엔트리 포인트, MCP 서버 시작, 빌드 검증, smoke test | `node dist/index.js`로 응답 확인 |

### Phase I — 검증 & 문서

| Task | 내용 |
|---|---|
| **24** | `tests/integration/live-api.test.ts` — 실제 v-world API 호출 (geocode/search/list_layers) |
| **25** | `README.md` — 설치, 사용 예시, Claude Desktop 연동, 프로필 가이드 |
| **26** | 최종 빌드 + 전체 테스트 + smoke test (MCP initialize 핸드셰이크) + `git tag v0.1.0` |

---

## 8. 현재 진행 상황

### ✅ 완료된 Task
- **Task 1:** 프로젝트 스캐폴딩 (commit: `0ce1390` → 수정본 `ee4571f`)
  - package.json, tsconfig.json, vitest.config.ts
  - 코드 리뷰 후 NodeNext 모듈 + zod peer dep 추가 수정 완료
- **Task 2:** 디렉토리 구조 + LICENSE (commit: `08e5cc3`)
  - 11개 디렉토리 (.gitkeep 포함), MIT LICENSE

### ⏳ 진행 중
- **Task 3:** `src/config.ts` (환경변수 로더) TDD — 디스패치만 됨, 구현 대기

### 📋 남은 Task
- Task 3 ~ 26 (24개)

### 📊 추정 남은 시간
- TDD 패턴 task 평균 5~10분 (subagent 디스패치 + 리뷰 포함)
- 24 task × 평균 8분 = **약 3~4시간**

---

## 9. 새 세션에서 이어받기

### 9.1 빠른 시작 체크리스트

```bash
# 1. 작업 디렉토리로 이동
cd "D:\Users\KEI\Desktop\vworld-api-mcp"

# 2. 현재 상태 확인
git log --oneline -10
ls -la

# 3. 환경 검증
node --version  # v18+ 필요
cat .env.local  # API 키 확인 (커밋되지 않음)

# 4. 의존성 확인
npm install     # 이미 설치되어 있음

# 5. 빌드/테스트 검증
npm run lint    # tsc --noEmit
npm test        # 현재까지 통과해야 함
```

### 9.2 다음 task 식별 방법

```bash
# Plans 파일에서 진행 상황 확인
git log --oneline | grep -E "feat|chore" | tail -5

# 최근 커밋이 "chore: add LICENSE..."이면 → Task 3부터 시작
# 최근 커밋이 "feat(config):..."이면 → Task 4부터 시작
# ...
```

각 task의 commit 메시지 패턴:
- Task 3: `feat(config): env loader with profile support`
- Task 4: `feat(tools): profile-based tool registry`
- Task 5: `feat(api): endpoint URL constants`
- Task 6: `feat(api): error response parsing`
- Task 7: `feat(api): daily rate limiter with rollover`
- Task 8: `feat(api): WFS/Data API typename case normalizer`
- Task 9: `feat(api): VworldClient with auth/rate-limit/error-handling`
- Task 10: `feat(server): MCP server skeleton with tool dispatcher`
- Task 11: `feat(tools): vworld_geocode (address to coord)`
- Task 12: `feat(tools): vworld_reverse_geocode (coord to address)`
- Task 13: `feat(tools): vworld_search (unified search 4 types)`
- Task 14: `feat(catalog): static WFS typename catalog (177 layers, 9 domains)`
- Task 15: `feat(tools): vworld_list_layers (catalog discovery)`
- Task 16: `feat(tools): vworld_describe_layer (WFS DescribeFeatureType)`
- Task 17: `feat(tools): vworld_query_features (WFS+Data unified, 177 typenames)`
- Task 18: `feat(ned): vworld_get_land_price (개별공시지가)`
- Task 19: `feat(ned): vworld_get_real_estate_trade (실거래가)`
- Task 20: `feat(ned): vworld_get_building_ledger (건축물대장)`
- Task 21: `feat(ned): vworld_get_land_use_plan (토지이용계획)`
- Task 22: `feat(tools): profile-based collection (standard/realestate/full/lite)`
- Task 23: `feat(server): entry point with profile-based registration`
- Task 24: `test(integration): live v-world API tests`
- Task 25: `docs: write README with usage, profiles, examples`
- Task 26: `chore: v0.1.0 release ready` + tag `v0.1.0`

### 9.3 구현 절차 (각 task)

1. **Plans 파일에서 task 코드 찾기**
   - `D:\Users\KEI\Desktop\vworld-api-mcp\docs\superpowers\plans\2026-05-07-vworld-mcp-v0.1.md`
   - "## Task N:" 섹션 찾기 (예: "## Task 3:")

2. **TDD 5-step 실행** (각 task 동일 패턴):
   - Step 1: 실패 테스트 작성
   - Step 2: 테스트 실행 → FAIL 확인
   - Step 3: 최소 구현
   - Step 4: 테스트 실행 → PASS 확인
   - Step 5: Commit

3. **Subagent 디스패치 (선택)**
   - `superpowers:subagent-driven-development` 스킬 사용
   - 또는 직접 구현 + `superpowers:test-driven-development` 따라가기

4. **검증**
   - `npm test` (단위 테스트)
   - `npm run lint` (타입 체크)
   - 커밋 후 다음 task

### 9.4 중요한 패턴·관례

#### TypeScript ESM
- 모든 import는 `.js` 확장자 (소스가 .ts여도)
- 예: `import { x } from "./foo.js";` ✅
- 이유: NodeNext + Node ESM이 강제

#### 도구 정의 패턴
모든 도구는 `ToolDefinition` 형식 (Task 10에서 정의):
```ts
export const xxxTool: ToolDefinition = {
  tool: { name, description, inputSchema },
  async handler(args, { client }) { ... }
};
```

#### 테스트 mock
```ts
const mockClient = { requestJson: vi.fn() };
// ...
mockClient.requestJson.mockResolvedValueOnce({ ... });
await tool.handler(args, { client: mockClient as never });
```

#### 보안
- API 키는 `.env.local` (커밋 X)
- 에러·로그에 키 마스킹 (`***`)
- `.gitignore` 확인

### 9.5 자주 마주칠 문제

**Q: TypeScript 컴파일 오류 "Cannot find module './foo.js'"**
A: 파일이 `.js` 확장자로 import 되었는데 `./foo.ts`가 없을 때 발생. import 경로의 파일이 실제 존재하는지 확인.

**Q: vitest 실행 시 "globals not defined"**
A: `vitest.config.ts`의 `globals: true` 설정 확인. 또는 `import { describe, it, expect, vi } from "vitest";` 직접 import.

**Q: WFS GetFeature가 빈 응답**
A: bbox 좌표계가 맞는지 확인 (EPSG:4326 = lon,lat 순서). Phase 0 디스커버리에서 case 이슈도 확인.

**Q: NED API가 INVALID_KEY**
A: 도메인이 `.env.local`의 `VWORLD_DOMAIN`과 일치하는지 확인 (보통 `localhost`).

### 9.6 v0.1 완료 검증

Task 26 완료 후:

```bash
# 1. 모든 테스트 통과
npm test
# Expected: 50+ tests pass

# 2. 통합 테스트 통과 (실제 API)
npm run test:integration
# Expected: 3 tests pass (live v-world calls)

# 3. 빌드 성공
npm run build
# Expected: dist/ 디렉토리에 .js 파일들

# 4. MCP 핸드셰이크 응답
echo '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"test","version":"1.0"}}}' | node dist/index.js
# Expected: {"result":{"protocolVersion":"...","serverInfo":{"name":"vworld-api-mcp","version":"0.1.0"}}}

# 5. 도구 목록 확인 (10개)
echo '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | node dist/index.js
# Expected: 10개 tool 정의 (Layer 1 6개 + Layer 2 4개)

# 6. 태그
git tag v0.1.0
git log --oneline -30  # 모든 task commits 확인
```

---

## 10. 참고 자료

### 프로젝트 내부 문서
- 📄 [설계 문서 (필독)](superpowers/specs/2026-05-07-vworld-mcp-design.md)
- 📋 [구현 계획 26 task 상세](superpowers/plans/2026-05-07-vworld-mcp-v0.1.md)
- 🔍 [Phase 0 디스커버리 결과](../_workspace/discovered-vworld.json)
- 📊 [그룹 매핑 보고서](../_workspace/grouping-mapping.md)

### v-world 공식
- [v-world 개발자 센터](https://www.vworld.kr/dev/v4dv_apidocs_s001.do)
- [Geocoder API 2.0](https://www.vworld.kr/dev/v4dv_geocoderguide2_s001.do)
- [검색 API 2.0](https://www.vworld.kr/dev/v4dv_search2_s001.do)
- [WFS API 2.0](https://www.vworld.kr/dev/v4dv_wmsguide2_s001.do)
- [2D 데이터 API 2.0](https://www.vworld.kr/dev/v4dv_2ddataguide2_s001.do)

### MCP 설계 가이드 (조사에서 인용)
- [Anthropic — Writing tools for agents](https://www.anthropic.com/engineering/writing-tools-for-agents)
- [Anthropic — Code execution with MCP](https://www.anthropic.com/engineering/code-execution-with-mcp)
- [Anthropic — Advanced tool use](https://www.anthropic.com/engineering/advanced-tool-use)

### 선례 (참고 패턴)
- [GeoServer MCP](https://github.com/mahdin75/geoserver-mcp) — WFS 카탈로그 패턴 (가장 가까운 사례)
- [GitHub MCP Server](https://github.com/github/github-mcp-server) — toolset 게이팅
- [AWS MCP Servers](https://github.com/awslabs/mcp) — generic dispatch 극단

### 형제 프로젝트 (코드 스타일 참고)
- `D:\Users\KEI\Desktop\api to mcp\` (assembly-api-mcp) — 가장 성숙한 패턴
- `D:\Users\KEI\Desktop\lofin-api-mcp\` — Two-Step Retrieval 3-도구 패턴

---

## 📝 변경 이력

| 날짜 | 변경 |
|---|---|
| 2026-05-07 | 초기 작성. Task 1~2 완료, Task 3 디스패치 직전 |

---

## 🚦 신규 세션 시작 시 권장 첫 명령

```bash
# 1. 이 문서를 다시 읽기
cat "D:\Users\KEI\Desktop\vworld-api-mcp\docs\HANDOFF.md"

# 2. 진행 상황 확인
cd "D:\Users\KEI\Desktop\vworld-api-mcp"
git log --oneline -10

# 3. 가장 최근 commit이 어떤 task의 것인지 §9.2의 매핑으로 식별

# 4. 다음 task의 코드를 plans 파일에서 찾아 구현
#    경로: D:\Users\KEI\Desktop\vworld-api-mcp\docs\superpowers\plans\2026-05-07-vworld-mcp-v0.1.md
```
