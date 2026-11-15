/**
 * Cloudflare Email Worker 진입점. 실제 로직은 handle.ts (테스트 가능).
 * 설정: Cloudflare 대시보드 → Email → Email Routing → 받는 도메인(예: in.ibyeolnote.com)의 catch-all 규칙 → 이 Worker.
 * 시크릿: wrangler secret put INTERNAL_API_SECRET / RAW_ENCRYPTION_KEY (웹 서버와 같은 값), 변수 WEB_INTERNAL_API_URL.
 */
import { handleEmail, type WorkerEnv } from "./handle";

export default {
  async email(message: ForwardableEmailMessage, env: WorkerEnv): Promise<void> {
    const result = await handleEmail(
      { to: message.to, rawSize: message.rawSize, raw: message.raw, setReject: (r) => message.setReject(r) },
      env,
    );
    console.info("[email]", { result });
  },
};
