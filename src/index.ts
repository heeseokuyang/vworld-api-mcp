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
      `[vworld-api-mcp v0.3.0] profile=${config.profile}: ${always.length} always-loaded, ${defer.length} defer-loaded (marked with [deferred] in description)`,
    );
  } else {
    console.error(
      `[vworld-api-mcp v0.3.0] profile=${config.profile}: ${always.length} tools loaded`,
    );
  }

  // defer 도구는 description에 "[deferred]" prefix 추가하여 LLM이 빈도 인식하도록 표시
  // (MCP SDK가 defer_loading을 정식 지원하면 향후 분리 가능)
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
