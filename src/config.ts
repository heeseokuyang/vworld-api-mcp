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
