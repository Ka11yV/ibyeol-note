import Link from "next/link";
import { fill, OPERATOR } from "@/lib/operator";

/** 모든 화면 아래: 정책 링크 + 운영자 정보 (Paddle 심사: 정책 페이지가 내비게이션에서 보여야 함) */
export function SiteFooter() {
  return (
    <footer className="flex flex-col gap-3 border-t border-border py-8 text-xs leading-5 text-muted-foreground">
      <nav aria-label="정책" className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <Link href="/terms" className="hover:text-foreground">이용약관</Link>
        <Link href="/privacy" className="font-medium text-secondary-foreground hover:text-foreground">개인정보처리방침</Link>
        <Link href="/refund" className="hover:text-foreground">환불 정책</Link>
      </nav>
      <p>
        {fill(OPERATOR.name, "상호")} · 대표 {fill(OPERATOR.representative, "대표자")} · 사업자등록번호 {fill(OPERATOR.businessNumber, "사업자등록번호")}
        <br />
        {fill(OPERATOR.address, "주소")} · {fill(OPERATOR.email, "이메일")}
      </p>
      <p>결제는 Paddle.com이 판매자(Merchant of Record)로 처리해요.</p>
    </footer>
  );
}
