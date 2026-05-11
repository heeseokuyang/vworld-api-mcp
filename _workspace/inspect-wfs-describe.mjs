import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const envText = fs.readFileSync(path.join(ROOT, ".env.local"), "utf8");
const env = {};
for (const line of envText.split(/\r?\n/)) {
  const m = line.match(/^([A-Z_]+)=(.*)$/);
  if (m) env[m[1]] = m[2].trim();
}

const url = `https://api.vworld.kr/req/wfs?key=${env.VWORLD_API_KEY}&domain=${env.VWORLD_DOMAIN}&service=WFS&version=2.0.0&request=DescribeFeatureType&typename=lt_c_adsido`;

console.log("Fetching:", url.replace(env.VWORLD_API_KEY, "***KEY***"));
const res = await fetch(url);
const body = await res.text();
console.log("Status:", res.status);
console.log("Content-Type:", res.headers.get("content-type"));
console.log("\nBody (first 3000 chars):");
console.log(body.slice(0, 3000));
