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
