import type { Metadata } from "next";
import { A, Clause, EnglishSummary, LegalPage, List, Table } from "@/components/legal/legal-page";
import { fill, OPERATOR, RETENTION_DAYS, SERVICE_NAME } from "@/lib/operator";

export const metadata: Metadata = { title: "개인정보처리방침 — 다시, 우리" };

/*
 * 이 문서는 코드가 실제로 하는 일과 같아야 한다. 저장 항목·기간·위탁처를 바꾸면 여기도 함께 고친다.
 * 근거: analyses/orders/funnel_events 테이블(supabase/migrations), lib/recent.ts, lib/pending-payload.ts,
 *       lib/server/rate-limit.ts(IP 해시), lib/analysis/openai-client.ts(store:false).
 */
export default function PrivacyPage() {
  const operator = fill(OPERATOR.name, "상호");
  return (
    <LegalPage
      title="개인정보처리방침"
      intro={
        <p>
          {operator}(이하 &lsquo;운영자&rsquo;)는 {SERVICE_NAME} 서비스를 운영하며 「개인정보 보호법」 등 관련 법령을 지킵니다.
          이 서비스는 대화 원문을 서버에 저장하지 않도록 설계했고, 꼭 필요한 정보만 정해진 기간 동안 보관합니다.
        </p>
      }
    >
      <Clause n={1} title="한눈에 보기">
        <List items={[
          "카카오톡 대화 원문은 내 기기(브라우저) 안에서만 읽어요. 서버와 데이터베이스에는 원문을 저장하지 않아요.",
          "분석을 위해 서버로 보내는 대화 일부는 기기에서 먼저 이름·전화번호 등을 가리고, 두 사람을 '나'와 '상대'로만 표시해요.",
          "분석은 OpenAI에 맡기며, OpenAI는 이 데이터를 모델 학습에 쓰지 않아요(기본 설정). 다만 오남용 감시를 위해 최대 30일 보관할 수 있어요.",
          `분석 결과는 ${RETENTION_DAYS}일 뒤 자동으로 지워지고, 결과 화면의 '지금 삭제'로 언제든 바로 지울 수 있어요.`,
          "회원가입이 없어서 이름·이메일·전화번호를 받지 않아요. 결제 정보는 판매 대행사인 Paddle이 직접 처리해요.",
        ]} />
      </Clause>

      <Clause n={2} title="처리하는 개인정보와 목적">
        <Table
          head={["구분", "항목", "목적", "보관 기간"]}
          rows={[
            [
              "분석 결과",
              "대화 통계(메시지 수, 답장 시간, 월별 변화 등, '나'·'상대'로만 표시), AI가 쓴 요약·리포트(가린 대화의 일부 인용 포함), 자해 관련 표현 감지 여부, 결제 여부, 생성·만료 시각",
              "결과 제공, 다시 보기",
              `생성 후 ${RETENTION_DAYS}일 또는 삭제 요청 시 즉시`,
            ],
            [
              "접근 정보",
              "결과 링크 접근 토큰의 해시값(원래 토큰은 저장하지 않음)",
              "링크를 가진 사람만 결과를 열 수 있게 함",
              "분석 결과와 같음",
            ],
            [
              "남용 방지 정보",
              "IP 주소를 비밀값과 섞어 되돌릴 수 없게 바꾼 값(해시). IP 원문은 저장하지 않음",
              "짧은 시간에 반복되는 분석 요청 제한(비용·남용 방지)",
              `분석 결과와 같음. '지금 삭제' 뒤에도 요청 횟수 제한을 위해 24시간 보관 후 삭제`,
            ],
            [
              "주문 정보",
              "주문 번호, Paddle 거래 번호, 금액·통화, 결제 상태·시각",
              "결제 확인, 상세 리포트 열기, 환불 처리",
              "분석 결과와 같음 (세금·회계 기록은 Paddle이 판매자로서 보관)",
            ],
            [
              "이용 단계 기록",
              "분석 번호와 거친 단계(요약 확인, 결제 안내 노출, 결제 완료 등), 시각. 대화 내용·IP 없음",
              "서비스 개선을 위한 전환율 측정",
              "분석 결과와 같음",
            ],
            [
              "서버 운영 기록",
              "분석 번호, 처리 시도 횟수, 사용한 AI 토큰 수, 오류 종류. 대화 내용·AI 출력은 기록하지 않음. 호스팅 사업자의 접속 기록에는 IP 주소 등이 남을 수 있음",
              "장애 대응, 비용 관리, 보안",
              "호스팅 사업자의 로그 보관 정책에 따름",
            ],
          ]}
        />
        <p>
          분석 중 서버로 보내는 가린 대화 일부와 질문 답(관계 상태, 원하는 것, 직접 쓴 이유)은 분석하는 동안 서버 메모리에서만 쓰고 저장하지 않아요.
          분석 결과에는 근거로 인용한 짧은 문장이 들어갈 수 있어요.
        </p>
        <p>
          서비스는 만 14세 미만 아동의 개인정보를 받지 않아요. 건강 등 민감한 정보를 따로 요청하지 않지만, 대화 안에 들어 있을 수 있어요.
          이런 내용도 위와 같은 방식으로만 처리해요.
        </p>
      </Clause>

      <Clause n={3} title="대화 상대의 개인정보">
        <p>
          카카오톡 대화에는 대화 상대의 개인정보가 들어 있어요. 그래서 분석을 시작하기 전에 이용자에게 이 점을 알리고 동의를 받아요.
          상대의 이름·연락처 등은 기기에서 먼저 가리고, 결과에서도 &lsquo;상대&rsquo;로만 표시해요. 서비스는 상대가 누구인지 알 수 없고, 알아내려 하지 않아요.
        </p>
        <p>
          이용자는 자신이 직접 참여한 1:1 대화만 분석할 수 있고, 분석 결과를 상대를 감시하거나 압박하는 데 쓸 수 없어요(이용약관 제6조).
        </p>
      </Clause>

      <Clause n={4} title="내 기기(브라우저)에 저장하는 정보">
        <p>쿠키는 쓰지 않아요. 대신 브라우저 저장소(localStorage)에 아래 정보를 둬요. 브라우저 설정에서 사이트 데이터를 지우면 함께 지워져요.</p>
        <List items={[
          "최근 분석 목록: 같은 기기에서 결과를 다시 찾기 위한 분석 번호와 링크 토큰 (최대 10개)",
          "결제 전 대기 정보: 결제 후 상세 분석에 쓸, 이름·연락처를 가린 대화 일부와 질문 답. 최대 24시간 보관하고, 리포트가 완성되거나 결과를 지우면 바로 지워요.",
        ]} />
        <p>결제 화면에서는 Paddle의 결제창이 Paddle의 정책에 따라 쿠키 등을 쓸 수 있어요.</p>
      </Clause>

      <Clause n={5} title="처리 위탁과 국외 이전">
        <p>
          서비스 제공(계약 이행)에 필요한 아래 업무를 외부 업체에 맡기며, 이 과정에서 개인정보가 국외로 이전돼요.
          이전은 서비스를 이용할 때마다 네트워크(암호화 통신)로 이루어져요.
          국외 이전을 원하지 않으면 서비스를 이용하지 않을 수 있어요. 이 업무들은 서비스의 핵심 기능이라 이전 없이 제공할 수 없어요.
        </p>
        <Table
          head={["받는 곳", "국가", "맡기는 업무 · 이전 항목", "보관 기간"]}
          rows={[
            [
              <A key="o" href="https://openai.com/policies/privacy-policy">OpenAI, L.L.C.</A>,
              "미국",
              "AI 분석. 대화 통계, 가린 대화 일부, 질문 답",
              "모델 학습에 쓰지 않음(기본 설정). 오남용 감시 목적으로 최대 30일 보관 후 삭제(법적 요구 등 예외 있음)",
            ],
            [
              <A key="p" href="https://www.paddle.com/legal/privacy">Paddle.com Market Limited</A>,
              "영국",
              "결제·세금·환불 처리(판매자). 결제 시 이용자가 Paddle에 직접 입력하는 이메일·결제수단·국가 등과 주문 번호",
              "Paddle 개인정보처리방침에 따름",
            ],
            [
              <A key="s" href="https://supabase.com/privacy">Supabase, Inc.</A>,
              "[확인 필요: 데이터베이스 지역]",
              "데이터베이스 보관. 위 2항의 분석 결과·주문·이용 단계 기록",
              "위 2항의 보관 기간",
            ],
            [
              <A key="v" href="https://vercel.com/legal/privacy-policy">Vercel Inc.</A>,
              "미국",
              "웹 호스팅·서버 실행. 요청 처리 중의 데이터, 접속 기록",
              "Vercel 정책에 따름",
            ],
          ]}
        />
        <p>운영자는 위 업체 외에 개인정보를 제3자에게 제공하지 않아요. 법령에 따라 수사기관 등이 요구하는 경우는 예외예요.</p>
      </Clause>

      <Clause n={6} title="보관 기간과 파기">
        <List items={[
          `분석 결과와 관련 기록은 생성 후 ${RETENTION_DAYS}일이 지나면 자동으로 지워요.`,
          "결과 화면의 '지금 삭제'를 누르면 통계·요약·리포트·접근 토큰을 즉시 지워요. 요청 횟수 제한에 쓰는 빈 기록(IP 해시와 생성 시각)만 24시간 뒤 지워요.",
          "전자 파일은 복구할 수 없는 방법으로 지워요. 종이 문서는 만들지 않아요.",
        ]} />
      </Clause>

      <Clause n={7} title="이용자의 권리">
        <p>
          이용자는 자신의 개인정보에 대해 열람, 정정, 삭제, 처리 정지를 요구하고 동의를 철회할 수 있어요.
          회원 계정이 없어서 결과 링크가 본인 확인 수단이에요. 결과 화면에서 바로 지우거나, 결과 링크와 함께 아래 연락처로 요청해 주세요.
          10일 안에 처리하고 결과를 알려 드려요.
        </p>
        <p>
          결제 정보(이메일·결제수단 등)는 Paddle이 판매자로서 직접 관리해요. 이에 관한 요청은 <A href="https://paddle.net">paddle.net</A> 또는 Paddle 개인정보처리방침의 연락처로 해 주세요.
        </p>
      </Clause>

      <Clause n={8} title="안전하게 지키기 위한 조치">
        <List items={[
          "대화 원문을 서버에 보내지 않고, 보내는 일부도 기기에서 이름·연락처를 먼저 가려요.",
          "모든 통신은 암호화(HTTPS)하고, 결과는 추측할 수 없는 링크 토큰이 있어야만 열 수 있어요. 토큰은 해시값으로만 저장해요.",
          "데이터베이스는 서버에서만 접근할 수 있고, 외부에서 직접 접근하는 권한은 모두 막아 두었어요.",
          "서버 기록에는 대화 내용과 AI 출력을 남기지 않아요.",
        ]} />
      </Clause>

      <Clause n={9} title="개인정보 보호책임자">
        <List items={[
          <>개인정보 보호책임자: {fill(OPERATOR.privacyOfficer, "개인정보 보호책임자")}</>,
          <>연락처: {fill(OPERATOR.email, "이메일")}</>,
        ]} />
        <p>
          개인정보 침해에 대한 상담·신고는 개인정보침해신고센터(국번 없이 118, privacy.kisa.or.kr),
          개인정보분쟁조정위원회(1833-6972, www.kopico.go.kr), 대검찰청(국번 없이 1301), 경찰청(국번 없이 182)에도 할 수 있어요.
        </p>
      </Clause>

      <Clause n={10} title="방침의 변경">
        <p>이 방침을 바꾸면 시행 7일 전에 이 페이지에 알려요. 이용자에게 불리한 중요한 변경은 30일 전에 알려요.</p>
      </Clause>

      <EnglishSummary>
        <p>
          {operator} operates {SERVICE_NAME} and is the controller of the personal data described here.
          Raw KakaoTalk chats are read only on the user&apos;s device and are never stored on our servers. Excerpts sent for analysis are masked on the device first.
          Analysis results are deleted automatically after {RETENTION_DAYS} days, or immediately on request.
        </p>
        <p>
          Recipients: OpenAI (AI analysis, USA; not used for training by default, abuse-monitoring logs kept up to 30 days),
          Paddle.com Market Limited (Merchant of Record for all payments, UK), Supabase (database), Vercel (hosting, USA).
          We do not use cookies; the browser&apos;s localStorage keeps a recent-results list and, for up to 24 hours before payment, the masked chat excerpts.
          Privacy contact: {fill(OPERATOR.email, "email")}.
        </p>
      </EnglishSummary>
    </LegalPage>
  );
}
