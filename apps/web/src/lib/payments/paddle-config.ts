/**
 * Paddle 환경 설정 읽기.
 * 환경(sandbox/production)은 절대 기본값으로 채우지 않는다 — 비어 있거나 토큰과 맞지 않으면 바로 에러를 낸다.
 * (엉뚱한 Paddle 계정·환경으로 결제가 열리는 일을 막기 위해)
 * 서버 API 키(PADDLE_API_KEY)는 이 파일에서 다루지 않는다. 클라이언트로 넘기는 값만 있다.
 */
export type PaddleEnvironment = "sandbox" | "production";

export class PaddleConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PaddleConfigError";
  }
}

export interface PaddleClientConfig {
  environment: PaddleEnvironment;
  clientToken: string;
  priceId: string;
}

type Env = Record<string, string | undefined>;

export function readPaddleEnvironment(env: Env = process.env): PaddleEnvironment {
  const v = env.NEXT_PUBLIC_PADDLE_ENV?.trim();
  if (v !== "sandbox" && v !== "production") {
    throw new PaddleConfigError(`NEXT_PUBLIC_PADDLE_ENV 는 'sandbox' 또는 'production' 이어야 해요 (현재: ${v ? "잘못된 값" : "비어 있음"}).`);
  }
  return v;
}

/** 결제 화면에 넘기는 값. 하나라도 비었거나 형식이 틀리면 에러 */
export function readPaddleClientConfig(env: Env = process.env): PaddleClientConfig {
  const environment = readPaddleEnvironment(env);
  const clientToken = env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN?.trim() ?? "";
  const priceId = env.PADDLE_PRICE_ID?.trim() ?? "";

  const tokenPrefix = environment === "sandbox" ? "test_" : "live_";
  if (!clientToken) throw new PaddleConfigError("NEXT_PUBLIC_PADDLE_CLIENT_TOKEN 이 비어 있어요.");
  if (!clientToken.startsWith(tokenPrefix)) {
    throw new PaddleConfigError(`${environment} 환경의 client-side token 은 '${tokenPrefix}' 로 시작해야 해요.`);
  }
  if (!/^pri_[a-z0-9]+$/.test(priceId)) throw new PaddleConfigError("PADDLE_PRICE_ID 가 비어 있거나 'pri_…' 형식이 아니에요.");
  return { environment, clientToken, priceId };
}

export function readWebhookSecret(env: Env = process.env): string {
  const s = env.PADDLE_WEBHOOK_SECRET?.trim();
  if (!s) throw new PaddleConfigError("PADDLE_WEBHOOK_SECRET 이 비어 있어요.");
  return s;
}

export function readPriceId(env: Env = process.env): string {
  const p = env.PADDLE_PRICE_ID?.trim() ?? "";
  if (!/^pri_[a-z0-9]+$/.test(p)) throw new PaddleConfigError("PADDLE_PRICE_ID 가 비어 있거나 'pri_…' 형식이 아니에요.");
  return p;
}

/**
 * Vercel 이 넣어 주는 국가 헤더. 없거나 형식이 이상하면 undefined → Paddle 이 IP로 알아서 판단한다.
 * (알 수 없음 표시값을 Paddle 에 국가 코드로 넘기지 않는다)
 */
export function countryFromHeaders(headers: { get(name: string): string | null }): string | undefined {
  const c = headers.get("x-vercel-ip-country")?.trim().toUpperCase();
  return c && /^[A-Z]{2}$/.test(c) && c !== "XX" ? c : undefined;
}
