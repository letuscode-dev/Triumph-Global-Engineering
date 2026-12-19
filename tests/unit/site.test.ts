import { beforeEach, describe, expect, it, vi } from "vitest";

describe("getSiteUrl", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
  });

  it("uses the explicitly configured public URL", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.triumphglobal.co.zw/");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "triumph-global-engineering.vercel.app");

    const { getSiteUrl } = await import("@/lib/site");
    expect(getSiteUrl()).toBe("https://www.triumphglobal.co.zw");
  });

  it("uses Vercel's stable production URL ahead of a deployment URL", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "triumph-global-engineering.vercel.app");
    vi.stubEnv("VERCEL_URL", "triumph-global-engineering-abc123.vercel.app");

    const { getSiteUrl } = await import("@/lib/site");
    expect(getSiteUrl()).toBe("https://triumph-global-engineering.vercel.app");
  });
});
