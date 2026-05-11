import fs from "node:fs";

const url = "https://www.vworld.kr/dev/v4dv_wmsguide2_s001.do";
const res = await fetch(url, {
  headers: {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept-Language": "ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7",
  },
});
const html = await res.text();
fs.writeFileSync("_workspace/docs-raw/wms-wfs-2.0.html", html, "utf8");
console.log("Status:", res.status, "| Size:", html.length, "bytes");
