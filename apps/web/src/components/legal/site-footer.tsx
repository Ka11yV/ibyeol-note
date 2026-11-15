import Link from "next/link";
import { fill, OPERATOR, PAYMENT_INTERMEDIARY } from "@/lib/operator";

/** 모든 화면 아래: 정책 링크 + 판매자 정보 (전자상거래법상 판매자 정보 표시) */
export function SiteFooter() {
  const extra = [
    OPERATOR.representative && `대표 ${OPERATOR.representative}`,
    OPERATOR.businessNumber && `사업자등록번호 ${OPERATOR.businessNumber}`,
    OPERATOR.mailOrderNumber && `통신판매업 신고 ${OPERATOR.mailOrderNumber}`,
    OPERATOR.phone,
  ].filter(Boolean);
  return (
    <footer className="flex flex-col gap-3 border-t border-border py-8 text-xs leading-5 text-muted-foreground">
      <nav aria-label="정책" className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <Link href="/guide" className="hover:text-foreground">심리 노트</Link>
        <Link href="/terms" className="hover:text-foreground">이용약관</Link>
        <Link href="/privacy" className="font-medium text-secondary-foreground hover:text-foreground">개인정보처리방침</Link>
        <Link href="/refund" className="hover:text-foreground">환불 정책</Link>
      </nav>
      <p>
        판매자 {fill(OPERATOR.name, "판매자 이름")}{extra.length ? ` · ${extra.join(" · ")}` : ""}
        <br />
        {OPERATOR.address ? `${OPERATOR.address} · ` : ""}{fill(OPERATOR.email, "이메일")}
      </p>
      <p>
        결제는 통신판매중개자 {PAYMENT_INTERMEDIARY.service}({PAYMENT_INTERMEDIARY.company})의 결제창으로 진행돼요.
        {!OPERATOR.address && " 판매자 정보는 결제창 아래 '판매자 정보'에서도 확인할 수 있어요."}
      </p>
    </footer>
  );
}
