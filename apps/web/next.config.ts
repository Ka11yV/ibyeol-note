import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 워크스페이스의 TS 소스 패키지를 Next가 직접 트랜스파일
  transpilePackages: ["@reconnect/analyzer"],
};

export default nextConfig;
