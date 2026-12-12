import { describe, expect, it, vi } from "vitest";

vi.hoisted(() => {
  process.env.NEXT_PUBLIC_APP_URL = "https://shop.example.com";
});

import robots from "./robots";

describe("robots", () => {
  const result = robots();
  const rules = Array.isArray(result.rules) ? result.rules : [result.rules];

  it("blocks AI and SEO crawlers from the whole site", () => {
    const blocked = rules[0];
    expect(blocked.disallow).toBe("/");
    expect(blocked.userAgent).toEqual(
      expect.arrayContaining(["GPTBot", "ClaudeBot", "CCBot", "AhrefsBot", "SemrushBot"]),
    );
  });

  it("lets other crawlers in but keeps private and filtered pages out", () => {
    const fallback = rules[1];
    expect(fallback.userAgent).toBe("*");
    expect(fallback.allow).toBe("/");
    expect(fallback.disallow).toEqual(
      expect.arrayContaining(["/account", "/_next/", "/products?"]),
    );
  });

  it("points to the sitemap", () => {
    expect(result.sitemap).toBe("https://shop.example.com/sitemap.xml");
  });
});
