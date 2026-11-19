import path from "node:path";
import type { NextConfig } from "next";

const indexable = process.env.NEXT_PUBLIC_SITE_INDEXABLE === "true";

const nextConfig: NextConfig = {
  // Docker 배포: 실행에 필요한 파일만 .next/standalone 에 모은다 (모노레포 루트 기준으로 추적)
  output: "standalone",
  outputFileTracingRoot: path.join(__dirname, "../.."),
  // 워크스페이스의 TS 소스 패키지를 Next가 직접 트랜스파일
  transpilePackages: ["@reconnect/analyzer"],
  poweredByHeader: false,
  async redirects() {
    return [{ source: "/sound-lab", destination: "/sound", permanent: true }];
  },
  // 검색 차단을 HTML 밖(API·파일)까지: 출시 전에는 전부, 출시 후에도 결과·결제·분석·API는 noindex
  async headers() {
    const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
    // 모든 응답의 기본 보안 헤더: HTTPS 고정, 다른 사이트 안에 넣기(클릭재킹) 금지, 형식 추측 금지, 다른 사이트로 주소 전체 안 보냄, 쓰지 않는 기기 권한 끔
    const security = [
      { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
    ];
    const robots = indexable
      ? ["/r/:path*", "/checkout/:path*", "/analyze/:path*", "/tarot/r/:path*", "/owner", "/api/:path*"].map((source) => ({ source, headers: noindex }))
      : [{ source: "/:path*", headers: noindex }];
    return [{ source: "/:path*", headers: security }, ...robots];
  },
};

export default nextConfig;
