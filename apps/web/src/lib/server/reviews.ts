import "server-only";
import { z } from "zod";
import { getAnalysisView } from "./analyses";
import { db } from "./supabase";
import { getTarot } from "./tarot";

export const ReviewSchema = z.object({
  kind: z.enum(["report", "tarot"]),
  id: z.string().max(64),
  t: z.string().max(100),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(300).optional(),
  allowPublic: z.boolean().default(false),
});
export type ReviewInput = z.infer<typeof ReviewSchema>;

/** 결과를 실제로 받은 사람만 (리포트: 결제 + 리포트 완성, 타로: 결제 + 깊은 풀이) */
export async function saveReview(r: ReviewInput): Promise<"saved" | "not_found" | "not_eligible" | "duplicate"> {
  if (r.kind === "report") {
    const v = await getAnalysisView(r.id, r.t);
    if (!v) return "not_found";
    if (!v.isPaid || !v.report) return "not_eligible";
  } else {
    const v = await getTarot(r.id, r.t);
    if (!v) return "not_found";
    if (!v.isPaid || !v.deep) return "not_eligible";
  }
  const { error } = await db().from("reviews").insert({
    kind: r.kind, target_id: r.id, rating: r.rating, comment: r.comment || null, allow_public: r.allowPublic,
  });
  if (error?.code === "23505") return "duplicate";
  if (error) throw new Error(`review insert failed: ${error.code}`);
  return "saved";
}
