import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE_INDEXABLE } from "@/lib/site";

export const metadata: Metadata = {
  title: "이별노트 — 카톡 대화로 다시 읽는 두 사람",
  description: "카카오톡 대화로 두 사람의 애착 신호와 관계 패턴을 살펴보고, 다음 걸음을 정리해 드려요.",
  // 출시 전에는 모든 페이지를 검색에서 뺀다 (lib/site.ts)
  ...(SITE_INDEXABLE ? {} : { robots: { index: false, follow: false } }),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fbf8f4",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        {/* 랜딩 제목·상담 메모용 명조 (본문은 Pretendard) */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&family=Nanum+Pen+Script&display=swap" />
      </head>
      <body className="min-h-dvh bg-background break-keep antialiased">{children}</body>
    </html>
  );
}
