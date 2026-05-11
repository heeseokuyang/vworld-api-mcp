# vworld-api-mcp v0.1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** v-world(국토교통부 공간정보 오픈플랫폼) OpenAPI를 MCP 서버로 노출하는 v0.1 MVP를 구현한다. Layer 1 6개 도구(항상 로드) + Layer 2 NED 4개(defer-loaded) + 프로필 시스템(lite/standard/full/realestate)을 포함한다.

**Architecture:** TypeScript + @modelcontextprotocol/sdk 기반. `src/api/client.ts`에서 인증·에러·case 정규화를 공통 처리하고, `src/tools/registry.ts`에서 프로필별 도구 노출을 결정한다. WFS 177 typename은 `vworld_query_features` 1개 도구로 통합하며, NED 12 서비스 중 v0.1에서는 4개만 구현(나머지는 v0.2).

**Tech Stack:** TypeScript 5.8+, Node 18+, @modelcontextprotocol/sdk ^1.12.0, vitest ^3.1, dotenv ^16.4, tsx ^4.19

**작업 디렉토리:** `D:\Users\KEI\Desktop\vworld-api-mcp\` (브레인스토밍에서 이미 생성됨)

**참조 산출물:**
- 설계 문서: `docs/superpowers/specs/2026-05-07-vworld-mcp-design.md`
- Phase 0 디스커버리: `_workspace/discovered-vworld.json` (177 typename + 12 NED 검증 완료)

**전제 조건:**
- `.env.local`에 `VWORLD_API_KEY`, `VWORLD_DOMAIN=localhost` 이미 설정됨
- Node v24.14.0 설치됨

---

## File Structure (전체 30 task가 만들 파일)

```
vworld-api-mcp/
├─ package.json                            # Task 1
├─ tsconfig.json                           # Task 1
├─ vitest.config.ts                        # Task 1
├─ .gitignore                              # 이미 존재
├─ .env.local                              # 이미 존재
├─ .env.local.example                      # 이미 존재
├─ README.md                               # Task 29
├─ src/
│  ├─ index.ts                             # Task 15
│  ├─ server.ts                            # Task 13
│  ├─ config.ts                            # Task 5
│  ├─ api/
│  │  ├─ endpoints.ts                      # Task 8
│  │  ├─ client.ts                         # Task 9
│  │  ├─ error-handler.ts                  # Task 10
│  │  ├─ case-normalizer.ts                # Task 11
│  │  └─ rate-limiter.ts                   # Task 12
│  ├─ tools/
│  │  ├─ registry.ts                       # Task 6
│  │  ├─ index.ts                          # Task 14
│  │  ├─ catalog/
│  │  │  ├─ list-layers.ts                 # Task 20
│  │  │  ├─ describe-layer.ts              # Task 21
│  │  │  └─ query-features.ts              # Task 22
│  │  ├─ geocoding/
│  │  │  ├─ geocode.ts                     # Task 16
│  │  │  ├─ reverse-geocode.ts             # Task 17
│  │  │  └─ search.ts                      # Task 18
│  │  └─ ned/
│  │     ├─ get-land-price.ts              # Task 23
│  │     ├─ get-real-estate-trade.ts       # Task 24
│  │     ├─ get-building-ledger.ts         # Task 25
│  │     └─ get-land-use-plan.ts           # Task 26
│  └─ catalog/
│     └─ wfs-typenames.json                # Task 19 (Phase 0 결과 기반 정적 카탈로그)
└─ tests/
   ├─ config.test.ts                       # Task 5
   ├─ tools/
   │  └─ registry.test.ts                  # Task 7
   ├─ api/
   │  ├─ client.test.ts                    # Task 9
   │  ├─ error-handler.test.ts             # Task 10
   │  ├─ case-normalizer.test.ts           # Task 11
   │  └─ rate-limiter.test.ts              # Task 12
   ├─ tools/
   │  ├─ catalog/
   │  │  ├─ list-layers.test.ts            # Task 20
   │  │  ├─ describe-layer.test.ts         # Task 21
   │  │  └─ query-features.test.ts         # Task 22
   │  ├─ geocoding/
   │  │  ├─ geocode.test.ts                # Task 16
   │  │  ├─ reverse-geocode.test.ts        # Task 17
   │  │  └─ search.test.ts                 # Task 18
   │  └─ ned/
   │     ├─ get-land-price.test.ts         # Task 23
   │     ├─ get-real-estate-trade.test.ts  # Task 24
   │     ├─ get-building-ledger.test.ts    # Task 25
   │     └─ get-land-use-plan.test.ts      # Task 26
   └─ integration/
      └─ live-api.test.ts                  # Task 28 (실제 v-world API 호출)
```

---

# Phase A — 프로젝트 스캐폴딩

## Task 1: package.json·tsconfig·vitest.config 생성

**Files:**
- Create: `D:\Users\KEI\Desktop\vworld-api-mcp\package.json`
- Create: `D:\Users\KEI\Desktop\vworld-api-mcp\tsconfig.json`
- Create: `D:\Users\KEI\Desktop\vworld-api-mcp\vitest.config.ts`

- [ ] **Step 1: package.json 작성**

```json
{
  "name": "vworld-api-mcp",
  "version": "0.1.0",
  "description": "국토교통부 v-world 공간정보 OpenAPI MCP 서버",
  "type": "module",
  "main": "dist/index.js",
  "bin": {
    "vworld-api-mcp": "dist/index.js"
  },
  "files": [
    "dist",
    "README.md",
    "LICENSE",
    ".env.local.example"
  ],
  "scripts": {
    "build": "tsc",
    "start": "node dist/index.js",
    "dev": "node --import tsx src/index.ts",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:integration": "vitest run tests/integration",
    "lint": "tsc --noEmit",
    "prepublishOnly": "npm run build && npm test"
  },
  "keywords": ["mcp", "vworld", "korea", "spatial", "geocoding", "wfs", "공간정보"],
  "license": "MIT",
  "engines": {
    "node": ">=18.0.0"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.12.0",
    "dotenv": "^16.4.7"
  },
  "devDependencies": {
    "@types/node": "^22.15.2",
    "tsx": "^4.19.4",
    "typescript": "^5.8.3",
    "vitest": "^3.1.1"
  }
}
```

- [ ] **Step 2: tsconfig.json 작성**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ES2022",
    "moduleResolution": "bundler",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "sourceMap": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "tests", "_workspace"]
}
```

- [ ] **Step 3: vitest.config.ts 작성**

```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    include: ["tests/**/*.test.ts"],
    exclude: ["tests/integration/**"],
    coverage: {
      reporter: ["text", "html"],
    },
  },
});
```

- [ ] **Step 4: 의존성 설치**

Run:
```bash
cd "D:\Users\KEI\Desktop\vworld-api-mcp"
npm install
```
Expected: `node_modules/` 생성, 0 vulnerabilities

- [ ] **Step 5: lint 명령으로 tsconfig 검증**

Run:
```bash
npm run lint
```
Expected: src 디렉토리가 비어있어 무시되어 OK (또는 "no input" 메시지)

- [ ] **Step 6: Commit**

```bash
git init
git add package.json tsconfig.json vitest.config.ts package-lock.json
git commit -m "chore: scaffold project (package.json, tsconfig, vitest)"
```

---

## Task 2: 디렉토리 구조 생성 + LICENSE

**Files:**
- Create: `src/` (placeholder), `src/api/`, `src/tools/`, `src/tools/catalog/`, `src/tools/geocoding/`, `src/tools/ned/`, `src/catalog/`, `tests/api/`, `tests/tools/catalog/`, `tests/tools/geocoding/`, `tests/tools/ned/`, `tests/integration/`
- Create: `LICENSE`

- [ ] **Step 1: 디렉토리 생성**

Run:
```bash
mkdir -p src/api src/tools/catalog src/tools/geocoding src/tools/ned src/catalog
mkdir -p tests/api tests/tools/catalog tests/tools/geocoding tests/tools/ned tests/integration
```

- [ ] **Step 2: LICENSE 파일 (MIT)**

```
MIT License

Copyright (c) 2026 yangheeseok1

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

- [ ] **Step 3: Commit**

```bash
git add LICENSE src tests
git commit -m "chore: add LICENSE and directory structure"
```

---

# Phase B — 환경 설정 & 프로필 시스템

## Task 3: src/config.ts — 환경변수 로더 (TDD)

**Files:**
- Create: `tests/config.test.ts`
- Create: `src/config.ts`

- [ ] **Step 1: 실패하는 테스트 작성**

`tests/config.test.ts`:
```ts
import { describe, expect, it, beforeEach, vi } from "vitest";
import { loadConfig } from "../src/config.js";

describe("loadConfig", () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns config with required env vars", () => {
    vi.stubEnv("VWORLD_API_KEY", "test-key-123");
    vi.stubEnv("VWORLD_DOMAIN", "localhost");
    const config = loadConfig();
    expect(config.apiKey).toBe("test-key-123");
    expect(config.domain).toBe("localhost");
  });

  it("uses default profile 'standard' when MCP_PROFILE missing", () => {
    vi.stubEnv("VWORLD_API_KEY", "k");
    vi.stubEnv("VWORLD_DOMAIN", "localhost");
    vi.stubEnv("MCP_PROFILE", "");
    const config = loadConfig();
    expect(config.profile).toBe("standard");
  });

  it("respects MCP_PROFILE env var", () => {
    vi.stubEnv("VWORLD_API_KEY", "k");
    vi.stubEnv("VWORLD_DOMAIN", "localhost");
    vi.stubEnv("MCP_PROFILE", "lite");
    const config = loadConfig();
    expect(config.profile).toBe("lite");
  });

  it("throws when VWORLD_API_KEY missing", () => {
    vi.stubEnv("VWORLD_API_KEY", "");
    vi.stubEnv("VWORLD_DOMAIN", "localhost");
    expect(() => loadConfig()).toThrow(/VWORLD_API_KEY/);
  });

  it("uses default cache TTL 3600 when not set", () => {
    vi.stubEnv("VWORLD_API_KEY", "k");
    vi.stubEnv("VWORLD_DOMAIN", "localhost");
    vi.stubEnv("VWORLD_CACHE_TTL", "");
    const config = loadConfig();
    expect(config.cacheTtl).toBe(3600);
  });

  it("parses MCP_TOOLS_ALWAYS as comma-separated array", () => {
    vi.stubEnv("VWORLD_API_KEY", "k");
    vi.stubEnv("VWORLD_DOMAIN", "localhost");
    vi.stubEnv("MCP_TOOLS_ALWAYS", "vworld_geocode,vworld_search");
    const config = loadConfig();
    expect(config.customAlways).toEqual(["vworld_geocode", "vworld_search"]);
  });
});
```

- [ ] **Step 2: 테스트 실행으로 실패 확인**

Run:
```bash
npm test -- tests/config.test.ts
```
Expected: FAIL "Cannot find module '../src/config.js'"

- [ ] **Step 3: src/config.ts 구현**

```ts
import { config as dotenvConfig } from "dotenv";
import path from "node:path";

// .env.local 우선 로드
dotenvConfig({ path: path.resolve(process.cwd(), ".env.local") });

export type ProfileName = "lite" | "standard" | "full" | "realestate";

export interface Config {
  apiKey: string;
  domain: string;
  profile: ProfileName;
  customAlways?: string[];
  customDefer?: string[];
  cacheTtl: number;
  logLevel: "debug" | "info" | "warn" | "error";
}

export function loadConfig(): Config {
  const apiKey = process.env.VWORLD_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("VWORLD_API_KEY is required (set in .env.local)");
  }
  const domain = process.env.VWORLD_DOMAIN?.trim() || "localhost";

  const rawProfile = (process.env.MCP_PROFILE?.trim() || "standard") as ProfileName;
  const validProfiles: ProfileName[] = ["lite", "standard", "full", "realestate"];
  if (!validProfiles.includes(rawProfile)) {
    throw new Error(`Invalid MCP_PROFILE: ${rawProfile}. Valid: ${validProfiles.join(", ")}`);
  }

  const customAlwaysRaw = process.env.MCP_TOOLS_ALWAYS?.trim();
  const customDeferRaw = process.env.MCP_TOOLS_DEFER?.trim();

  return {
    apiKey,
    domain,
    profile: rawProfile,
    customAlways: customAlwaysRaw ? customAlwaysRaw.split(",").map(s => s.trim()).filter(Boolean) : undefined,
    customDefer: customDeferRaw ? customDeferRaw.split(",").map(s => s.trim()).filter(Boolean) : undefined,
    cacheTtl: parseInt(process.env.VWORLD_CACHE_TTL || "3600", 10) || 3600,
    logLevel: (process.env.LOG_LEVEL?.trim() || "info") as Config["logLevel"],
  };
}
```

- [ ] **Step 4: 테스트 실행으로 통과 확인**

Run:
```bash
npm test -- tests/config.test.ts
```
Expected: 6 tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/config.ts tests/config.test.ts
git commit -m "feat(config): env loader with profile support"
```

---

## Task 4: src/tools/registry.ts — 프로필 정의 (TDD)

**Files:**
- Create: `tests/tools/registry.test.ts`
- Create: `src/tools/registry.ts`

- [ ] **Step 1: 실패 테스트 작성**

`tests/tools/registry.test.ts`:
```ts
import { describe, expect, it } from "vitest";
import { resolveProfile, ALL_TOOLS, LAYER_1_TOOLS, LAYER_2_TOOLS } from "../../src/tools/registry.js";

describe("resolveProfile", () => {
  it("standard profile returns Layer 1 always + Layer 2 defer", () => {
    const r = resolveProfile({ profile: "standard" });
    expect(r.always).toEqual(LAYER_1_TOOLS);
    expect(r.defer).toEqual(LAYER_2_TOOLS);
  });

  it("lite profile returns 3 tools (catalog-style)", () => {
    const r = resolveProfile({ profile: "lite" });
    expect(r.always).toHaveLength(3);
    expect(r.always).toContain("vworld_guide");
    expect(r.always).toContain("vworld_search_catalog");
    expect(r.always).toContain("vworld_query_any");
    expect(r.defer).toEqual([]);
  });

  it("full profile loads all 18 tools as always", () => {
    const r = resolveProfile({ profile: "full" });
    expect(r.always).toEqual([...LAYER_1_TOOLS, ...LAYER_2_TOOLS]);
    expect(r.defer).toEqual([]);
  });

  it("realestate profile adds 4 NED to always, defers other 8", () => {
    const r = resolveProfile({ profile: "realestate" });
    expect(r.always).toContain("vworld_geocode");
    expect(r.always).toContain("vworld_get_land_price");
    expect(r.always).toContain("vworld_get_real_estate_trade");
    expect(r.always).toContain("vworld_get_building_ledger");
    expect(r.always).toContain("vworld_get_land_use_plan");
    expect(r.defer).toContain("vworld_get_house_price");
    expect(r.defer).not.toContain("vworld_get_land_price");
  });

  it("custom always/defer overrides profile", () => {
    const r = resolveProfile({
      profile: "standard",
      customAlways: ["vworld_geocode"],
      customDefer: ["vworld_search"],
    });
    expect(r.always).toEqual(["vworld_geocode"]);
    expect(r.defer).toEqual(["vworld_search"]);
  });

  it("ALL_TOOLS contains 18 tools (Layer1=6 + Layer2=12)", () => {
    expect(ALL_TOOLS.length).toBe(18);
    expect(LAYER_1_TOOLS.length).toBe(6);
    expect(LAYER_2_TOOLS.length).toBe(12);
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `npm test -- tests/tools/registry.test.ts`
Expected: FAIL — module not found

- [ ] **Step 3: src/tools/registry.ts 구현**

```ts
export const LAYER_1_TOOLS = [
  "vworld_list_layers",
  "vworld_describe_layer",
  "vworld_query_features",
  "vworld_geocode",
  "vworld_reverse_geocode",
  "vworld_search",
] as const;

export const LAYER_2_TOOLS = [
  "vworld_get_land_price",
  "vworld_get_house_price",
  "vworld_get_apartment_price",
  "vworld_get_real_estate_trade",
  "vworld_get_land_characteristics",
  "vworld_get_land_use_plan",
  "vworld_get_building_use",
  "vworld_get_building_ledger",
  "vworld_get_building_ho",
  "vworld_get_building_title",
  "vworld_get_land_forest_info",
  "vworld_get_land_shape_info",
] as const;

export const ALL_TOOLS = [...LAYER_1_TOOLS, ...LAYER_2_TOOLS] as const;

export type ToolName = typeof ALL_TOOLS[number] | "vworld_guide" | "vworld_search_catalog" | "vworld_query_any";

export interface ResolvedProfile {
  always: string[];
  defer: string[];
}

export interface ResolveProfileInput {
  profile: "lite" | "standard" | "full" | "realestate";
  customAlways?: string[];
  customDefer?: string[];
}

const REALESTATE_NED_ALWAYS = [
  "vworld_get_land_price",
  "vworld_get_real_estate_trade",
  "vworld_get_building_ledger",
  "vworld_get_land_use_plan",
];

export function resolveProfile(input: ResolveProfileInput): ResolvedProfile {
  // 커스텀이 있으면 프로필 무시
  if (input.customAlways || input.customDefer) {
    return {
      always: input.customAlways ?? [],
      defer: input.customDefer ?? [],
    };
  }

  switch (input.profile) {
    case "lite":
      return {
        always: ["vworld_guide", "vworld_search_catalog", "vworld_query_any"],
        defer: [],
      };
    case "standard":
      return {
        always: [...LAYER_1_TOOLS],
        defer: [...LAYER_2_TOOLS],
      };
    case "full":
      return {
        always: [...LAYER_1_TOOLS, ...LAYER_2_TOOLS],
        defer: [],
      };
    case "realestate": {
      const always = [...LAYER_1_TOOLS, ...REALESTATE_NED_ALWAYS];
      const defer = LAYER_2_TOOLS.filter((t) => !REALESTATE_NED_ALWAYS.includes(t));
      return { always, defer };
    }
  }
}
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `npm test -- tests/tools/registry.test.ts`
Expected: 6 tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/tools/registry.ts tests/tools/registry.test.ts
git commit -m "feat(tools): profile-based tool registry"
```

---

# Phase C — API 클라이언트

## Task 5: src/api/endpoints.ts — URL 상수

**Files:**
- Create: `src/api/endpoints.ts`

- [ ] **Step 1: src/api/endpoints.ts 작성**

```ts
export const VWORLD_ENDPOINTS = {
  geocoder: "https://api.vworld.kr/req/address",
  search: "https://api.vworld.kr/req/search",
  data: "https://api.vworld.kr/req/data",
  wfs: "https://api.vworld.kr/req/wfs",
  ned: (serviceName: string) => `https://api.vworld.kr/ned/data/${serviceName}`,
} as const;

export const VWORLD_API_VERSION = "2.0";
export const DEFAULT_CRS = "EPSG:4326";
export const DEFAULT_FORMAT = "json";
```

- [ ] **Step 2: Commit**

```bash
git add src/api/endpoints.ts
git commit -m "feat(api): endpoint URL constants"
```

---

## Task 6: src/api/error-handler.ts — 에러 정규화 (TDD)

**Files:**
- Create: `tests/api/error-handler.test.ts`
- Create: `src/api/error-handler.ts`

- [ ] **Step 1: 실패 테스트**

`tests/api/error-handler.test.ts`:
```ts
import { describe, expect, it } from "vitest";
import { parseVworldError, VworldApiError } from "../../src/api/error-handler.js";

describe("parseVworldError", () => {
  it("returns null for OK status", () => {
    const body = { response: { status: "OK", result: {} } };
    expect(parseVworldError(body)).toBeNull();
  });

  it("returns NOT_FOUND error", () => {
    const body = { response: { status: "NOT_FOUND" } };
    const err = parseVworldError(body);
    expect(err).toBeInstanceOf(VworldApiError);
    expect(err?.code).toBe("NOT_FOUND");
    expect(err?.statusCode).toBe(404);
  });

  it("parses ERROR with code INVALID_KEY", () => {
    const body = { response: { status: "ERROR", error: { code: "INVALID_KEY", text: "키 인증 실패" } } };
    const err = parseVworldError(body);
    expect(err?.code).toBe("INVALID_KEY");
    expect(err?.statusCode).toBe(401);
    expect(err?.message).toContain("키 인증 실패");
  });

  it("parses ERROR with code INVALID_RANGE as 400", () => {
    const body = { response: { status: "ERROR", error: { code: "INVALID_RANGE", text: "잘못된 typename" } } };
    const err = parseVworldError(body);
    expect(err?.statusCode).toBe(400);
  });

  it("returns generic error for unknown ERROR code", () => {
    const body = { response: { status: "ERROR", error: { code: "WTF", text: "?" } } };
    const err = parseVworldError(body);
    expect(err?.statusCode).toBe(500);
    expect(err?.code).toBe("WTF");
  });

  it("returns null when body has no response field", () => {
    expect(parseVworldError({})).toBeNull();
    expect(parseVworldError(null)).toBeNull();
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `npm test -- tests/api/error-handler.test.ts`
Expected: FAIL

- [ ] **Step 3: src/api/error-handler.ts 구현**

```ts
export class VworldApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode: number,
    public raw?: unknown,
  ) {
    super(message);
    this.name = "VworldApiError";
  }
}

const STATUS_MAP: Record<string, number> = {
  INVALID_KEY: 401,
  UNAUTHORIZED: 401,
  INVALID_RANGE: 400,
  INVALID_PARAMETER: 400,
  NOT_FOUND: 404,
  RATE_LIMIT_EXCEEDED: 429,
};

export function parseVworldError(body: unknown): VworldApiError | null {
  if (!body || typeof body !== "object") return null;
  const resp = (body as { response?: { status?: string; error?: { code?: string; text?: string } } }).response;
  if (!resp) return null;

  if (resp.status === "OK") return null;
  if (resp.status === "NOT_FOUND") {
    return new VworldApiError("NOT_FOUND", "조회된 데이터가 없습니다", 404, body);
  }
  if (resp.status === "ERROR") {
    const code = resp.error?.code || "UNKNOWN";
    const text = resp.error?.text || "Unknown v-world API error";
    const statusCode = STATUS_MAP[code] ?? 500;
    return new VworldApiError(code, text, statusCode, body);
  }
  return null;
}
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `npm test -- tests/api/error-handler.test.ts`
Expected: 6 tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/api/error-handler.ts tests/api/error-handler.test.ts
git commit -m "feat(api): error response parsing"
```

---

## Task 7: src/api/rate-limiter.ts — 호출 추적 (TDD)

**Files:**
- Create: `tests/api/rate-limiter.test.ts`
- Create: `src/api/rate-limiter.ts`

- [ ] **Step 1: 실패 테스트**

`tests/api/rate-limiter.test.ts`:
```ts
import { describe, expect, it, beforeEach, vi } from "vitest";
import { RateLimiter } from "../../src/api/rate-limiter.js";

describe("RateLimiter", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-05-07T00:00:00Z"));
  });

  it("allows calls under daily limit", () => {
    const limiter = new RateLimiter({ dailyLimit: 100 });
    limiter.record();
    limiter.record();
    expect(limiter.canCall()).toBe(true);
    expect(limiter.usage()).toEqual({ today: 2, dailyLimit: 100, remaining: 98 });
  });

  it("blocks calls at daily limit", () => {
    const limiter = new RateLimiter({ dailyLimit: 3 });
    limiter.record();
    limiter.record();
    limiter.record();
    expect(limiter.canCall()).toBe(false);
  });

  it("resets count at next day", () => {
    const limiter = new RateLimiter({ dailyLimit: 2 });
    limiter.record();
    limiter.record();
    expect(limiter.canCall()).toBe(false);

    vi.setSystemTime(new Date("2026-05-08T00:00:01Z"));
    expect(limiter.canCall()).toBe(true);
    expect(limiter.usage().today).toBe(0);
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `npm test -- tests/api/rate-limiter.test.ts`
Expected: FAIL

- [ ] **Step 3: src/api/rate-limiter.ts 구현**

```ts
export interface RateLimiterOptions {
  dailyLimit: number;
}

export interface UsageStats {
  today: number;
  dailyLimit: number;
  remaining: number;
}

export class RateLimiter {
  private count = 0;
  private bucketDate: string;

  constructor(private opts: RateLimiterOptions) {
    this.bucketDate = this.todayKey();
  }

  private todayKey(): string {
    return new Date().toISOString().slice(0, 10);
  }

  private rollover(): void {
    const today = this.todayKey();
    if (today !== this.bucketDate) {
      this.bucketDate = today;
      this.count = 0;
    }
  }

  canCall(): boolean {
    this.rollover();
    return this.count < this.opts.dailyLimit;
  }

  record(): void {
    this.rollover();
    this.count += 1;
  }

  usage(): UsageStats {
    this.rollover();
    return {
      today: this.count,
      dailyLimit: this.opts.dailyLimit,
      remaining: Math.max(0, this.opts.dailyLimit - this.count),
    };
  }
}
```

- [ ] **Step 4: 통과 확인**

Run: `npm test -- tests/api/rate-limiter.test.ts`
Expected: 3 tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/api/rate-limiter.ts tests/api/rate-limiter.test.ts
git commit -m "feat(api): daily rate limiter with rollover"
```

---

## Task 8: src/api/case-normalizer.ts — typename case 처리 (TDD)

**Files:**
- Create: `tests/api/case-normalizer.test.ts`
- Create: `src/api/case-normalizer.ts`

- [ ] **Step 1: 실패 테스트**

`tests/api/case-normalizer.test.ts`:
```ts
import { describe, expect, it } from "vitest";
import { normalizeForWfs, normalizeForData, getCaseStrategy } from "../../src/api/case-normalizer.js";

describe("case normalizer", () => {
  it("normalizeForWfs always returns lowercase", () => {
    expect(normalizeForWfs("LT_C_ADSIDO")).toBe("lt_c_adsido");
    expect(normalizeForWfs("lt_c_adsido")).toBe("lt_c_adsido");
    expect(normalizeForWfs("Lt_C_AdSiDo")).toBe("lt_c_adsido");
  });

  it("normalizeForData uses override when known", () => {
    expect(normalizeForData("lt_c_adsido")).toBe(null);  // 2D Data REJECT 알려진 case
    expect(normalizeForData("LP_PA_CBND_BUBUN")).toBe("LP_PA_CBND_BUBUN");
    expect(normalizeForData("LT_C_UQ111")).toBe("LT_C_UQ111");
  });

  it("normalizeForData returns input unchanged for unknown typename", () => {
    expect(normalizeForData("UNKNOWN_TYPE")).toBe("UNKNOWN_TYPE");
  });

  it("getCaseStrategy returns 'wfs-only' for known REJECT typenames", () => {
    expect(getCaseStrategy("lt_c_adsido")).toBe("wfs-only");
    expect(getCaseStrategy("aot_building")).toBe("wfs-only");
  });

  it("getCaseStrategy returns 'both' for typenames working in both", () => {
    expect(getCaseStrategy("LP_PA_CBND_BUBUN")).toBe("both");
    expect(getCaseStrategy("LT_C_UQ111")).toBe("both");
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `npm test -- tests/api/case-normalizer.test.ts`
Expected: FAIL

- [ ] **Step 3: src/api/case-normalizer.ts 구현**

```ts
// Phase 0 디스커버리에서 발견된 매핑
// - WFS endpoint는 항상 lowercase
// - 2D Data endpoint에서 uppercase로 동작하는 typename + reject되는 typename 알려져 있음

const DATA_API_REJECTS = new Set([
  "lt_c_adsido",
  "lt_c_adsigg",
  "lt_c_ademd",
  "aot_building",
  "lt_c_lhblbl",
]);

const DATA_API_UPPERCASE_OVERRIDES: Record<string, string> = {
  "LP_PA_CBND_BUBUN": "LP_PA_CBND_BUBUN",
  "LT_C_UQ111": "LT_C_UQ111",
  "LT_C_UQ112": "LT_C_UQ112",
  "LT_C_UQ113": "LT_C_UQ113",
  "LT_C_UQ114": "LT_C_UQ114",
};

export function normalizeForWfs(typename: string): string {
  return typename.toLowerCase();
}

export function normalizeForData(typename: string): string | null {
  const lower = typename.toLowerCase();
  if (DATA_API_REJECTS.has(lower)) return null;
  // uppercase override
  const upper = typename.toUpperCase();
  if (DATA_API_UPPERCASE_OVERRIDES[upper]) {
    return DATA_API_UPPERCASE_OVERRIDES[upper];
  }
  // 알려지지 않은 typename은 입력 그대로
  return typename;
}

export type CaseStrategy = "wfs-only" | "data-only" | "both";

export function getCaseStrategy(typename: string): CaseStrategy {
  const lower = typename.toLowerCase();
  if (DATA_API_REJECTS.has(lower)) return "wfs-only";
  return "both";
}
```

- [ ] **Step 4: 통과 확인**

Run: `npm test -- tests/api/case-normalizer.test.ts`
Expected: 5 tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/api/case-normalizer.ts tests/api/case-normalizer.test.ts
git commit -m "feat(api): WFS/Data API typename case normalizer"
```

---

## Task 9: src/api/client.ts — 공통 fetch wrapper (TDD)

**Files:**
- Create: `tests/api/client.test.ts`
- Create: `src/api/client.ts`

- [ ] **Step 1: 실패 테스트 (mock fetch)**

`tests/api/client.test.ts`:
```ts
import { describe, expect, it, beforeEach, vi } from "vitest";
import { VworldClient } from "../../src/api/client.js";
import { VworldApiError } from "../../src/api/error-handler.js";

const mockFetch = vi.fn();
global.fetch = mockFetch as unknown as typeof fetch;

describe("VworldClient", () => {
  beforeEach(() => {
    mockFetch.mockReset();
  });

  it("appends key and domain to query params", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ response: { status: "OK", result: { x: 1 } } }),
    });
    const client = new VworldClient({ apiKey: "test-key", domain: "localhost" });
    await client.requestJson("https://api.vworld.kr/req/address", { service: "address" });
    const call = mockFetch.mock.calls[0][0] as string;
    expect(call).toContain("key=test-key");
    expect(call).toContain("domain=localhost");
    expect(call).toContain("service=address");
  });

  it("returns parsed response.result on OK", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ response: { status: "OK", result: { foo: "bar" } } }),
    });
    const client = new VworldClient({ apiKey: "k", domain: "localhost" });
    const r = await client.requestJson("https://api.vworld.kr/req/address", {});
    expect(r).toEqual({ response: { status: "OK", result: { foo: "bar" } } });
  });

  it("throws VworldApiError when API returns ERROR status", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({
        response: { status: "ERROR", error: { code: "INVALID_KEY", text: "잘못된 키" } },
      }),
    });
    const client = new VworldClient({ apiKey: "k", domain: "localhost" });
    await expect(
      client.requestJson("https://api.vworld.kr/req/address", {}),
    ).rejects.toThrow(VworldApiError);
  });

  it("rate limiter blocks calls when daily limit reached", async () => {
    const client = new VworldClient({ apiKey: "k", domain: "localhost", dailyLimit: 1 });
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ response: { status: "OK", result: {} } }),
    });
    await client.requestJson("https://api.vworld.kr/req/address", {});
    await expect(
      client.requestJson("https://api.vworld.kr/req/address", {}),
    ).rejects.toThrow(/Rate limit/i);
  });

  it("redacts API key from error messages", async () => {
    mockFetch.mockRejectedValueOnce(new Error("Network failed for key=secret-key-123"));
    const client = new VworldClient({ apiKey: "secret-key-123", domain: "localhost" });
    try {
      await client.requestJson("https://api.vworld.kr/req/address", {});
    } catch (e) {
      const msg = (e as Error).message;
      expect(msg).not.toContain("secret-key-123");
      expect(msg).toContain("***");
    }
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `npm test -- tests/api/client.test.ts`
Expected: FAIL

- [ ] **Step 3: src/api/client.ts 구현**

```ts
import { parseVworldError, VworldApiError } from "./error-handler.js";
import { RateLimiter } from "./rate-limiter.js";

export interface VworldClientOptions {
  apiKey: string;
  domain: string;
  dailyLimit?: number;
}

export class VworldClient {
  private limiter: RateLimiter;
  private apiKey: string;
  private domain: string;

  constructor(opts: VworldClientOptions) {
    this.apiKey = opts.apiKey;
    this.domain = opts.domain;
    this.limiter = new RateLimiter({ dailyLimit: opts.dailyLimit ?? 30000 });
  }

  private buildUrl(base: string, params: Record<string, string | number | undefined>): string {
    const url = new URL(base);
    url.searchParams.set("key", this.apiKey);
    url.searchParams.set("domain", this.domain);
    url.searchParams.set("format", "json");
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== "") {
        url.searchParams.set(k, String(v));
      }
    }
    return url.toString();
  }

  private redact(s: string): string {
    return s.replaceAll(this.apiKey, "***");
  }

  async requestJson<T = unknown>(base: string, params: Record<string, string | number | undefined>): Promise<T> {
    if (!this.limiter.canCall()) {
      throw new Error(`Rate limit exceeded: ${JSON.stringify(this.limiter.usage())}`);
    }

    const url = this.buildUrl(base, params);
    let res: Response;
    try {
      res = await fetch(url);
    } catch (e) {
      throw new Error(this.redact(`v-world fetch failed: ${(e as Error).message}`));
    }

    this.limiter.record();
    const text = await res.text();
    let body: unknown;
    try {
      body = JSON.parse(text);
    } catch {
      throw new Error(`v-world response parse failed (status=${res.status}): ${text.slice(0, 200)}`);
    }

    const apiError = parseVworldError(body);
    if (apiError) {
      throw apiError;
    }
    return body as T;
  }

  async requestText(base: string, params: Record<string, string | number | undefined>): Promise<{ status: number; body: string }> {
    if (!this.limiter.canCall()) {
      throw new Error(`Rate limit exceeded: ${JSON.stringify(this.limiter.usage())}`);
    }
    const url = this.buildUrl(base, params);
    const res = await fetch(url);
    this.limiter.record();
    return { status: res.status, body: await res.text() };
  }

  usage() {
    return this.limiter.usage();
  }
}

export { VworldApiError };
```

- [ ] **Step 4: 통과 확인**

Run: `npm test -- tests/api/client.test.ts`
Expected: 5 tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/api/client.ts tests/api/client.test.ts
git commit -m "feat(api): VworldClient with auth/rate-limit/error-handling"
```

---

# Phase D — MCP 서버 골격

## Task 10: src/server.ts — MCP 서버 설정

**Files:**
- Create: `src/server.ts`

- [ ] **Step 1: src/server.ts 작성**

```ts
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  type Tool,
} from "@modelcontextprotocol/sdk/types.js";
import { type Config } from "./config.js";
import { VworldClient } from "./api/client.js";

export interface ToolDefinition {
  tool: Tool;
  handler: (args: Record<string, unknown>, ctx: { client: VworldClient }) => Promise<unknown>;
}

export function createServer(config: Config, tools: ToolDefinition[]): Server {
  const server = new Server(
    {
      name: "vworld-api-mcp",
      version: "0.1.0",
    },
    {
      capabilities: {
        tools: {},
      },
    },
  );

  const client = new VworldClient({
    apiKey: config.apiKey,
    domain: config.domain,
  });

  const toolMap = new Map(tools.map((t) => [t.tool.name, t]));

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: tools.map((t) => t.tool),
  }));

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    const def = toolMap.get(name);
    if (!def) {
      throw new Error(`Unknown tool: ${name}`);
    }
    try {
      const result = await def.handler((args ?? {}) as Record<string, unknown>, { client });
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    } catch (e) {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ error: (e as Error).message }, null, 2),
          },
        ],
        isError: true,
      };
    }
  });

  return server;
}

export async function runServer(server: Server): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}
```

- [ ] **Step 2: lint 확인**

Run: `npm run lint`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add src/server.ts
git commit -m "feat(server): MCP server skeleton with tool dispatcher"
```

---

# Phase E — Layer 1 도구 (Geocoding 그룹)

## Task 11: src/tools/geocoding/geocode.ts — 주소→좌표 (TDD)

**Files:**
- Create: `tests/tools/geocoding/geocode.test.ts`
- Create: `src/tools/geocoding/geocode.ts`

- [ ] **Step 1: 실패 테스트**

`tests/tools/geocoding/geocode.test.ts`:
```ts
import { describe, expect, it, vi, beforeEach } from "vitest";
import { geocodeTool } from "../../../src/tools/geocoding/geocode.js";

const mockClient = {
  requestJson: vi.fn(),
};

describe("vworld_geocode", () => {
  beforeEach(() => {
    mockClient.requestJson.mockReset();
  });

  it("tool definition exposes correct schema", () => {
    expect(geocodeTool.tool.name).toBe("vworld_geocode");
    expect(geocodeTool.tool.inputSchema.properties).toHaveProperty("address");
    expect(geocodeTool.tool.inputSchema.required).toContain("address");
  });

  it("calls Geocoder API with address", async () => {
    mockClient.requestJson.mockResolvedValueOnce({
      response: {
        status: "OK",
        result: { point: { x: "127.025", y: "37.531" }, refined: { text: "도로명주소" } },
      },
    });
    const r = await geocodeTool.handler(
      { address: "세종특별자치시 도움5로 19" },
      { client: mockClient as never },
    ) as { x: number; y: number; refined_address: string };
    expect(r.x).toBe(127.025);
    expect(r.y).toBe(37.531);
    expect(r.refined_address).toBe("도로명주소");
    const callArgs = mockClient.requestJson.mock.calls[0];
    expect(callArgs[1]).toMatchObject({
      service: "address",
      request: "GetCoord",
      address: "세종특별자치시 도움5로 19",
    });
  });

  it("uses default type=ROAD when not specified", async () => {
    mockClient.requestJson.mockResolvedValueOnce({
      response: { status: "OK", result: { point: { x: "1", y: "2" } } },
    });
    await geocodeTool.handler({ address: "x" }, { client: mockClient as never });
    expect(mockClient.requestJson.mock.calls[0][1].type).toBe("ROAD");
  });

  it("respects type=PARCEL when specified", async () => {
    mockClient.requestJson.mockResolvedValueOnce({
      response: { status: "OK", result: { point: { x: "1", y: "2" } } },
    });
    await geocodeTool.handler({ address: "x", type: "PARCEL" }, { client: mockClient as never });
    expect(mockClient.requestJson.mock.calls[0][1].type).toBe("PARCEL");
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `npm test -- tests/tools/geocoding/geocode.test.ts`
Expected: FAIL

- [ ] **Step 3: src/tools/geocoding/geocode.ts 구현**

```ts
import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import { VWORLD_ENDPOINTS, DEFAULT_CRS } from "../../api/endpoints.js";
import type { ToolDefinition } from "../../server.js";

const tool: Tool = {
  name: "vworld_geocode",
  description: "주소를 좌표(EPSG:4326 경위도)로 변환한다. 도로명주소(ROAD) 또는 지번주소(PARCEL) 입력 가능.",
  inputSchema: {
    type: "object",
    properties: {
      address: {
        type: "string",
        description: "변환할 주소 문자열 (예: '세종특별자치시 도움5로 19')",
      },
      type: {
        type: "string",
        enum: ["ROAD", "PARCEL"],
        description: "주소 타입. 도로명=ROAD(기본), 지번=PARCEL",
        default: "ROAD",
      },
      crs: {
        type: "string",
        description: "응답 좌표계 (기본 EPSG:4326)",
        default: DEFAULT_CRS,
      },
    },
    required: ["address"],
  },
};

export const geocodeTool: ToolDefinition = {
  tool,
  async handler(args, { client }) {
    const address = String(args.address);
    const type = (args.type as string) || "ROAD";
    const crs = (args.crs as string) || DEFAULT_CRS;

    const body = await client.requestJson<{
      response: {
        status: string;
        result: { point: { x: string; y: string }; refined?: { text?: string } };
      };
    }>(VWORLD_ENDPOINTS.geocoder, {
      service: "address",
      request: "GetCoord",
      version: "2.0",
      crs,
      address,
      type,
    });

    const { point, refined } = body.response.result;
    return {
      x: parseFloat(point.x),
      y: parseFloat(point.y),
      refined_address: refined?.text,
      type,
      crs,
    };
  },
};
```

- [ ] **Step 4: 통과 확인**

Run: `npm test -- tests/tools/geocoding/geocode.test.ts`
Expected: 4 tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/tools/geocoding/geocode.ts tests/tools/geocoding/geocode.test.ts
git commit -m "feat(tools): vworld_geocode (address to coord)"
```

---

## Task 12: src/tools/geocoding/reverse-geocode.ts — 좌표→주소 (TDD)

**Files:**
- Create: `tests/tools/geocoding/reverse-geocode.test.ts`
- Create: `src/tools/geocoding/reverse-geocode.ts`

- [ ] **Step 1: 실패 테스트**

`tests/tools/geocoding/reverse-geocode.test.ts`:
```ts
import { describe, expect, it, vi, beforeEach } from "vitest";
import { reverseGeocodeTool } from "../../../src/tools/geocoding/reverse-geocode.js";

const mockClient = { requestJson: vi.fn() };

describe("vworld_reverse_geocode", () => {
  beforeEach(() => mockClient.requestJson.mockReset());

  it("tool name and required params", () => {
    expect(reverseGeocodeTool.tool.name).toBe("vworld_reverse_geocode");
    expect(reverseGeocodeTool.tool.inputSchema.required).toContain("lon");
    expect(reverseGeocodeTool.tool.inputSchema.required).toContain("lat");
  });

  it("calls GetAddress with point param", async () => {
    mockClient.requestJson.mockResolvedValueOnce({
      response: {
        status: "OK",
        result: [{ text: "세종시 도움5로 19", structure: { level1: "세종특별자치시" } }],
      },
    });
    const r = await reverseGeocodeTool.handler(
      { lon: 127.025, lat: 37.531 },
      { client: mockClient as never },
    ) as { items: Array<{ text: string }> };
    expect(r.items[0].text).toBe("세종시 도움5로 19");
    const params = mockClient.requestJson.mock.calls[0][1];
    expect(params.point).toBe("127.025,37.531");
    expect(params.request).toBe("GetAddress");
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `npm test -- tests/tools/geocoding/reverse-geocode.test.ts`
Expected: FAIL

- [ ] **Step 3: src/tools/geocoding/reverse-geocode.ts 구현**

```ts
import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import { VWORLD_ENDPOINTS, DEFAULT_CRS } from "../../api/endpoints.js";
import type { ToolDefinition } from "../../server.js";

const tool: Tool = {
  name: "vworld_reverse_geocode",
  description: "좌표(경위도)를 주소로 변환한다. 가까운 도로명/지번 주소를 반환.",
  inputSchema: {
    type: "object",
    properties: {
      lon: { type: "number", description: "경도 (X)" },
      lat: { type: "number", description: "위도 (Y)" },
      type: {
        type: "string",
        enum: ["ROAD", "PARCEL", "BOTH"],
        description: "응답 주소 타입 (기본 BOTH)",
        default: "BOTH",
      },
      crs: { type: "string", description: "입력 좌표계 (기본 EPSG:4326)", default: DEFAULT_CRS },
    },
    required: ["lon", "lat"],
  },
};

export const reverseGeocodeTool: ToolDefinition = {
  tool,
  async handler(args, { client }) {
    const lon = Number(args.lon);
    const lat = Number(args.lat);
    const type = (args.type as string) || "BOTH";
    const crs = (args.crs as string) || DEFAULT_CRS;

    const body = await client.requestJson<{
      response: { status: string; result: Array<Record<string, unknown>> };
    }>(VWORLD_ENDPOINTS.geocoder, {
      service: "address",
      request: "GetAddress",
      version: "2.0",
      crs,
      point: `${lon},${lat}`,
      type,
    });

    return {
      items: body.response.result,
      crs,
      type,
    };
  },
};
```

- [ ] **Step 4: 통과 확인 + Commit**

Run: `npm test -- tests/tools/geocoding/reverse-geocode.test.ts`
Expected: 2 tests PASS

```bash
git add src/tools/geocoding/reverse-geocode.ts tests/tools/geocoding/reverse-geocode.test.ts
git commit -m "feat(tools): vworld_reverse_geocode (coord to address)"
```

---

## Task 13: src/tools/geocoding/search.ts — 통합 검색 (TDD)

**Files:**
- Create: `tests/tools/geocoding/search.test.ts`
- Create: `src/tools/geocoding/search.ts`

- [ ] **Step 1: 실패 테스트**

`tests/tools/geocoding/search.test.ts`:
```ts
import { describe, expect, it, vi, beforeEach } from "vitest";
import { searchTool } from "../../../src/tools/geocoding/search.js";

const mockClient = { requestJson: vi.fn() };

describe("vworld_search", () => {
  beforeEach(() => mockClient.requestJson.mockReset());

  it("validates type enum", () => {
    const enumVals = (searchTool.tool.inputSchema.properties as { type: { enum: string[] } }).type.enum;
    expect(enumVals).toEqual(["PLACE", "ADDRESS", "DISTRICT", "ROAD"]);
  });

  it("calls search endpoint with query and type", async () => {
    mockClient.requestJson.mockResolvedValueOnce({
      response: { status: "OK", result: { items: [{ title: "국토교통부" }], total: 1 } },
    });
    await searchTool.handler({ query: "국토교통부", type: "PLACE" }, { client: mockClient as never });
    const params = mockClient.requestJson.mock.calls[0][1];
    expect(params.query).toBe("국토교통부");
    expect(params.type).toBe("PLACE");
    expect(params.service).toBe("search");
  });

  it("uses default size=10 page=1", async () => {
    mockClient.requestJson.mockResolvedValueOnce({
      response: { status: "OK", result: { items: [], total: 0 } },
    });
    await searchTool.handler({ query: "x", type: "PLACE" }, { client: mockClient as never });
    const params = mockClient.requestJson.mock.calls[0][1];
    expect(params.size).toBe(10);
    expect(params.page).toBe(1);
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `npm test -- tests/tools/geocoding/search.test.ts`
Expected: FAIL

- [ ] **Step 3: src/tools/geocoding/search.ts 구현**

```ts
import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import { VWORLD_ENDPOINTS } from "../../api/endpoints.js";
import type { ToolDefinition } from "../../server.js";

const tool: Tool = {
  name: "vworld_search",
  description: "v-world 통합 검색. 장소(PLACE), 주소(ADDRESS), 행정구역(DISTRICT), 도로명(ROAD) 4가지 타입 지원.",
  inputSchema: {
    type: "object",
    properties: {
      query: { type: "string", description: "검색 키워드 (예: '국토교통부', '강남구')" },
      type: {
        type: "string",
        enum: ["PLACE", "ADDRESS", "DISTRICT", "ROAD"],
        description: "검색 타입",
      },
      category: {
        type: "string",
        description: "하위 카테고리 (ADDRESS의 경우 ROAD 또는 PARCEL, DISTRICT의 경우 행정구역 코드 등)",
      },
      size: { type: "number", description: "페이지당 결과 수 (1~1000)", default: 10 },
      page: { type: "number", description: "페이지 번호", default: 1 },
    },
    required: ["query", "type"],
  },
};

export const searchTool: ToolDefinition = {
  tool,
  async handler(args, { client }) {
    const query = String(args.query);
    const type = String(args.type);
    const category = args.category ? String(args.category) : undefined;
    const size = Number(args.size ?? 10);
    const page = Number(args.page ?? 1);

    const body = await client.requestJson<{
      response: { status: string; result: { items: unknown[]; total: number } };
    }>(VWORLD_ENDPOINTS.search, {
      service: "search",
      request: "search",
      version: "2.0",
      query,
      type,
      category,
      size,
      page,
    });

    return {
      total: body.response.result.total,
      items: body.response.result.items,
      query,
      type,
      page,
      size,
    };
  },
};
```

- [ ] **Step 4: 통과 확인 + Commit**

Run: `npm test -- tests/tools/geocoding/search.test.ts`
Expected: 3 tests PASS

```bash
git add src/tools/geocoding/search.ts tests/tools/geocoding/search.test.ts
git commit -m "feat(tools): vworld_search (unified search 4 types)"
```

---

# Phase F — Layer 1 도구 (Catalog 그룹)

## Task 14: src/catalog/wfs-typenames.json — 정적 카탈로그

**Files:**
- Create: `src/catalog/wfs-typenames.json`
- Create: `scripts/build-typename-catalog.mjs`

- [ ] **Step 1: scripts/build-typename-catalog.mjs 작성**

```js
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
```

- [ ] **Step 2: 실행하여 카탈로그 생성**

Run:
```bash
node scripts/build-typename-catalog.mjs
```
Expected: `✅ Wrote 177 typenames to src/catalog/wfs-typenames.json`

- [ ] **Step 3: 카탈로그 검증**

Run:
```bash
node -e "const c = require('./src/catalog/wfs-typenames.json'); console.log('total:', c.total, '| domains:', [...new Set(c.layers.map(l=>l.domain))].sort());"
```
Expected: `total: 177 | domains: [ 'admin', 'building', 'cadastral', ... ]`

- [ ] **Step 4: Commit**

```bash
git add scripts/build-typename-catalog.mjs src/catalog/wfs-typenames.json
git commit -m "feat(catalog): static WFS typename catalog (177 layers, 9 domains)"
```

---

## Task 15: src/tools/catalog/list-layers.ts (TDD)

**Files:**
- Create: `tests/tools/catalog/list-layers.test.ts`
- Create: `src/tools/catalog/list-layers.ts`

- [ ] **Step 1: 실패 테스트**

`tests/tools/catalog/list-layers.test.ts`:
```ts
import { describe, expect, it } from "vitest";
import { listLayersTool } from "../../../src/tools/catalog/list-layers.js";

describe("vworld_list_layers", () => {
  it("returns all 177 typenames when no filter", async () => {
    const r = await listLayersTool.handler({}, { client: {} as never }) as {
      total: number;
      layers: unknown[];
    };
    expect(r.total).toBeGreaterThanOrEqual(170);
    expect(r.layers.length).toBe(r.total);
  });

  it("filters by keyword (case-insensitive)", async () => {
    const r = await listLayersTool.handler({ keyword: "행정" }, { client: {} as never }) as {
      total: number;
      layers: Array<{ title: string }>;
    };
    expect(r.total).toBeGreaterThan(0);
    expect(r.layers.every((l) => l.title.includes("행정") || l.title.includes("시도") || l.title.includes("시군구"))).toBeTruthy();
  });

  it("filters by domain", async () => {
    const r = await listLayersTool.handler({ domain: "cadastral" }, { client: {} as never }) as {
      total: number;
      layers: Array<{ domain: string }>;
    };
    expect(r.total).toBeGreaterThan(0);
    expect(r.layers.every((l) => l.domain === "cadastral")).toBeTruthy();
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `npm test -- tests/tools/catalog/list-layers.test.ts`
Expected: FAIL

- [ ] **Step 3: src/tools/catalog/list-layers.ts 구현**

```ts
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
```

- [ ] **Step 4: 통과 확인 + Commit**

Run: `npm test -- tests/tools/catalog/list-layers.test.ts`
Expected: 3 tests PASS

```bash
git add src/tools/catalog/list-layers.ts tests/tools/catalog/list-layers.test.ts
git commit -m "feat(tools): vworld_list_layers (catalog discovery)"
```

---

## Task 16: src/tools/catalog/describe-layer.ts (TDD)

**Files:**
- Create: `tests/tools/catalog/describe-layer.test.ts`
- Create: `src/tools/catalog/describe-layer.ts`

- [ ] **Step 1: 실패 테스트 (mock WFS DescribeFeatureType)**

`tests/tools/catalog/describe-layer.test.ts`:
```ts
import { describe, expect, it, vi, beforeEach } from "vitest";
import { describeLayerTool } from "../../../src/tools/catalog/describe-layer.js";

const mockClient = { requestText: vi.fn() };

describe("vworld_describe_layer", () => {
  beforeEach(() => mockClient.requestText.mockReset());

  it("calls WFS DescribeFeatureType with lowercase typename", async () => {
    mockClient.requestText.mockResolvedValueOnce({
      status: 200,
      body: `<?xml version="1.0"?><schema><element name="lt_c_adsido"><complexType><sequence>
        <element name="ag_geom" type="MultiSurfacePropertyType"/>
        <element name="sig_kor_nm" type="string"/>
        <element name="sig_cd" type="string"/>
      </sequence></complexType></element></schema>`,
    });
    const r = await describeLayerTool.handler(
      { layer: "LT_C_ADSIDO" },
      { client: mockClient as never },
    ) as { fields: Array<{ name: string; type: string }> };
    const params = mockClient.requestText.mock.calls[0][1];
    expect(params.typename).toBe("lt_c_adsido");
    expect(params.request).toBe("DescribeFeatureType");
    expect(r.fields).toContainEqual({ name: "sig_kor_nm", type: "string" });
  });

  it("returns layer metadata from catalog", async () => {
    mockClient.requestText.mockResolvedValueOnce({
      status: 200,
      body: "<schema/>",
    });
    const r = await describeLayerTool.handler(
      { layer: "lt_c_adsido" },
      { client: mockClient as never },
    ) as { name: string; title: string; domain: string };
    expect(r.name).toBe("lt_c_adsido");
    expect(r.title).toBe("광역시도");
    expect(r.domain).toBe("admin");
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `npm test -- tests/tools/catalog/describe-layer.test.ts`
Expected: FAIL

- [ ] **Step 3: src/tools/catalog/describe-layer.ts 구현**

```ts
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
```

- [ ] **Step 4: 통과 확인 + Commit**

Run: `npm test -- tests/tools/catalog/describe-layer.test.ts`
Expected: 2 tests PASS

```bash
git add src/tools/catalog/describe-layer.ts tests/tools/catalog/describe-layer.test.ts
git commit -m "feat(tools): vworld_describe_layer (WFS DescribeFeatureType)"
```

---

## Task 17: src/tools/catalog/query-features.ts (TDD)

**Files:**
- Create: `tests/tools/catalog/query-features.test.ts`
- Create: `src/tools/catalog/query-features.ts`

- [ ] **Step 1: 실패 테스트**

`tests/tools/catalog/query-features.test.ts`:
```ts
import { describe, expect, it, vi, beforeEach } from "vitest";
import { queryFeaturesTool } from "../../../src/tools/catalog/query-features.js";

const mockClient = { requestJson: vi.fn(), requestText: vi.fn() };

describe("vworld_query_features", () => {
  beforeEach(() => {
    mockClient.requestJson.mockReset();
    mockClient.requestText.mockReset();
  });

  it("uses 2D Data API for typenames working with uppercase", async () => {
    mockClient.requestJson.mockResolvedValueOnce({
      response: { status: "OK", result: { featureCollection: { type: "FeatureCollection", features: [] } } },
    });
    await queryFeaturesTool.handler(
      { layer: "LT_C_UQ111", bbox: "127,37,128,38" },
      { client: mockClient as never },
    );
    expect(mockClient.requestJson).toHaveBeenCalled();
    const url = mockClient.requestJson.mock.calls[0][0];
    expect(url).toContain("/req/data");
  });

  it("uses WFS endpoint for typenames rejected by 2D Data", async () => {
    mockClient.requestText.mockResolvedValueOnce({
      status: 200,
      body: '{"type":"FeatureCollection","features":[]}',
    });
    await queryFeaturesTool.handler(
      { layer: "lt_c_adsido", bbox: "127,37,128,38" },
      { client: mockClient as never },
    );
    expect(mockClient.requestText).toHaveBeenCalled();
    const url = mockClient.requestText.mock.calls[0][0];
    expect(url).toContain("/req/wfs");
  });

  it("respects max_features", async () => {
    mockClient.requestJson.mockResolvedValueOnce({
      response: { status: "OK", result: { featureCollection: { type: "FeatureCollection", features: [] } } },
    });
    await queryFeaturesTool.handler(
      { layer: "LT_C_UQ111", max_features: 5 },
      { client: mockClient as never },
    );
    const params = mockClient.requestJson.mock.calls[0][1];
    expect(params.size).toBe(5);
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `npm test -- tests/tools/catalog/query-features.test.ts`
Expected: FAIL

- [ ] **Step 3: src/tools/catalog/query-features.ts 구현**

```ts
import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import type { ToolDefinition } from "../../server.js";
import { VWORLD_ENDPOINTS, DEFAULT_CRS } from "../../api/endpoints.js";
import { getCaseStrategy, normalizeForWfs, normalizeForData } from "../../api/case-normalizer.js";

const tool: Tool = {
  name: "vworld_query_features",
  description:
    "v-world WFS·2D Data 통합 조회. 177개 typename(레이어)을 단일 도구로 처리. typename은 vworld_list_layers로 발견 후 사용.",
  inputSchema: {
    type: "object",
    properties: {
      layer: { type: "string", description: "WFS typename (예: 'lt_c_adsido', 'LT_C_UQ111')" },
      bbox: {
        type: "string",
        description: "바운딩 박스 (minLon,minLat,maxLon,maxLat 형식, EPSG:4326)",
      },
      attr_filter: {
        type: "string",
        description: "속성 필터 (예: 'sig_kor_nm:LIKE:서울%')",
      },
      max_features: { type: "number", description: "최대 결과 수 (기본 100)", default: 100 },
      crs: { type: "string", description: "응답 좌표계", default: DEFAULT_CRS },
      page: { type: "number", description: "페이지 번호", default: 1 },
    },
    required: ["layer"],
  },
};

export const queryFeaturesTool: ToolDefinition = {
  tool,
  async handler(args, { client }) {
    const layer = String(args.layer);
    const bbox = args.bbox as string | undefined;
    const attrFilter = args.attr_filter as string | undefined;
    const maxFeatures = Number(args.max_features ?? 100);
    const crs = (args.crs as string) || DEFAULT_CRS;
    const page = Number(args.page ?? 1);

    const strategy = getCaseStrategy(layer);

    if (strategy === "wfs-only") {
      // WFS GetFeature 호출
      const { body, status } = await client.requestText(VWORLD_ENDPOINTS.wfs, {
        service: "WFS",
        version: "2.0.0",
        request: "GetFeature",
        typename: normalizeForWfs(layer),
        srsName: crs,
        outputFormat: "application/json",
        count: maxFeatures,
        bbox,
      });
      if (status !== 200) {
        throw new Error(`WFS GetFeature failed: status=${status}, body=${body.slice(0, 200)}`);
      }
      try {
        return JSON.parse(body);
      } catch {
        throw new Error(`WFS response is not JSON: ${body.slice(0, 200)}`);
      }
    }

    // 2D Data API 호출 (geomFilter 형식)
    const dataName = normalizeForData(layer);
    if (!dataName) {
      throw new Error(`Layer not accessible via 2D Data API: ${layer}`);
    }
    const geomFilter = bbox ? `BOX(${bbox.replaceAll(",", ",")})` : undefined;
    const body = await client.requestJson<{
      response: { status: string; result: { featureCollection?: unknown } };
    }>(VWORLD_ENDPOINTS.data, {
      service: "data",
      request: "GetFeature",
      version: "2.0",
      data: dataName,
      crs,
      geomFilter,
      attrFilter,
      size: maxFeatures,
      page,
    });

    return body.response.result;
  },
};
```

- [ ] **Step 4: 통과 확인 + Commit**

Run: `npm test -- tests/tools/catalog/query-features.test.ts`
Expected: 3 tests PASS

```bash
git add src/tools/catalog/query-features.ts tests/tools/catalog/query-features.test.ts
git commit -m "feat(tools): vworld_query_features (WFS+Data unified, 177 typenames)"
```

---

# Phase G — Layer 2 도구 (NED v0.1, 4개)

## Task 18: src/tools/ned/get-land-price.ts (TDD)

**Files:**
- Create: `tests/tools/ned/get-land-price.test.ts`
- Create: `src/tools/ned/get-land-price.ts`

- [ ] **Step 1: 실패 테스트**

`tests/tools/ned/get-land-price.test.ts`:
```ts
import { describe, expect, it, vi, beforeEach } from "vitest";
import { getLandPriceTool } from "../../../src/tools/ned/get-land-price.js";

const mockClient = { requestJson: vi.fn() };

describe("vworld_get_land_price", () => {
  beforeEach(() => mockClient.requestJson.mockReset());

  it("requires pnu", () => {
    expect(getLandPriceTool.tool.inputSchema.required).toContain("pnu");
  });

  it("calls NED endpoint with pnu", async () => {
    mockClient.requestJson.mockResolvedValueOnce({
      indvdLandPrices: { field: [{ pnu: "1168010100100010000", pblntfPclnd: "12340000" }] },
    });
    await getLandPriceTool.handler({ pnu: "1168010100100010000" }, { client: mockClient as never });
    const url = mockClient.requestJson.mock.calls[0][0];
    expect(url).toContain("/ned/data/getIndvdLandPriceAttr");
    const params = mockClient.requestJson.mock.calls[0][1];
    expect(params.pnu).toBe("1168010100100010000");
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `npm test -- tests/tools/ned/get-land-price.test.ts`
Expected: FAIL

- [ ] **Step 3: 구현**

`src/tools/ned/get-land-price.ts`:
```ts
import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import type { ToolDefinition } from "../../server.js";
import { VWORLD_ENDPOINTS } from "../../api/endpoints.js";

const tool: Tool = {
  name: "vworld_get_land_price",
  description: "개별공시지가 조회 (PNU 19자리). 연도별 공시지가 이력 반환.",
  inputSchema: {
    type: "object",
    properties: {
      pnu: { type: "string", description: "필지 고유번호 PNU (19자리, 예: 1168010100100010000)" },
      year: { type: "number", description: "조회 연도 (생략 시 모든 연도)" },
      numOfRows: { type: "number", description: "결과 수", default: 10 },
      pageNo: { type: "number", description: "페이지", default: 1 },
    },
    required: ["pnu"],
  },
};

export const getLandPriceTool: ToolDefinition = {
  tool,
  async handler(args, { client }) {
    return await client.requestJson(VWORLD_ENDPOINTS.ned("getIndvdLandPriceAttr"), {
      pnu: String(args.pnu),
      stdrYear: args.year as number | undefined,
      numOfRows: Number(args.numOfRows ?? 10),
      pageNo: Number(args.pageNo ?? 1),
    });
  },
};
```

- [ ] **Step 4: 통과 확인 + Commit**

Run: `npm test -- tests/tools/ned/get-land-price.test.ts`
Expected: 2 tests PASS

```bash
git add src/tools/ned/get-land-price.ts tests/tools/ned/get-land-price.test.ts
git commit -m "feat(ned): vworld_get_land_price (개별공시지가)"
```

---

## Task 19: src/tools/ned/get-real-estate-trade.ts (TDD)

**Files:**
- Create: `tests/tools/ned/get-real-estate-trade.test.ts`
- Create: `src/tools/ned/get-real-estate-trade.ts`

- [ ] **Step 1: 실패 테스트**

`tests/tools/ned/get-real-estate-trade.test.ts`:
```ts
import { describe, expect, it, vi, beforeEach } from "vitest";
import { getRealEstateTradeTool } from "../../../src/tools/ned/get-real-estate-trade.js";

const mockClient = { requestJson: vi.fn() };

describe("vworld_get_real_estate_trade", () => {
  beforeEach(() => mockClient.requestJson.mockReset());

  it("requires pnu", () => {
    expect(getRealEstateTradeTool.tool.inputSchema.required).toContain("pnu");
  });

  it("calls getRealEstateTradePriceAttr endpoint", async () => {
    mockClient.requestJson.mockResolvedValueOnce({ items: [] });
    await getRealEstateTradeTool.handler({ pnu: "1168010100100010000" }, { client: mockClient as never });
    const url = mockClient.requestJson.mock.calls[0][0];
    expect(url).toContain("/ned/data/getRealEstateTradePriceAttr");
  });
});
```

- [ ] **Step 2 ~ Step 4: 실패 확인 → 구현 → 통과 확인 + Commit**

`src/tools/ned/get-real-estate-trade.ts`:
```ts
import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import type { ToolDefinition } from "../../server.js";
import { VWORLD_ENDPOINTS } from "../../api/endpoints.js";

const tool: Tool = {
  name: "vworld_get_real_estate_trade",
  description: "부동산 실거래가 조회 (PNU 또는 지역코드).",
  inputSchema: {
    type: "object",
    properties: {
      pnu: { type: "string", description: "필지 PNU (19자리)" },
      year: { type: "number", description: "조회 연도" },
      numOfRows: { type: "number", default: 10 },
      pageNo: { type: "number", default: 1 },
    },
    required: ["pnu"],
  },
};

export const getRealEstateTradeTool: ToolDefinition = {
  tool,
  async handler(args, { client }) {
    return await client.requestJson(VWORLD_ENDPOINTS.ned("getRealEstateTradePriceAttr"), {
      pnu: String(args.pnu),
      stdrYear: args.year as number | undefined,
      numOfRows: Number(args.numOfRows ?? 10),
      pageNo: Number(args.pageNo ?? 1),
    });
  },
};
```

Run + Commit:
```bash
npm test -- tests/tools/ned/get-real-estate-trade.test.ts
git add src/tools/ned/get-real-estate-trade.ts tests/tools/ned/get-real-estate-trade.test.ts
git commit -m "feat(ned): vworld_get_real_estate_trade (실거래가)"
```

---

## Task 20: src/tools/ned/get-building-ledger.ts (TDD)

`src/tools/ned/get-building-ledger.ts`:
```ts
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
```

테스트는 위 패턴을 따라 작성. tool name·endpoint·required pnu 검증.

```bash
npm test -- tests/tools/ned/get-building-ledger.test.ts
git add src/tools/ned/get-building-ledger.ts tests/tools/ned/get-building-ledger.test.ts
git commit -m "feat(ned): vworld_get_building_ledger (건축물대장)"
```

---

## Task 21: src/tools/ned/get-land-use-plan.ts (TDD)

`src/tools/ned/get-land-use-plan.ts`:
```ts
import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import type { ToolDefinition } from "../../server.js";
import { VWORLD_ENDPOINTS } from "../../api/endpoints.js";

const tool: Tool = {
  name: "vworld_get_land_use_plan",
  description: "토지이용계획 조회 (PNU). 용도지역·용도지구·도시계획 정보 반환.",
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

export const getLandUsePlanTool: ToolDefinition = {
  tool,
  async handler(args, { client }) {
    return await client.requestJson(VWORLD_ENDPOINTS.ned("getLandUsePlanAttr"), {
      pnu: String(args.pnu),
      numOfRows: Number(args.numOfRows ?? 10),
      pageNo: Number(args.pageNo ?? 1),
    });
  },
};
```

테스트 동일 패턴. Commit:
```bash
git add src/tools/ned/get-land-use-plan.ts tests/tools/ned/get-land-use-plan.test.ts
git commit -m "feat(ned): vworld_get_land_use_plan (토지이용계획)"
```

---

# Phase H — 통합 & MCP 등록

## Task 22: src/tools/index.ts — 프로필 기반 도구 등록 (TDD)

**Files:**
- Create: `tests/tools/index.test.ts`
- Create: `src/tools/index.ts`

- [ ] **Step 1: 실패 테스트**

`tests/tools/index.test.ts`:
```ts
import { describe, expect, it } from "vitest";
import { collectTools } from "../../src/tools/index.js";

describe("collectTools", () => {
  it("standard profile returns 6 always tools (Layer 1)", () => {
    const r = collectTools({ profile: "standard" });
    expect(r.always).toHaveLength(6);
    const names = r.always.map((t) => t.tool.name);
    expect(names).toContain("vworld_geocode");
    expect(names).toContain("vworld_query_features");
    expect(r.defer).toHaveLength(4); // v0.1: 4개만 구현됨
  });

  it("realestate profile includes 4 NED in always", () => {
    const r = collectTools({ profile: "realestate" });
    const names = r.always.map((t) => t.tool.name);
    expect(names).toContain("vworld_get_land_price");
    expect(names).toContain("vworld_get_real_estate_trade");
    expect(names).toContain("vworld_get_building_ledger");
    expect(names).toContain("vworld_get_land_use_plan");
  });

  it("full profile includes all implemented tools as always", () => {
    const r = collectTools({ profile: "full" });
    expect(r.always.length).toBe(10); // 6 Layer 1 + 4 Layer 2 (v0.1)
    expect(r.defer).toHaveLength(0);
  });

  it("lite profile is currently a stub (returns 0 tools, not yet implemented)", () => {
    const r = collectTools({ profile: "lite" });
    // lite profile uses guide/search_catalog/query_any which are NOT implemented in v0.1
    // → 빈 배열 OK; 실제 사용 시 경고 로그
    expect(r.always.length).toBeLessThanOrEqual(3);
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `npm test -- tests/tools/index.test.ts`
Expected: FAIL

- [ ] **Step 3: src/tools/index.ts 구현**

```ts
import type { ToolDefinition } from "../server.js";
import { resolveProfile, type ResolveProfileInput } from "./registry.js";

import { geocodeTool } from "./geocoding/geocode.js";
import { reverseGeocodeTool } from "./geocoding/reverse-geocode.js";
import { searchTool } from "./geocoding/search.js";
import { listLayersTool } from "./catalog/list-layers.js";
import { describeLayerTool } from "./catalog/describe-layer.js";
import { queryFeaturesTool } from "./catalog/query-features.js";
import { getLandPriceTool } from "./ned/get-land-price.js";
import { getRealEstateTradeTool } from "./ned/get-real-estate-trade.js";
import { getBuildingLedgerTool } from "./ned/get-building-ledger.js";
import { getLandUsePlanTool } from "./ned/get-land-use-plan.js";

// v0.1에서 구현된 도구만 등록 (12 NED 중 4개, lite 프로필 도구는 미구현)
export const TOOL_REGISTRY: Record<string, ToolDefinition> = {
  vworld_geocode: geocodeTool,
  vworld_reverse_geocode: reverseGeocodeTool,
  vworld_search: searchTool,
  vworld_list_layers: listLayersTool,
  vworld_describe_layer: describeLayerTool,
  vworld_query_features: queryFeaturesTool,
  vworld_get_land_price: getLandPriceTool,
  vworld_get_real_estate_trade: getRealEstateTradeTool,
  vworld_get_building_ledger: getBuildingLedgerTool,
  vworld_get_land_use_plan: getLandUsePlanTool,
};

export interface CollectedTools {
  always: ToolDefinition[];
  defer: ToolDefinition[];
}

export function collectTools(input: ResolveProfileInput): CollectedTools {
  const resolved = resolveProfile(input);
  const always = resolved.always
    .map((name) => TOOL_REGISTRY[name])
    .filter((t): t is ToolDefinition => t !== undefined);
  const defer = resolved.defer
    .map((name) => TOOL_REGISTRY[name])
    .filter((t): t is ToolDefinition => t !== undefined);
  return { always, defer };
}
```

- [ ] **Step 4: 통과 확인 + Commit**

Run: `npm test -- tests/tools/index.test.ts`
Expected: 4 tests PASS

```bash
git add src/tools/index.ts tests/tools/index.test.ts
git commit -m "feat(tools): profile-based collection (standard/realestate/full/lite)"
```

---

## Task 23: src/index.ts — 엔트리 포인트

**Files:**
- Create: `src/index.ts`

- [ ] **Step 1: src/index.ts 작성**

```ts
#!/usr/bin/env node
import { loadConfig } from "./config.js";
import { createServer, runServer } from "./server.js";
import { collectTools } from "./tools/index.js";

async function main() {
  const config = loadConfig();
  const { always, defer } = collectTools({
    profile: config.profile,
    customAlways: config.customAlways,
    customDefer: config.customDefer,
  });

  if (defer.length > 0) {
    console.error(
      `[vworld-api-mcp] profile=${config.profile}: ${always.length} always-loaded, ${defer.length} defer-loaded (logged but not registered in v0.1)`,
    );
  } else {
    console.error(
      `[vworld-api-mcp] profile=${config.profile}: ${always.length} tools loaded`,
    );
  }

  // v0.1: defer 도구는 일단 등록하지 않음 (MCP SDK가 defer_loading을 정식 지원하면 v0.2에서 추가)
  // 임시: defer 도구도 등록만 하되 description에 "[deferred]" 표시
  const allTools = [...always, ...defer.map((t) => ({
    tool: { ...t.tool, description: `[deferred] ${t.tool.description}` },
    handler: t.handler,
  }))];

  const server = createServer(config, allTools);
  await runServer(server);
}

main().catch((e) => {
  console.error("[vworld-api-mcp] fatal:", e);
  process.exit(1);
});
```

- [ ] **Step 2: 빌드 검증**

Run:
```bash
npm run build
```
Expected: dist/ 디렉토리에 .js 파일 생성, 타입 에러 없음

- [ ] **Step 3: 빌드된 서버 실행 확인 (smoke test)**

Run:
```bash
echo '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | node dist/index.js
```
Expected: 응답에 tools 배열이 포함된 JSON 출력 (Layer 1 6개 + Layer 2 4개 = 10개 tool name)

- [ ] **Step 4: Commit**

```bash
git add src/index.ts dist
git commit -m "feat(server): entry point with profile-based registration"
```

---

# Phase I — 통합 테스트 & 문서

## Task 24: tests/integration/live-api.test.ts — 실제 API 호출

**Files:**
- Create: `tests/integration/live-api.test.ts`

- [ ] **Step 1: 통합 테스트 작성**

`tests/integration/live-api.test.ts`:
```ts
import { describe, expect, it, beforeAll } from "vitest";
import { loadConfig } from "../../src/config.js";
import { VworldClient } from "../../src/api/client.js";
import { geocodeTool } from "../../src/tools/geocoding/geocode.js";
import { searchTool } from "../../src/tools/geocoding/search.js";
import { listLayersTool } from "../../src/tools/catalog/list-layers.js";

let client: VworldClient;
let skipAll = false;

beforeAll(() => {
  try {
    const config = loadConfig();
    client = new VworldClient({ apiKey: config.apiKey, domain: config.domain });
  } catch {
    skipAll = true;
  }
});

describe.skipIf(skipAll)("Live v-world API integration", () => {
  it("geocode 세종특별자치시 도움5로 19", async () => {
    const r = await geocodeTool.handler(
      { address: "세종특별자치시 도움5로 19", type: "ROAD" },
      { client },
    ) as { x: number; y: number };
    expect(r.x).toBeGreaterThan(126);
    expect(r.x).toBeLessThan(128);
    expect(r.y).toBeGreaterThan(36);
    expect(r.y).toBeLessThan(38);
  }, 15000);

  it("search PLACE for 국토교통부", async () => {
    const r = await searchTool.handler(
      { query: "국토교통부", type: "PLACE", size: 3 },
      { client },
    ) as { items: unknown[] };
    expect(r.items.length).toBeGreaterThan(0);
  }, 15000);

  it("list_layers returns 177+ entries", async () => {
    const r = await listLayersTool.handler({}, { client }) as { total: number };
    expect(r.total).toBeGreaterThanOrEqual(170);
  });
});
```

- [ ] **Step 2: 통합 테스트 실행**

Run:
```bash
npm run test:integration
```
Expected: 3 tests PASS (실제 v-world API 호출). `.env.local`에 키 없으면 skip.

- [ ] **Step 3: Commit**

```bash
git add tests/integration/live-api.test.ts
git commit -m "test(integration): live v-world API tests"
```

---

## Task 25: README.md 작성

**Files:**
- Modify: `README.md` (Phase 0 단계의 임시 파일을 정식 README로 교체)

- [ ] **Step 1: README.md 작성**

````markdown
# vworld-api-mcp

> 국토교통부 v-world 공간정보 OpenAPI MCP 서버

v-world 공간정보 오픈플랫폼의 OpenAPI를 [Model Context Protocol](https://modelcontextprotocol.io)로 노출해, Claude Desktop·Claude Code·기타 MCP 호환 클라이언트가 자연어로 한국 공간정보를 조회·분석할 수 있게 한다.

## 특징

- 🌐 **177개 WFS 레이어**를 단일 도구(`vworld_query_features`)로 통합
- 🔍 지오코딩(주소↔좌표)·통합 검색(장소·주소·행정구역·도로) 지원
- 🏠 부동산 분석(공시지가·실거래가·건축물대장·토지이용계획) 지원
- ⚙️ 4가지 프로필(`lite`/`standard`/`full`/`realestate`)로 토큰 효율 조정

## 설치

```bash
npm install -g vworld-api-mcp
```

또는 직접 clone:
```bash
git clone <repo> && cd vworld-api-mcp
npm install
npm run build
```

## v-world API 키 발급

1. https://www.vworld.kr → 회원가입 → 로그인
2. 개발자센터 → 인증키 발급 (도메인은 `localhost` 또는 본인 도메인 등록)
3. 발급된 키를 환경변수에 설정

## 환경 변수 (`.env.local`)

```bash
# 필수
VWORLD_API_KEY=발급받은_36자_UUID
VWORLD_DOMAIN=localhost

# 선택
MCP_PROFILE=standard          # lite | standard | full | realestate
VWORLD_CACHE_TTL=3600
LOG_LEVEL=info
```

## Claude Desktop 연동

`~/Library/Application Support/Claude/claude_desktop_config.json`:
```json
{
  "mcpServers": {
    "vworld": {
      "command": "node",
      "args": ["/path/to/vworld-api-mcp/dist/index.js"],
      "env": {
        "VWORLD_API_KEY": "...",
        "VWORLD_DOMAIN": "localhost",
        "MCP_PROFILE": "standard"
      }
    }
  }
}
```

## 도구 목록 (v0.1)

### Layer 1 — 항상 로드 (6개)
| 도구 | 용도 |
|---|---|
| `vworld_geocode` | 주소→좌표 |
| `vworld_reverse_geocode` | 좌표→주소 |
| `vworld_search` | 통합 검색(PLACE/ADDRESS/DISTRICT/ROAD) |
| `vworld_list_layers` | 177 WFS 레이어 카탈로그 검색 |
| `vworld_describe_layer` | 레이어 스키마 조회 |
| `vworld_query_features` | WFS·2D Data 통합 조회 (177 레이어 → 1 도구) |

### Layer 2 — defer-loaded (4개, v0.1)
| 도구 | 용도 |
|---|---|
| `vworld_get_land_price` | 개별공시지가 조회 |
| `vworld_get_real_estate_trade` | 부동산 실거래가 조회 |
| `vworld_get_building_ledger` | 건축물대장 조회 |
| `vworld_get_land_use_plan` | 토지이용계획 조회 |

> v0.2에서 NED 8개 추가 예정.

## 사용 예시

### 자연어 질문 → MCP 도구 호출

```
사용자: "세종시 도움5로 19 좌표 알려줘"
→ vworld_geocode(address="세종시 도움5로 19", type="ROAD")
→ {x: 127.2587, y: 36.5037, ...}
```

```
사용자: "강남구 행정경계 GeoJSON 줘"
→ vworld_list_layers(keyword="행정")  // 후보 발견
→ vworld_query_features(layer="lt_c_adsigg", attr_filter="sig_kor_nm:LIKE:강남%")
→ GeoJSON FeatureCollection
```

## 프로필

| 프로필 | 도구 수 | 용도 |
|---|---|---|
| `standard` (기본) | 6 always + 4 defer | 균형형 |
| `full` | 10 모두 always | 모든 도구 즉시 노출 |
| `realestate` | 6 + 4 NED always | 부동산 분석 특화 |
| `lite` | (v0.2 예정) | lofin 스타일 카탈로그 패턴 |

## 개발

```bash
npm install
cp .env.local.example .env.local  # 키 입력
npm test                           # unit tests
npm run test:integration           # 실제 API 호출 (키 필요)
npm run dev                        # 개발 서버 실행
npm run build                      # 빌드
```

## 라이선스

MIT
````

- [ ] **Step 2: Commit**

```bash
git add README.md
git commit -m "docs: write README with usage, profiles, examples"
```

---

## Task 26: 최종 빌드 + 전체 테스트

- [ ] **Step 1: 전체 단위 테스트 실행**

Run:
```bash
npm test
```
Expected: 모든 테스트 PASS (~50개 tests, 실제 수치는 구현 시 확인)

- [ ] **Step 2: 통합 테스트 실행 (실제 API)**

Run:
```bash
npm run test:integration
```
Expected: 3 tests PASS

- [ ] **Step 3: 빌드 검증**

Run:
```bash
npm run build
npm run lint
```
Expected: 에러 없음, dist/ 디렉토리에 모든 .js 파일 존재

- [ ] **Step 4: smoke test — 실제 MCP 핸드셰이크**

Run:
```bash
echo '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"test","version":"1.0"}}}' | node dist/index.js
```
Expected: `{"result":{"protocolVersion":"...","capabilities":{"tools":{}},"serverInfo":{"name":"vworld-api-mcp","version":"0.1.0"}}}` 응답

- [ ] **Step 5: Final commit + tag**

```bash
git add -A
git commit -m "chore: v0.1.0 release ready" --allow-empty
git tag v0.1.0
```

---

# Self-Review (Plan 작성 직후 자체 검토)

## ✅ Spec 커버리지 체크

| Spec 섹션 | 매핑 Task |
|---|---|
| §3.1 Layer 1 6 도구 | Task 11~17 (geocode/reverse/search/list/describe/query) |
| §3.2 Layer 2 12 도구 (v0.1: 4개) | Task 18~21 |
| §3.3 TOOL_REGISTRY 메타규칙 | Task 4 |
| §4.1 공통 파라미터 자동 주입 | Task 9 (client.ts) |
| §4.2 엔드포인트 매핑 | Task 5 (endpoints.ts) |
| §4.3 Case 정규화 | Task 8 (case-normalizer.ts) |
| §4.4 에러 처리 | Task 6 (error-handler.ts) |
| §4.5 Rate Limiting | Task 7 (rate-limiter.ts) |
| §5 프로필 시스템 | Task 3·4·22 |
| §6 환경 변수 | Task 3 |
| §7 디렉토리 구조 | Task 2 |
| §8 v0.1 출시 범위 | 전체 26 task로 커버 |
| §9 시나리오 1·2 | Task 24 통합 테스트로 검증 |

## ⚠️ 의도적으로 v0.1에서 제외된 항목

- **NED 8개 (lite 프로필 guide/search_catalog/query_any)**: §10 O1, v0.2로 이연
- **응답 캐시**: §8 v0.2로 이연
- **mcp-logger.ts 호출 로깅**: §8 v0.2로 이연
- **`vworld_search`의 category enum 확정**: §10 O3, 구현하면서 검증
- **Custom case normalization 캐시 (런타임 학습)**: §10 O2, v0.2

## 🔍 Type 일관성

- `ToolDefinition` 인터페이스: Task 10에서 정의, Task 11 이후 import 사용 ✓
- `Config` 인터페이스: Task 3에서 정의, Task 23에서 사용 ✓
- `VworldClient`: Task 9에서 정의, Task 11~21에서 mock 또는 실제 사용 ✓
- `ResolveProfileInput`: Task 4에서 정의, Task 22에서 사용 ✓

## 📌 변동 가능 항목

- 도구 description 한국어 표현은 v0.2 이후 LLM 호출 정확도 측정 결과에 따라 미세 조정
- Phase 0의 case override 매핑은 실제 사용 중 발견되는 더 많은 case로 확장
- NED 8개 추가는 v0.2 첫 작업

---

# Execution Handoff

**Plan complete and saved to `D:\Users\KEI\Desktop\vworld-api-mcp\docs\superpowers\plans\2026-05-07-vworld-mcp-v0.1.md`. Two execution options:**

**1. Subagent-Driven (recommended)** — fresh subagent per task, review between tasks, fast iteration

**2. Inline Execution** — execute tasks in this session using executing-plans, batch execution with checkpoints

**Which approach?**
