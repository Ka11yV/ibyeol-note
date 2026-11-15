import path from "node:path";
import type { NextConfig } from "next";

const indexable = process.env.NEXT_PUBLIC_SITE_INDEXABLE === "true";

const nextConfig: NextConfig = {
  // Docker 배포: 실행에 필요한 파일만 .next/standalone 에 모은다 (모노레포 루트 기준으로 추적)
  output: "standalone",
  outputFileTracingRoot: path.join(__dirname, "../.."),
  // 워크스페이스의 TS 소스 패키지를 Next가 직접 트랜스파일
  transpilePackages: ["@reconnect/analyzer"],
  // 검색 차단을 HTML 밖(API·파일)까지: 출시 전에는 전부, 출시 후에도 결과·결제·분석·API는 noindex
  async headers() {
    const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
    return indexable
      ? ["/r/:path*", "/checkout/:path*", "/analyze/:path*", "/api/:path*"].map((source) => ({ source, headers: noindex }))
      : [{ source: "/:path*", headers: noindex }];
  },
};

export default nextConfig;
