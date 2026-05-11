import fs from "node:fs";
import path from "node:path";

const RAW_DIR = "_workspace/docs-raw";
const OUT_DIR = "_workspace/docs-text";
fs.mkdirSync(OUT_DIR, { recursive: true });

function htmlToText(html) {
  // script, style, header/footer/nav 같은 비콘텐츠 제거
  let text = html;
  text = text.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "");
  text = text.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "");
  text = text.replace(/<!--[\s\S]*?-->/g, "");
  text = text.replace(/<noscript[^>]*>[\s\S]*?<\/noscript>/gi, "");

  // 본문 영역만 추출 시도 (id=contents 또는 class=cont* 등)
  const contentMatch = text.match(/<div[^>]*id=["']?(?:contents?|content|wrap|sub_content)["']?[^>]*>([\s\S]*?)<\/div>\s*<(?:footer|\/body)/i);
  if (contentMatch) {
    text = contentMatch[1];
  }

  // 테이블·표 보존을 위한 구분 추가
  text = text.replace(/<\/tr>/gi, "</tr>\n");
  text = text.replace(/<\/th>/gi, " | ");
  text = text.replace(/<\/td>/gi, " | ");
  text = text.replace(/<br\s*\/?>/gi, "\n");
  text = text.replace(/<\/p>/gi, "\n\n");
  text = text.replace(/<\/h\d>/gi, "\n");
  text = text.replace(/<\/li>/gi, "\n");

  // 모든 태그 제거
  text = text.replace(/<[^>]+>/g, " ");

  // HTML entity 디코딩
  const entities = { "&nbsp;": " ", "&lt;": "<", "&gt;": ">", "&amp;": "&", "&quot;": '"', "&#39;": "'", "&apos;": "'" };
  for (const [e, c] of Object.entries(entities)) {
    text = text.replaceAll(e, c);
  }

  // 공백 정리 (개행은 유지)
  text = text.split("\n").map(l => l.replace(/[ \t]+/g, " ").trim()).filter(Boolean).join("\n");
  return text;
}

const files = fs.readdirSync(RAW_DIR).filter(f => f.endsWith(".html"));
for (const f of files) {
  const html = fs.readFileSync(path.join(RAW_DIR, f), "utf8");
  const text = htmlToText(html);
  const outPath = path.join(OUT_DIR, f.replace(".html", ".txt"));
  fs.writeFileSync(outPath, text, "utf8");
  console.log(`${f}: ${text.length} chars → ${outPath}`);
}
