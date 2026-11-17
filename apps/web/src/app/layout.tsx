import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE_INDEXABLE, SITE_URL } from "@/lib/site";
import { RefCapture } from "@/components/ref-capture";
import { CfBeacon } from "@/components/cf-beacon";

// 검색 결과 설명: 첫 문장이 눈에 걸리게(질문), 이름(이별노트)을 넣어 구글이 본문 대신 이 문장을 쓰게 한다
const DESCRIPTION = "헤어지고도 그 사람과의 카톡을 자꾸 다시 읽게 되나요? 이별노트가 둘이 반복한 고리와 그 말 아래 있던 마음을 심리학으로 읽어 드려요. 첫 장은 무료예요.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "이별노트 — 그 사람은 왜 그렇게 말했을까",
  description: DESCRIPTION,
  applicationName: "이별노트",
  // 아이콘: app/favicon.ico(16·32·48) · icon1.svg · icon2.png(192) · apple-icon.png 은 Next가 자동으로 연결. 홈 화면 추가용 manifest만 직접
  manifest: "/site.webmanifest",
  // 검색 등록 소유 확인 (공개 값). 구글은 DNS TXT로 확인
  verification: { other: { "naver-site-verification": "8d7cab8b45ad110f4cf2f88e0f3fbf899bab0d1b" } },
  // 카톡·인스타 등에 링크를 보낼 때 뜨는 미리보기 (페이지마다 덮어쓴다)
  openGraph: {
    type: "website", siteName: "이별노트", locale: "ko_KR",
    title: "이별노트 — 그 사람은 왜 그렇게 말했을까", description: DESCRIPTION,
    images: [{ url: "/og/home.png?v=2", width: 1200, height: 630, alt: "이별노트" }],
  },
  twitter: { card: "summary_large_image" },
  // 출시 전에는 모든 페이지를 검색에서 뺀다 (lib/site.ts)
  ...(SITE_INDEXABLE ? {} : { robots: { index: false, follow: false } }),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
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
      <body className="min-h-dvh bg-canvas break-keep antialiased"><RefCapture /><CfBeacon />{children}</body>
    </html>
  );
}
