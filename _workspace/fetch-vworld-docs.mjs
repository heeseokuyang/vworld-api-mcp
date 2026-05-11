// v-world API 레퍼런스 페이지를 직접 fetch해서 HTML 저장
import fs from "node:fs";
import path from "node:path";

const DOCS = [
  { name: "geocoder-2.0-getcoord",  url: "https://www.vworld.kr/dev/v4dv_geocoderguide2_s001.do" },
  { name: "geocoder-2.0-getaddress", url: "https://www.vworld.kr/dev/v4dv_geocoderguide2_s002.do" },
  { name: "search-2.0",              url: "https://www.vworld.kr/dev/v4dv_search2_s001.do" },
  { name: "data-2.0-overview",       url: "https://www.vworld.kr/dev/v4dv_2ddataguide2_s001.do" },
  { name: "data-2.0-detail",         url: "https://www.vworld.kr/dev/v4dv_2ddataguide2_s002.do" },
  { name: "data-2.0-example",        url: "https://www.vworld.kr/dev/v4dv_2ddataguide2_s003.do" },
  { name: "ned-guide",               url: "https://www.vworld.kr/dtna/dtna_guide_s001.do" },
  { name: "ned-svcfc",               url: "https://www.vworld.kr/dtna/dtna_apiSvcFc_s001.do" },
  { name: "ned-svclist",             url: "https://www.vworld.kr/dtna/dtna_apiSvcList_s001.do" },
];

const OUT_DIR = "_workspace/docs-raw";
fs.mkdirSync(OUT_DIR, { recursive: true });

for (const doc of DOCS) {
  try {
    const res = await fetch(doc.url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept-Language": "ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7",
      },
    });
    const html = await res.text();
    const outPath = path.join(OUT_DIR, doc.name + ".html");
    fs.writeFileSync(outPath, html, "utf8");
    console.log(`[${res.status}] ${doc.name}: ${html.length} bytes → ${outPath}`);
  } catch (e) {
    console.error(`[ERR] ${doc.name}: ${e.message}`);
  }
}
