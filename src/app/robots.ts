import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/routes";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/offline.html"] },
      { userAgent: "Mediapartners-Google", allow: "/" },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
