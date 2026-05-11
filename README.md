# vworld-api-mcp

> 국토교통부 v-world 공간정보 OpenAPI MCP 서버

v-world 공간정보 오픈플랫폼의 OpenAPI를 [Model Context Protocol](https://modelcontextprotocol.io)로 노출해, Claude Desktop·Claude Code·기타 MCP 호환 클라이언트가 자연어로 한국 공간정보를 조회·분석할 수 있게 한다.

## 특징

- 🌐 **177개 WFS 레이어**를 단일 도구(`vworld_query_features`)로 통합
- 🔍 지오코딩(주소↔좌표)·통합 검색(장소·주소·행정구역·도로) 지원
- 🏠 부동산 분석(공시지가·실거래가·건축물대장·토지이용계획) 지원
- 🗺️ **NED 12/12 전체 커버리지** — 개별·공동주택가격, 토지특성/형상/임야, 건축물 표제부·호수·용도 지원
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

## 도구 목록 (v0.3)

### Layer 1 — 항상 로드 (8개)
| 도구 | 용도 |
|---|---|
| `vworld_geocode` | 주소→좌표 |
| `vworld_reverse_geocode` | 좌표→주소 |
| `vworld_search` | 통합 검색(PLACE/ADDRESS/DISTRICT/ROAD) |
| `vworld_list_layers` | 177 WFS 레이어 카탈로그 검색 |
| `vworld_describe_layer` | 레이어 스키마 조회 |
| `vworld_query_features` | WFS·2D Data 통합 조회 (177 레이어 → 1 도구) |
| `vworld_get_static_map_url` | StaticMap PNG 지도 URL 생성 (center+zoom) |
| `vworld_get_wms_url` | WMS PNG 지도 URL 생성 (영역 bbox 지정) |

### Layer 2 — NED 국가중점데이터 (12개, v0.2 — 12/12 전체 커버리지)
| 도구 | 용도 |
|---|---|
| `vworld_get_land_price` | 개별공시지가 조회 |
| `vworld_get_house_price` | 개별주택가격 조회 |
| `vworld_get_apartment_price` | 공동주택가격 조회 |
| `vworld_get_real_estate_trade` | 부동산 실거래가 조회 |
| `vworld_get_land_characteristics` | 토지특성정보 조회 |
| `vworld_get_land_use_plan` | 토지이용계획 조회 |
| `vworld_get_building_use` | 용도별건물정보 조회 |
| `vworld_get_building_ledger` | 건축물대장 조회 |
| `vworld_get_building_ho` | 건축물 호수 조회 |
| `vworld_get_building_title` | 건축물 표제부 조회 |
| `vworld_get_land_forest_info` | 토지·임야정보 조회 |
| `vworld_get_land_shape_info` | 토지형상정보 조회 |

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
| `standard` (기본) | 8 always + 12 defer | 균형형 |
| `full` | 20 모두 always | 모든 도구 즉시 노출 |
| `realestate` | 8 + 4 NED always | 부동산 분석 특화 |
| `lite` | (미구현) | lofin 스타일 카탈로그 패턴 |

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
