import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { CheckoutReturn } from "@/components/checkout/checkout-return";

export const metadata: Metadata = {
  title: "결제 확인 — 다시, 우리",
  robots: { index: false, follow: false },
};

/** 그로블 결제 후 이동 페이지 (그로블 상품 설정의 '이동 페이지'에 이 주소를 넣는다) */
export default function CheckoutReturnPage() {
  return (
    <PageShell>
      <CheckoutReturn />
    </PageShell>
  );
}
