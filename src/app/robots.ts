import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api/admin"],
      },
      {
        userAgent: [
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "Google-Extended",
          "PerplexityBot",
          "ClaudeBot",
        ],
        allow: ["/", "/llms.txt"],
        disallow: ["/admin", "/api/admin"],
      },
    ],
    sitemap: "https://qmspa.cl/sitemap.xml",
    host: "https://qmspa.cl",
  };
}
