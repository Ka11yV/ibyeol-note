import type { Metadata } from "next";
import { A, Clause, LegalPage, List } from "@/components/legal/legal-page";
import { fill, OPERATOR, PAYMENT_INTERMEDIARY } from "@/lib/operator";

export const metadata: Metadata = { title: "환불 정책 — 이별노트" };

/*
 * 판매자는 운영자, 결제는 통신판매중개자 그로블. 상세 리포트는 결제 직후 만들어지는 디지털 콘텐츠다.
 * 전자상거래법 제17조 제2항 제5호(디지털콘텐츠 제공 개시 시 청약철회 제한) + 제6항(제한 사실 표시·체험 제공)을 따르되,
 * 리포트를 받기 전·분석 실패·중복 결제는 전액 환불한다. 제3항(표시·광고와 다른 경우)은 법대로 보장한다.
 * 출시 전 법률 검토 권장.
 */
export default function RefundPage() {
  const email = fill(OPERATOR.email, "이메일");
  return (
    <LegalPage
      title="환불 정책"
      intro={
        <p>
          상세 리포트의 판매자는 {fill(OPERATOR.name, "판매자 이름")}이고, 결제는 통신판매중개자 {PAYMENT_INTERMEDIARY.service}({PAYMENT_INTERMEDIARY.company})의 결제창으로 진행돼요.
          환불은 판매자가 책임지고 처리해요.
        </p>
      }
    >
      <Clause n={1} title="전액 환불되는 경우">
        <List items={[
          "결제했지만 아직 상세 리포트를 받지 않은 경우 (상세 분석이 시작되기 전)",
          "분석이 실패하는 등 서비스 문제로 상세 리포트를 받지 못한 경우. 원하면 다시 분석해 드릴 수도 있어요.",
          "같은 분석에 실수로 두 번 이상 결제한 경우 (중복된 결제)",
          "상세 리포트의 내용이 서비스에서 안내한 것과 다르거나, 안내와 다르게 제공된 경우. 리포트를 받은 날부터 3개월 안에, 그 사실을 안 날부터 30일 안에 요청할 수 있어요.",
        ]} />
      </Clause>

      <Clause n={2} title="청약철회가 제한되는 경우">
        <p>
          상세 리포트는 결제가 확인되면 바로 만들어져 제공되는 디지털 콘텐츠예요.
          그래서 「전자상거래 등에서의 소비자보호에 관한 법률」 제17조 제2항 제5호에 따라, <strong className="font-medium text-foreground">상세 리포트를 받은 뒤에는 단순 변심에 의한 청약철회가 제한돼요.</strong>
        </p>
        <p>
          대신 결제하기 전에 무료 요약(두 사람의 애착 경향과 핵심 발견)과 상세 리포트에 담기는 내용을 미리 확인할 수 있어요.
          이 제한은 결제 화면에도 안내하고 있어요. 이 정책은 법률이 보장하는 소비자의 권리를 줄이지 않아요.
        </p>
      </Clause>

      <Clause n={3} title="타로 깊은 풀이">
        <List items={[
          "결제 후 깊은 풀이를 열기 전이거나, 오류로 깊은 풀이가 만들어지지 않았다면 전액 환불해 드려요.",
          "같은 타로에 실수로 두 번 이상 결제한 경우 중복된 결제는 환불해 드려요.",
          "깊은 풀이는 결제 즉시 만들어지는 디지털 콘텐츠라, 풀이를 받은 뒤에는 단순 변심에 의한 청약철회가 제한돼요(같은 법 제17조 제2항 제5호). 결제 전에 카드와 기본 뜻을 무료로 볼 수 있어요.",
          "타로는 재미로 보는 콘텐츠예요. 풀이 내용이 기대와 다르다는 이유만으로는 환불되지 않아요.",
        ]} />
      </Clause>

      <Clause n={4} title="환불 요청 방법">
        <List ordered items={[
          <>그로블 <A href={PAYMENT_INTERMEDIARY.url}>주문조회</A>에서 해당 주문의 결제 취소를 요청하거나,</>,
          <>결과 링크(또는 결제한 시각·금액)와 함께 {email}로 알려 주세요.</>,
        ]} />
        <p>
          확인 후 3영업일 안에 처리하고, 환불은 결제한 수단으로 돌아가요. 카드사·결제수단에 따라 반영까지 며칠 걸릴 수 있어요.
          환불이 끝나면 해당 상세 리포트나 타로 깊은 풀이는 다시 잠겨요.
        </p>
      </Clause>
    </LegalPage>
  );
}
