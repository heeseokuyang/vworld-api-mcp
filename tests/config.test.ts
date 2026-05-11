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
