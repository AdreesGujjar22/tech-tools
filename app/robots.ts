import { MetadataRoute } from "next";
import { supportedLocales } from "../messages";

const baseUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL || "https://www.ilovetechtools.com"
).replace(/\/$/, "");

// A crawler obeys only the ONE group that names it and ignores the "*" group.
// So the rules are written once and every crawler is listed in that same group;
// a separate group per bot would let that bot into /admin and /api.
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-Web",
  "anthropic-ai",
  "PerplexityBot",
  "Google-Extended",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: ["*", ...AI_CRAWLERS],
        // NOTE: /_next/ must stay crawlable. Blocking it hides the CSS and JS
        // Google needs to render the pages, which can stop them being indexed.
        allow: "/",
        // The admin screens live at /admin and at /<language>/admin.
        disallow: ["/api/", "/admin", ...supportedLocales.map((locale) => `/${locale}/admin`)],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
