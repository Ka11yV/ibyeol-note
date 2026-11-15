import type { Metadata } from "next";
export const metadata: Metadata = { title: "운영자 — 이별노트", robots: { index: false, follow: false } };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
