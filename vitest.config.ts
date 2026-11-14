import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // 워크스페이스 각 패키지의 test 폴더를 루트에서 한 번에 실행
    include: ["packages/*/test/**/*.test.ts", "apps/*/test/**/*.test.ts"],
    environment: "node",
  },
});
