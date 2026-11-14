"use client";
import { useEffect } from "react";
import { saveRecent } from "@/lib/recent";

/** 결과 링크로 들어오면 이 브라우저의 최근 목록에 기억 (다른 기기에서 링크를 연 경우 포함) */
export function RememberRecent({ id, token, createdAt }: { id: string; token: string; createdAt: string }) {
  useEffect(() => saveRecent({ id, token, createdAt }), [id, token, createdAt]);
  return null;
}
