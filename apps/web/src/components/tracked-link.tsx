"use client";
/** 누르면 익명 단계를 남기는 링크 (예: 타로 결과 → 대화 분석) */
import Link from "next/link";
import { track } from "@/lib/track";
import type { EventStep } from "@/lib/events";

export function TrackedLink({ href, step, detail = "", className, children }: {
  href: string; step: EventStep; detail?: string; className?: string; children: React.ReactNode;
}) {
  return <Link href={href} className={className} onClick={() => track(step, detail)}>{children}</Link>;
}
