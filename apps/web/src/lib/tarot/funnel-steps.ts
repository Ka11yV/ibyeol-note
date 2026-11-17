/** 타로 결제 전환 단계 (브라우저에서만 알 수 있는 것). supabase/migrations/0014_tarot_funnel.sql 의 check 목록과 같다 */
export const TAROT_FUNNEL_STEPS = [
  "paywall_viewed", "inapp_seen", "inapp_open_clicked", "checkout_clicked", "returned_unpaid", "retry_clicked",
] as const;
export type TarotFunnelStep = (typeof TAROT_FUNNEL_STEPS)[number];
