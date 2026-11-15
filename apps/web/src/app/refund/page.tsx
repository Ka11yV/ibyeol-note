import type { Metadata } from "next";
import { A, Clause, EnglishSummary, LegalPage, List } from "@/components/legal/legal-page";
import { fill, OPERATOR, REFUND_DAYS } from "@/lib/operator";

export const metadata: Metadata = { title: "환불 정책 — 다시, 우리" };

/*
 * Paddle 도메인 심사 기준: 단순 변심 환불 기간 14~90일, "환불 불가"·"모든 판매는 최종" 같은 문구 금지,
 * 환불 요청은 paddle.net 으로 안내. 기간은 lib/operator.ts 의 REFUND_DAYS 한 곳에서 바꾼다.
 */
export default function RefundPage() {
  return (
    <LegalPage
      title="환불 정책"
      intro={<p>상세 리포트 결제는 Paddle.com이 판매자(Merchant of Record)로 처리하며, 환불도 Paddle을 통해 이루어져요.</p>}
    >
      <Clause n={1} title="환불받을 수 있는 경우">
        <List items={[
          `결제일로부터 ${REFUND_DAYS}일 안에는 이유와 관계없이 전액 환불을 요청할 수 있어요. 상세 리포트를 이미 본 경우도 포함돼요.`,
          `결제했지만 분석이 실패해 상세 리포트를 받지 못했다면, ${REFUND_DAYS}일이 지나도 전액 환불해 드려요. 원하면 다시 분석해 드릴 수도 있어요.`,
          "같은 분석에 실수로 두 번 결제했다면 중복된 결제를 환불해 드려요.",
        ]} />
      </Clause>

      <Clause n={2} title="환불 요청 방법">
        <List ordered items={[
          <>결제 후 받은 Paddle 영수증 이메일의 링크나 <A href="https://paddle.net">paddle.net</A>에서 주문을 찾아 환불을 요청해 주세요.</>,
          <>찾기 어렵다면 결과 링크(또는 주문 번호)와 함께 {fill(OPERATOR.email, "이메일")}로 연락해 주세요. 운영자가 Paddle에 환불을 요청해 드려요.</>,
        ]} />
        <p>
          환불은 결제한 수단으로 돌아가요. 카드사·결제수단에 따라 반영까지 며칠 걸릴 수 있어요.
        </p>
      </Clause>

      <Clause n={3} title="그 밖의 안내">
        <List items={[
          <>이 정책과 함께 <A href="https://www.paddle.com/legal/refund-policy">Paddle 환불 정책</A>과 <A href="https://www.paddle.com/legal/checkout-buyer-terms">구매자 약관</A>이 적용돼요.</>,
          "이 정책은 법률이 보장하는 소비자의 권리를 줄이지 않아요.",
        ]} />
      </Clause>

      <EnglishSummary>
        <p>
          Paddle.com is the Merchant of Record for all our orders, and refunds are handled through Paddle.
          You can request a full refund for any reason within {REFUND_DAYS} days of purchase, including after viewing the report.
          If the analysis failed and you never received the report, you get a full refund at any time.
          To request a refund, visit <A href="https://paddle.net">paddle.net</A> or contact {fill(OPERATOR.email, "email")}.
          Paddle&apos;s <A href="https://www.paddle.com/legal/refund-policy">refund policy</A> also applies.
        </p>
      </EnglishSummary>
    </LegalPage>
  );
}
