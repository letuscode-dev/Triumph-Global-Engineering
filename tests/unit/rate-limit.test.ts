import { beforeEach, describe, expect, it, vi } from "vitest";

describe("getRateLimitHealth", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("reports an unconfigured service without making a request", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const { getRateLimitHealth } = await import("@/lib/rate-limit");
    await expect(getRateLimitHealth()).resolves.toEqual({
      configured: false,
      healthy: false,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("reports a healthy Upstash REST connection", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://example.upstash.io");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "test-token");
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(JSON.stringify({ result: "PONG" }), { status: 200 })
        )
    );

    const { getRateLimitHealth } = await import("@/lib/rate-limit");
    await expect(getRateLimitHealth()).resolves.toEqual({
      configured: true,
      healthy: true,
    });
  });

  it("reports an unreachable configured service", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://example.upstash.io");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "test-token");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network unavailable")));

    const { getRateLimitHealth } = await import("@/lib/rate-limit");
    await expect(getRateLimitHealth()).resolves.toEqual({
      configured: true,
      healthy: false,
    });
  });
});
