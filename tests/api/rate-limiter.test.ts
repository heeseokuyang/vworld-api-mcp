import { describe, expect, it, beforeEach, vi } from "vitest";
import { RateLimiter } from "../../src/api/rate-limiter.js";

describe("RateLimiter", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-05-07T00:00:00Z"));
  });

  it("allows calls under daily limit", () => {
    const limiter = new RateLimiter({ dailyLimit: 100 });
    limiter.record();
    limiter.record();
    expect(limiter.canCall()).toBe(true);
    expect(limiter.usage()).toEqual({ today: 2, dailyLimit: 100, remaining: 98 });
  });

  it("blocks calls at daily limit", () => {
    const limiter = new RateLimiter({ dailyLimit: 3 });
    limiter.record();
    limiter.record();
    limiter.record();
    expect(limiter.canCall()).toBe(false);
  });

  it("resets count at next day", () => {
    const limiter = new RateLimiter({ dailyLimit: 2 });
    limiter.record();
    limiter.record();
    expect(limiter.canCall()).toBe(false);

    vi.setSystemTime(new Date("2026-05-08T00:00:01Z"));
    expect(limiter.canCall()).toBe(true);
    expect(limiter.usage().today).toBe(0);
  });
});
