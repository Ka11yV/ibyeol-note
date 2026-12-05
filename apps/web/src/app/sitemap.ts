import type { MetadataRoute } from "next";
import { GUIDE_POSTS } from "@/lib/guide";
import { TESTS } from "@/lib/tests/catalog";
import { SITE_URL } from "@/lib/site";

/** /sitemap.xml — 검색엔진이 찾을 공개 페이지 (결과·결제·분석·운영자 화면은 넣지 않는다) */
export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number, lastModified?: string): MetadataRoute.Sitemap[number] => ({
    url: `${SITE_URL}${path}`, priority, changeFrequency: "weekly", ...(lastModified ? { lastModified } : {}),
  });
  return [
    page("/", 1),
    page("/guide", 0.9),
    ...GUIDE_POSTS.map((p) => page(`/guide/${p.slug}`, 0.8, p.published)),
    page("/tarot", 0.8),
    page("/sound", 0.7),
    page("/tests", 0.8),
    ...TESTS.map((t) => page(`/tests/${t.slug}`, 0.7)),
    page("/sample", 0.6),
    page("/privacy", 0.2), page("/terms", 0.2), page("/refund", 0.2),
  ];
}
