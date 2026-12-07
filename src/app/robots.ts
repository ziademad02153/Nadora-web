import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/phone.html"],
      },
    ],
    sitemap: "https://www.nadora-eg.com/sitemap.xml",
  };
}
