import type { MetadataRoute } from "next";
import { PRIVATE_PATHS, SITE_INDEXABLE, SITE_URL } from "@/lib/site";

/** /robots.txt — 출시 전에는 전부 막고, 출시 후에도 결과·결제·분석 화면은 막는다 */
export default function robots(): MetadataRoute.Robots {
  return SITE_INDEXABLE
    ? { rules: [{ userAgent: "*", allow: "/", disallow: PRIVATE_PATHS }], sitemap: `${SITE_URL}/sitemap.xml` }
    : { rules: [{ userAgent: "*", disallow: "/" }] };
}
