import type { Metadata } from "next";
import { A, Clause, EnglishSummary, LegalPage, List } from "@/components/legal/legal-page";
import { fill, OPERATOR, REFUND_DAYS, RETENTION_DAYS, SERVICE_NAME } from "@/lib/operator";
import { PRICE_LABEL } from "@/lib/price";

export const metadata: Metadata = { title: "이용약관 — 다시, 우리" };

export default function TermsPage() {
  const operator = fill(OPERATOR.name, "상호");
  return (
    <LegalPage
      title="이용약관"
      intro={<p>{SERVICE_NAME}(이하 &lsquo;서비스&rsquo;)를 이용해 주셔서 감사해요. 서비스를 이용하면 아래 약관에 동의한 것으로 봐요.</p>}
    >
      <Clause n={1} title="운영자와 계약">
        <p>
          서비스는 {operator}(대표 {fill(OPERATOR.representative, "대표자")}, 사업자등록번호 {fill(OPERATOR.businessNumber, "사업자등록번호")},
          {" "}{fill(OPERATOR.address, "주소")}, 이하 &lsquo;운영자&rsquo;)가 운영해요. 이용자는 서비스 이용에 관해 운영자와 계약을 맺어요.
        </p>
        <p>
          단, 결제는 <strong className="font-medium text-foreground">Paddle.com이 모든 주문의 판매자(Merchant of Record)</strong>로서 처리해요.
          상세 리포트를 구매하면 Paddle에서 구매하는 것이며, 결제·세금·영수증·환불은 Paddle의{" "}
          <A href="https://www.paddle.com/legal/checkout-buyer-terms">구매자 약관</A>을 따라요.
        </p>
      </Clause>

      <Clause n={2} title="서비스 내용">
        <List items={[
          "카카오톡에서 내보낸 1:1 대화를 바탕으로 두 사람의 애착 경향과 관계 패턴을 정리해 보여 줘요.",
          "무료 요약: 애착 경향과 핵심 발견 3가지.",
          `상세 리포트(유료, 분석 1건당 ${PRICE_LABEL}, 세금 포함 최종 금액은 결제창 기준): 근거가 된 대화, 관계 지표, 반복된 갈등 고리, 다음 걸음 계획과 메시지 초안 등.`,
          "결과는 생성형 인공지능(AI)이 만들어요. 대화 통계 등 일부 수치는 AI 없이 계산해요.",
          "회원가입 없이 이용하며, 결과는 링크로만 다시 볼 수 있어요.",
        ]} />
      </Clause>

      <Clause n={3} title="결과의 성격 — 꼭 읽어 주세요">
        <List items={[
          "결과는 임상 진단이 아니에요. 심리 상담·치료나 의료·법률 등 전문가의 조언을 대신하지 않아요.",
          "AI가 만든 결과는 틀리거나 대화 밖의 사정을 놓칠 수 있어요. 중요한 결정은 스스로 판단하고, 필요하면 전문가와 상의해 주세요.",
          "서비스는 재회나 관계 회복 등 어떤 결과도 약속하지 않아요.",
          "마음이 많이 힘들다면 자살예방상담전화 109, 정신건강위기상담 1577-0199(24시간)에 연락해 주세요. 위급하면 119 또는 112로 연락해 주세요.",
        ]} />
      </Clause>

      <Clause n={4} title="이용 조건">
        <List items={[
          "만 14세 이상만 이용할 수 있어요.",
          "본인이 직접 참여한 1:1 대화만 분석할 수 있어요.",
          "대화에는 상대의 개인정보가 들어 있어요. 이용자는 분석 목적으로만 쓰고, 결과를 상대에게 해가 되도록 쓰지 않을 책임이 있어요.",
          "결과 링크를 가진 사람은 누구나 결과를 볼 수 있어요. 링크는 이용자가 안전하게 보관해야 해요.",
        ]} />
      </Clause>

      <Clause n={5} title="결과 보관과 삭제">
        <p>
          결과는 생성 후 {RETENTION_DAYS}일 동안 보관하고 자동으로 지워요. 결과 화면의 &lsquo;지금 삭제&rsquo;로 언제든 바로 지울 수 있고, 지운 결과는 되살릴 수 없어요.
          자세한 내용은 <A href="/privacy">개인정보처리방침</A>을 확인해 주세요.
        </p>
      </Clause>

      <Clause n={6} title="금지 행위">
        <p>이용자는 다음 행위를 하면 안 돼요.</p>
        <List items={[
          "본인이 참여하지 않은 대화나, 다른 사람의 대화를 몰래 얻어 분석하는 행위",
          "결과를 상대를 감시·스토킹·협박·괴롭히거나, 상대의 의사에 반해 연락을 강요하는 데 쓰는 행위",
          "결과나 대화 내용을 상대의 동의 없이 공개하거나 퍼뜨리는 행위",
          "법령을 어기는 행위, 사기·스팸, 타인의 권리(저작권 등) 침해",
          "서비스에 악성 코드를 넣거나, 보안을 시험·우회하거나, 자동화된 방법으로 대량 요청·수집(스크래핑)하는 행위",
          "AI가 해로운 내용을 만들도록 유도하거나 안전 장치를 우회하려는 행위",
        ]} />
      </Clause>

      <Clause n={7} title="권리">
        <List items={[
          "서비스와 그 디자인·코드·문구 등에 대한 권리는 운영자에게 있어요.",
          "이용자가 올린 대화에 대한 권리는 이용자(와 대화 상대)에게 있어요. 운영자는 결과를 만드는 데에만 써요.",
          "이용자는 받은 결과를 개인적인 목적으로 자유롭게 쓸 수 있어요. 다만 제6조를 지켜야 해요.",
          "권리 침해를 신고하려면 아래 연락처로 알려 주세요. 확인 후 해당 결과를 지우는 등 조치할게요.",
        ]} />
      </Clause>

      <Clause n={8} title="결제와 환불">
        <p>
          상세 리포트는 분석 1건마다 한 번 결제하는 단건 상품이에요. 정기 결제는 없어요.
          결제가 확인되면 상세 분석을 시작하고, 보통 1~2분 안에 결과를 볼 수 있어요.
        </p>
        <p>
          결제일로부터 {REFUND_DAYS}일 안에는 이유와 관계없이 환불을 요청할 수 있어요. 자세한 내용은 <A href="/refund">환불 정책</A>을 확인해 주세요.
        </p>
      </Clause>

      <Clause n={9} title="서비스 변경과 중단">
        <p>
          운영자는 서비스를 개선하기 위해 내용을 바꿀 수 있고, 점검·장애 등으로 서비스를 잠시 멈출 수 있어요.
          서비스가 항상 끊김 없이 오류 없이 제공된다고 약속하지는 않아요. 결제한 상세 리포트를 받지 못했다면 환불해 드려요.
        </p>
      </Clause>

      <Clause n={10} title="이용 제한">
        <p>
          제6조를 어기거나, 결제 사기·보안 위협이 있거나, 위반이 반복되거나 심각하면 운영자는 해당 이용을 제한하거나 결과를 지울 수 있어요.
        </p>
      </Clause>

      <Clause n={11} title="책임의 한계">
        <p>
          운영자는 고의 또는 중대한 과실이 없는 한, 결과를 참고해 이용자가 내린 결정이나 그로 인한 관계의 변화에 대해 책임지지 않아요.
          이용자가 링크를 잃어버리거나 다른 사람에게 알려 생긴 문제도 마찬가지예요. 다만 법령상 운영자의 책임을 제한할 수 없는 경우는 예외예요.
        </p>
      </Clause>

      <Clause n={12} title="약관 변경, 준거법, 연락처">
        <List items={[
          "약관을 바꾸면 시행 7일 전(이용자에게 불리하면 30일 전)에 이 페이지에 알려요. 변경 후에도 서비스를 이용하면 바뀐 약관에 동의한 것으로 봐요.",
          "이 약관은 대한민국 법을 따르며, 분쟁은 민사소송법에 따른 관할 법원에서 해결해요.",
          <>문의: {fill(OPERATOR.email, "이메일")}</>,
        ]} />
      </Clause>

      <EnglishSummary>
        <p>
          {SERVICE_NAME} is operated by {operator}. By using the service you agree to these terms.
          <strong className="font-medium text-foreground"> Paddle.com is the Merchant of Record for all our orders.</strong>{" "}
          Purchases are governed by <A href="https://www.paddle.com/legal/checkout-buyer-terms">Paddle&apos;s buyer terms</A>.
        </p>
        <p>
          The service uses generative AI to summarise attachment and relationship patterns in a user&apos;s own one-to-one KakaoTalk chat.
          Results may be inaccurate, are not a clinical diagnosis, and do not replace professional advice. No outcome (such as reconciliation) is guaranteed.
          Prohibited: analysing chats you were not part of, using results to monitor, harass or pressure another person, unlawful use, fraud, spam,
          IP infringement, malware, security probing, scraping, and attempts to bypass AI safeguards.
          We may suspend use for material breach, fraud or security risk. Refunds are available within {REFUND_DAYS} days of purchase (see Refund Policy).
          Contact: {fill(OPERATOR.email, "email")}.
        </p>
      </EnglishSummary>
    </LegalPage>
  );
}
