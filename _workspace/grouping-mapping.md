# v-world typename → MCP 도구 그룹 매핑 보고서

**생성:** 2026-05-07T08:05:29.004Z
**총 typename:** 177개 (WFS GetCapabilities 자동 수집)

## 📊 요약

| 그룹 | 도구 | 항목 수 |
|---|---|---|
| 행정구역 경계 | `vworld_admin_boundary` | 7 |
| 지적·필지 | `vworld_cadastral` | 3 |
| 건물·건축물 형상 | `vworld_building_geom` | 0 |
| 도로·교통 | `vworld_road_geom` | 9 |
| 용도지역지구 | `vworld_zoning` | 43 |
| 시설 (학교·공공·문화) | `vworld_facility` | 17 |
| 자연·환경·수자원 | `vworld_environment` | 16 |
| 재난·방재·항공 | `vworld_disaster_zone` | 24 |
| **미분류** | — | 58 |
| **애매(2개 이상 후보)** | — | 26 |

## 📋 그룹별 typename 상세

### 행정구역 경계 (vworld_admin_boundary) — 7개

| typename | title |
|---|---|
| `lt_c_adsido` | 광역시도 |
| `lt_c_eadist` | 교육행정구역 |
| `lt_c_adsigg` | 시군구 |
| `lt_c_spbd` | 도로명주소건물 |
| `lt_c_ademd` | 읍면동 |
| `lt_l_sprd` | 도로명주소도로 |
| `lt_c_cademd` | (센서스경계)행정동경계 |

### 지적·필지 (vworld_cadastral) — 3개

| typename | title |
|---|---|
| `lp_pa_cbnd_bubun` | 연속지적도 |
| `lp_pa_cbnd_bonbun` | 연속지적도 |
| `dt_d002` | 연속지적도형정보 |

### 건물·건축물 형상 (vworld_building_geom) — 0개

_없음_

### 도로·교통 (vworld_road_geom) — 9개

| typename | title |
|---|---|
| `lt_c_a3drivewaysection` | 차도구간 |
| `lt_p_moctnode` | 교통노드 |
| `lt_l_frstclimb` | 등산로 |
| `lt_p_climball` | 등산로 |
| `lt_p_c1trafficlight` | 신호등 |
| `lt_p_utiscctv` | 교통CCTV |
| `lt_c_a4subsidiarysection` | 보도구간 |
| `lt_l_moctlink` | 교통링크 |
| `lt_l_n3a0020000` | 도로중심선 |

### 용도지역지구 (vworld_zoning) — 43개

| typename | title |
|---|---|
| `lt_c_upisuq153` | 도시계획(공간시설) |
| `lt_c_uq111` | 도시지역 |
| `lt_c_uq130` | 특정용도제한지구 |
| `lt_c_upisuq158` | 도시계획(환경기초시설) |
| `lt_c_upisuq151` | 도시계획(도로) |
| `lt_c_upisuq152` | 도시계획(교통시설) |
| `lt_c_uq126` | 보호지구 |
| `lt_c_ud601` | 주거환경개선지구도 |
| `lt_c_uo101` | 교육환경보호구역 |
| `lt_c_uq114` | 자연환경보전지역 |
| `lt_c_upisuq156` | 도시계획(방재시설) |
| `lt_c_aisaltc` | 경계구역 |
| `lt_c_um000` | 가축사육제한구역 |
| `lt_c_uf151` | 산림보호구역 |
| `lt_c_upisuq155` | 도시계획(공공문화체육시설) |
| `lt_c_aiscatc` | 훈련구역 |
| `lt_c_wgisarwet` | 습지보호구역 |
| `lt_c_aisrflc` | 공중급유구역 |
| `lt_c_upisuq159` | 도시계획(기타기반시설) |
| `lt_c_upisuq171` | 개발행위허가제한지역 |
| `lt_c_uq121` | 경관지구 |
| `lt_c_uq113` | 농림지역 |
| `lt_c_uq124` | 방화지구 |
| `lt_c_uq141` | 국토계획구역 |
| `lt_c_upisuq154` | 도시계획(유통공급시설) |
| `lt_c_uj401` | 온천지구 |
| `lt_c_uq162` | 도시자연공원구역 |
| `lt_c_uo301` | 국가유산 지정/보호구역 |
| `lt_c_aisdronezone` | 드론시범사업구역 |
| `lt_c_tfismpa` | 해양보호구역 |
| `lt_c_ub901` | 시장정비구역 |
| `lt_c_upisuq157` | 도시계획(보건위생시설) |
| `lt_c_aismoac` | 군작전구역 |
| `lt_c_aisadzc` | 방공식별구역 |
| `lt_c_uq125` | 방재지구 |
| `lt_c_aisprhc` | 비행금지구역 |
| `lt_c_upisuq161` | 지구단위계획 |
| `lt_c_ud801` | 개발제한구역 |
| `lt_c_uq123` | 고도지구 |
| `lt_c_uq112` | 관리지역 |
| `lt_c_usfsffb` | 소방서관할구역 |
| `lt_c_uq129` | 개발진흥지구 |
| `lt_c_uq128` | 취락지구 |

### 시설 (학교·공공·문화) (vworld_facility) — 17개

| typename | title |
|---|---|
| `lt_c_lhzone` | 사업지구경계도 |
| `lt_c_wgisiedosi` | 첨단산업단지 |
| `lt_c_desch` | 초등학교통학구역 |
| `lt_c_dmsch` | 중학교학교군 |
| `lt_c_dgmainbiz` | 주요상권 |
| `lt_p_tradsijang` | 전통시장현황 |
| `lt_c_damyoj` | 단지시설용지 |
| `lt_p_smalllibrary` | 작은도서관 |
| `lt_c_uh501` | 유통단지 |
| `lt_c_wgisieilban` | 일반산업단지 |
| `lt_c_wgisienong` | 농공단지 |
| `lt_c_damdan` | 단지경계 |
| `lt_p_dgmuseumart` | 박물관미술관 |
| `lt_c_damyuch` | 단지유치업종 |
| `lt_c_damyod` | 단지용도지역 |
| `lt_c_wgisiegug` | 국가산업단지 |
| `lt_c_dhsch` | 고등학교학교군 |

### 자연·환경·수자원 (vworld_environment) — 16개

| typename | title |
|---|---|
| `lt_c_wgisnpdo` | 도립자연공원 |
| `lt_c_um301` | 대기환경규제지역 |
| `lt_c_wkmbbsn` | 대권역 |
| `lt_c_wgisnpgun` | 군립자연공원 |
| `lt_p_weissitemd` | 수질측정망농업용수지점 |
| `lt_c_fsdifrsts` | 산림입지도 |
| `lt_p_weissitema` | 수질측정망하천수지점 |
| `lt_c_wkmstrm` | 하천망 |
| `lt_c_wkmmbsn` | 중권역 |
| `lt_c_uf602` | 임업 및 산촌 진흥권역 |
| `lt_c_gimsstiff` | 수질다이어그램 |
| `lt_p_weissiteme` | 수질측정망공단배수지점 |
| `lt_p_weissitemf` | 수질측정망도시관류지점 |
| `lt_c_wkmsbsn` | 표준권역 |
| `lt_c_wgisnpgug` | 국립자연공원 |
| `lt_p_weissitemb` | 수질측정망호소수지점 |

### 재난·방재·항공 (vworld_disaster_zone) — 24개

| typename | title |
|---|---|
| `lt_c_aistmac` | 접근관제구역 |
| `lt_c_up201` | 재해위험지구 |
| `lt_c_aisdngc` | 위험구역 |
| `lt_l_aisvfrpath` | 시계비행로 |
| `lt_p_aisvfrpath` | 시계비행로 |
| `lt_c_aisfirc` | 비행정보구역 |
| `lt_c_aisfldc` | 경량항공기이착륙장 |
| `lt_c_aisctrc` | 관제권 |
| `lt_c_aisresc` | 비행제한구역 |
| `lt_l_aispath` | 항공로 |
| `lt_c_aistemp` | 임시비행금지공역 |
| `lt_l_aisrouteu` | 제한고도 |
| `lt_c_aisatzc` | 비행장교통구역 |
| `lt_c_kfdrssigugrade` | 산불위험예측지도 |
| `lt_c_up401` | 급경사재해예방지역 |
| `lt_c_aisacmc` | 공중전투기동훈련장 |
| `lt_p_aishcstrip` | 헬기장 |
| `lt_l_aissearchl` | 수색비행장비행구역 |
| `lt_p_aissearchp` | 수색비행장비행구역 |
| `lt_c_aisuac` | (UA)초경량비행장치공역 |
| `lt_l_aiscorrid_ys` | 한강회랑 |
| `lt_l_aiscorrid_gj` | 한강회랑 |
| `lt_p_aiscorrid_ys` | 한강회랑 |
| `lt_p_aiscorrid_gj` | 한강회랑 |

## ⚠️ 미분류 typename

| typename | title |
|---|---|
| `lt_c_landinfobasemap` | LX맵 |
| `lt_c_asitsoildra` | 배수등급 |
| `lt_c_uo601` | 관광지 |
| `lt_c_wgispl2abs` | (2차) 보전연안해역 |
| `lt_c_uh701` | 벤처기업육성지역 |
| `lt_c_agrixue101` | 농업진흥지역도 |
| `lt_c_uo501` | 전통사찰보존 |
| `lt_l_b2surfacelinemark` | 노면선표시 |
| `lt_p_bycracks` | 자전거보관소 |
| `lt_c_agrixue102` | 영농여건불리농지도 |
| `lt_l_a2link` | 주행경로링크 |
| `lt_c_um710` | 상수원보호 |
| `lt_c_b3surfacemark` | 노면표시 |
| `lt_c_a5parkinglot` | 주차면 |
| `lt_c_adri` | 리 |
| `lt_c_um901` | 습지보호지역 |
| `lt_p_mgprtfb` | 노인복지시설 |
| `lt_p_mgprtfd` | 기타보호시설 |
| `lt_l_gimsec` | 전기전도도 |
| `lt_c_wgispl2use` | (2차) 이용연안해역 |
| `lt_c_asitsoildep` | 유효토심 |
| `lt_p_nsnmssitenm` | 국가지명 |
| `lt_c_ud610` | 국민임대주택 |
| `lt_l_gimslinea` | 지질구조선 |
| `lt_c_b1safetysign` | 안전표지 |
| `lt_c_gimsscs` | 토양도 |
| `lt_c_ud620` | 보금자리주택 |
| `lt_l_c3vehicleprotectionsafety` | 차량방호안전시설 |
| `lt_c_c4speedbump` | 과속방지턱 |
| `lt_c_gimshydro` | 수문지질단위 |
| `lt_c_um221` | 야생동식물보호 |
| `lt_c_gimslinea` | 지질구조밀도 |
| `lt_c_wgispl2con` | (2차) 관리연안해역 |
| `lt_c_uh402` | 자유무역지역지정및운영 |
| `lt_p_c2kilopost` | 킬로포스트 |
| `lt_l_gimsfault` | 단층 |
| `lt_l_gimspoten` | 지하수등수위선 |
| `lt_l_gimsdepth` | 지하수등수심선 |
| `lt_c_asitsurston` | 자갈함량 |
| `lt_p_dgtouristinfo` | 관광안내소 |
| `lt_c_uf901` | 백두대간보호지역 |
| `lt_c_asitdeepsoil` | 심토토성 |
| `lt_p_sgisgwchg` | 지하수측정망(오염우려지역) |
| `lt_p_mgprtfc` | 아동복지시설 |
| `lt_c_wgisrecomp` | 공유수면매립준공 |
| `lt_l_c5heightbarrier` | 높이장애물 |
| `lt_p_sgisgolf` | 골프장현황도 |
| `lt_p_mgprtfa` | 아동안전지킴이집 |
| `lt_p_b1safetysign` | 안전표지(점) |
| `lt_c_wgispl2spa` | (2차) 특수연안해역 |
| `lt_p_busiincubator` | 창업보육센터 |
| `lt_p_a1node` | 주행경로노드 |
| `lt_l_toisdepcntah` | 해안선 |
| `lt_l_gimsdirec` | 지하수유동방향 |
| `lt_c_lhblpn` | 토지이용계획도 |
| `lt_c_wgisreplan` | 공유수면매립기본계획 |
| `lt_p_c6postpoint` | 지주 |
| `dt_d160` | 토지소유공간정보 |

## ⚠️ 애매한 typename (2개 이상 후보)

| typename | title | 후보 |
|---|---|---|
| `lt_c_lhzone` | 사업지구경계도 | 시설 (학교·공공·문화)(15), 용도지역지구(10) |
| `lt_c_upisuq158` | 도시계획(환경기초시설) | 용도지역지구(15), 자연·환경·수자원(10) |
| `lt_c_upisuq151` | 도시계획(도로) | 용도지역지구(15), 도로·교통(10) |
| `lt_c_upisuq152` | 도시계획(교통시설) | 용도지역지구(15), 도로·교통(10) |
| `lt_c_ud601` | 주거환경개선지구도 | 용도지역지구(10), 자연·환경·수자원(10) |
| `lt_c_eadist` | 교육행정구역 | 행정구역 경계(10), 용도지역지구(10) |
| `lt_c_uo101` | 교육환경보호구역 | 용도지역지구(10), 자연·환경·수자원(10) |
| `lt_c_uq114` | 자연환경보전지역 | 용도지역지구(15), 자연·환경·수자원(10) |
| `lt_c_upisuq156` | 도시계획(방재시설) | 용도지역지구(15), 재난·방재·항공(10) |
| `lt_c_aisaltc` | 경계구역 | 용도지역지구(10), 재난·방재·항공(5) |
| `lt_c_uf151` | 산림보호구역 | 용도지역지구(10), 자연·환경·수자원(10) |
| `lt_c_upisuq155` | 도시계획(공공문화체육시설) | 용도지역지구(15), 시설 (학교·공공·문화)(10) |
| `lt_c_aiscatc` | 훈련구역 | 용도지역지구(10), 재난·방재·항공(5) |
| `lt_c_aisrflc` | 공중급유구역 | 용도지역지구(10), 재난·방재·항공(5) |
| `lt_c_spbd` | 도로명주소건물 | 행정구역 경계(10), 건물·건축물 형상(10), 도로·교통(10) |
| `lt_c_aisresc` | 비행제한구역 | 재난·방재·항공(15), 용도지역지구(10) |
| `lt_c_aisatzc` | 비행장교통구역 | 재난·방재·항공(15), 도로·교통(10), 용도지역지구(10) |
| `lt_c_uq162` | 도시자연공원구역 | 용도지역지구(15), 자연·환경·수자원(10) |
| `lt_c_up401` | 급경사재해예방지역 | 재난·방재·항공(10), 용도지역지구(5) |
| `lt_l_sprd` | 도로명주소도로 | 행정구역 경계(10), 도로·교통(10) |
| `lt_c_aisdronezone` | 드론시범사업구역 | 용도지역지구(10), 재난·방재·항공(5) |
| `lt_l_aissearchl` | 수색비행장비행구역 | 재난·방재·항공(15), 용도지역지구(10) |
| `lt_p_aissearchp` | 수색비행장비행구역 | 재난·방재·항공(15), 용도지역지구(10) |
| `lt_c_aismoac` | 군작전구역 | 용도지역지구(10), 재난·방재·항공(5) |
| `lt_c_aisadzc` | 방공식별구역 | 용도지역지구(10), 재난·방재·항공(5) |
| `lt_c_aisprhc` | 비행금지구역 | 용도지역지구(20), 재난·방재·항공(15) |

## 🟢 국가중점데이터(NED) 서비스 매핑

| 도구 | 서비스 |
|---|---|
| `vworld_land_info` | `getLandCharacteristics`, `getLandForestInfo`, `getLandShapeInfo` |
| `vworld_real_estate_price` | `getIndvdLandPriceAttr`, `getIndvdHousePriceAttr`, `getApartHousePriceAttr`, `getRealEstateTradePriceAttr` |
| `vworld_building_info` | `getBuildingUseService`, `getBldRgst`, `getBuildingHo`, `getBuildingTitle` |
| `vworld_land_use_plan` | `getLandUsePlanAttr` |

## 🔍 검증된 API

- **Geocoder:** 3/3 OK
- **Search:** 4/4 OK
- **WFS GetCapabilities:** ✅ (177개 typename)
- **NED 서비스:** 12/12 접근 가능

## 💡 발견된 이슈

1. **WFS와 2D Data API의 case 불일치** — WFS는 lowercase(`lt_c_adsido`), 2D Data는 일부만 uppercase 작동(`LT_C_UQ111` OK, `LT_C_ADSIDO` REJECT)
   → MCP 구현 시 client.ts에서 자동 case 정규화 필요
2. **WFS typename 수가 문서(158)보다 많음(177)** — 최신 데이터셋 반영
3. **NED 12개 서비스 모두 일반 키로 접근 가능** — 별도 신청 불요 (사용자 키는 충분한 권한)
