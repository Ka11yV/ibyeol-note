import "server-only";
import { z } from "zod";
import { getAnalysisView } from "./analyses";
import { db } from "./supabase";
import { getTarot } from "./tarot";
import { reviewQuality } from "../review-quality";
import { couponForReview } from "./review-coupon";
import { unstable_cache } from "next/cache";
import { freeTargets } from "./admin";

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

/* ---------------- 사이트에 띄우는 후기 ---------------- */

export interface ShownReview { comment: string; rating: number; tester: boolean; coupon: boolean }

/**
 * 어드민에서 고른(featured) + 공개 동의한 + 글이 있는 후기. 문장은 받은 그대로(기기에서 개인정보만 가린 것) 보여 준다.
 * tester: 무료 쿠폰으로 받은 결과의 후기, coupon: 후기를 쓰고 쿠폰을 받은 후기 → 화면에 대가를 밝힌다 (추천·보증 심사지침).
 * 0020 실행 전이거나 오류면 빈 목록. 10분 캐시, 어드민에서 바꾸면 바로 갱신(tag "reviews").
 */
export const getShownReviews = unstable_cache(async (kind: "report" | "tarot"): Promise<ShownReview[]> => {
  const { data, error } = await db().from("reviews").select("target_id, rating, comment, coupon_issued")
    .eq("kind", kind).eq("featured", true).eq("allow_public", true).not("comment", "is", null)
    .order("created_at", { ascending: false }).limit(6);
  if (error || !data) return [];
  const rows = data.filter((r) => typeof r.comment === "string" && r.comment.trim().length >= 5);
  const free = await freeTargets(rows.map((r) => ({ kind, id: r.target_id as string })));
  return rows.map((r) => ({ comment: (r.comment as string).trim(), rating: r.rating as number, tester: free.has(r.target_id as string), coupon: !!r.coupon_issued }));
}, ["shown-reviews"], { revalidate: 600, tags: ["reviews"] });
