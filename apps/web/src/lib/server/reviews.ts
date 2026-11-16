import "server-only";
import { z } from "zod";
import { getAnalysisView } from "./analyses";
import { db } from "./supabase";
import { getTarot } from "./tarot";
import { reviewQuality } from "../review-quality";
import { couponForReview } from "./review-coupon";

export const ReviewSchema = z.object({
  kind: z.enum(["report", "tarot"]),
  id: z.string().max(64),
  t: z.string().max(100),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(300).optional(),
  allowPublic: z.boolean().default(false),
});
export type ReviewInput = z.infer<typeof ReviewSchema>;

export type SaveReviewResult =
  | { result: "saved"; coupon: { code: string; untilLabel: string } | null }
  | { result: "not_found" | "not_eligible" | "duplicate" };

/**
 * 결과를 실제로 받은 사람만 (리포트: 결제 + 리포트 완성, 타로: 결제 + 깊은 풀이). 한 결과에 한 번.
 * 리포트 후기가 성의 있게 쓴 글이면(길이·다양성만 보고, 평가 방향은 보지 않음) 저장한 뒤 타로 무료 코드를 함께 돌려준다.
 */
export async function saveReview(r: ReviewInput): Promise<SaveReviewResult> {
  if (r.kind === "report") {
    const v = await getAnalysisView(r.id, r.t);
    if (!v) return { result: "not_found" };
    if (!v.isPaid || !v.report) return { result: "not_eligible" };
  } else {
    const v = await getTarot(r.id, r.t);
    if (!v) return { result: "not_found" };
    if (!v.isPaid || !v.deep) return { result: "not_eligible" };
  }
  const offer = r.kind === "report" && reviewQuality(r.comment).ok ? couponForReview() : null;
  const row: Record<string, unknown> = { kind: r.kind, target_id: r.id, rating: r.rating, comment: r.comment || null, allow_public: r.allowPublic };

  let { error } = await db().from("reviews").insert(offer ? { ...row, coupon_issued: true } : row);
  let coupon = offer;
  // 마이그레이션 0011 전: 쿠폰 칸이 없으면 후기만 저장하고 코드는 주지 않는다 (나중에 '코드를 받은 후기'를 표시할 수 없으므로)
  if (error && offer && (error.code === "PGRST204" || error.code === "42703")) {
    ({ error } = await db().from("reviews").insert(row));
    coupon = null;
  }
  if (error?.code === "23505") return { result: "duplicate" };
  if (error) throw new Error(`review insert failed: ${error.code}`);
  return { result: "saved", coupon };
}
