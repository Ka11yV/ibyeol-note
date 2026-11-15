import { Lock, ShieldCheck, Trash2 } from "lucide-react";

export const PRIVACY_POINTS = [
  { icon: Lock, text: "대화 원문은 이 기기 안에서만 읽어요. 서버에는 저장하지 않아요." },
  { icon: ShieldCheck, text: "이름·연락처는 가리고, 두 사람은 '나'와 '상대'로만 표시해요. AI 학습에는 쓰지 않아요." },
  { icon: Trash2, text: "분석 결과는 90일 뒤 자동으로 지워지고, 언제든 바로 지울 수 있어요." },
];

export function PrivacyPoints() {
  return (
    <ul className="flex flex-col gap-3 rounded-xl bg-card p-5 ring-1 ring-border text-sm text-secondary-foreground">
      {PRIVACY_POINTS.map(({ icon: Icon, text }) => (
        <li key={text} className="flex gap-3">
          <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
          <span>{text}</span>
        </li>
      ))}
    </ul>
  );
}
