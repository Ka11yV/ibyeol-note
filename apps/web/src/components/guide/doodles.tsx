/**
 * 심리 노트용 손그림 그림(SVG). 흔들리는 펜 선(필터) + 손글씨 글꼴 + 옅은 파스텔 면.
 * 수치는 반드시 출처가 있는 연구 값만 쓰고, 그림 아래 캡션에 출처를 단다.
 */

const INK = "oklch(0.32 0.02 50)";
const r1 = (n: number) => Math.round(n * 10) / 10;

function WobbleDefs() {
  return (
    <defs>
      <filter id="doodle-wobble" x="-5%" y="-5%" width="110%" height="110%">
        {/* 완만하고 약하게 흔든다: 주파수가 높거나 세기가 크면 가는 선이 갈라져 끊겨 보인다 */}
        <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="1" seed="3" />
        <feDisplacementMap in="SourceGraphic" scale="2.2" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  );
}

/** 원 둘레 위의 점 (0도 = 위, 시계 방향) */
const at = (cx: number, cy: number, r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [r1(cx + r * Math.cos(a)), r1(cy + r * Math.sin(a))] as const;
};
function slice(cx: number, cy: number, r: number, from: number, to: number) {
  const [x1, y1] = at(cx, cy, r, from), [x2, y2] = at(cx, cy, r, to);
  return `M${cx} ${cy} L${x1} ${y1} A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x2} ${y2} Z`;
}

/** 얼굴 낙서: 표정만 다르게 */
function Face({ x, y, mood }: { x: number; y: number; mood: "calm" | "avoid" | "anxious" }) {
  return (
    <g>
      <circle cx={x} cy={y} r={36} fill="oklch(0.985 0.01 80)" />
      <circle cx={x} cy={y} r={36} />
      {mood === "calm" && (<>
        <path d={`M${x - 18} ${y - 22} q4 -8 8 -2 M${x - 6} ${y - 24} q4 -8 8 -2`} />
        <circle cx={x - 12} cy={y - 4} r={2.4} fill={INK} /><circle cx={x + 12} cy={y - 4} r={2.4} fill={INK} />
        <path d={`M${x - 14} ${y + 10} q14 14 28 0`} />
      </>)}
      {mood === "avoid" && (<>
        <path d={`M${x - 36} ${y - 8} q36 -42 72 0 M${x - 36} ${y - 8} l-14 4`} />
        <path d={`M${x - 20} ${y + 2} l10 0 M${x + 6} ${y + 2} l10 0`} />
        <circle cx={x - 12} cy={y + 2} r={2.2} fill={INK} /><circle cx={x + 14} cy={y + 2} r={2.2} fill={INK} />
        <path d={`M${x - 10} ${y + 18} l18 -2`} />
        <path d={`M${x + 26} ${y - 2} q4 6 0 10 q-4 -4 0 -10`} />
      </>)}
      {mood === "anxious" && (<>
        <path d={`M${x - 18} ${y - 6} q6 -6 12 0 M${x + 6} ${y - 6} q6 -6 12 0`} />
        <path d={`M${x - 12} ${y - 2} l0 22 M${x + 12} ${y - 2} l0 22`} stroke="oklch(0.6 0.12 240)" />
        <path d={`M${x - 10} ${y + 22} q5 -6 10 0 q5 6 10 0`} />
        <path d={`M${x - 14} ${y - 30} l2 8 M${x} ${y - 32} l0 8 M${x + 14} ${y - 30} l-2 8`} />
      </>)}
    </g>
  );
}

/** 손으로 그은 휘어진 화살표 */
function Arrow({ d, head }: { d: string; head: string }) {
  return <g><path d={d} /><path d={head} /></g>;
}

/** 연인 관계의 애착 유형 비율 (Hazan & Shaver, 1987: 안정 56 · 회피 25 · 불안 19) */
export function AttachmentPie() {
  const cx = 320, cy = 268, r = 120;
  // 위에서 시계 방향: 회피 25% → 불안 19% → 안정 56%
  const avoid = [0, 90], anxious = [90, 158.4], secure = [158.4, 360];
  const label = (from: number, to: number, text: string) => {
    const [x, y] = at(cx, cy, r * 0.58, (from + to) / 2);
    return <text x={x} y={y + 12} textAnchor="middle" fontSize={40} fill={INK} stroke="none">{text}</text>;
  };
  return (
    <figure className="flex flex-col gap-2">
      <svg viewBox="0 0 640 470" role="img" aria-label="연인 관계의 애착 유형 비율: 안정형 56%, 회피형 25%, 불안형 19%" className="h-auto w-full"
        style={{ fontFamily: "var(--font-hand)" }}>
        <WobbleDefs />
        <text x={300} y={50} textAnchor="middle" fontSize={34} fill={INK}>&lt;연인 관계의 애착 유형&gt;</text>
        <g filter="url(#doodle-wobble)">
          <path d={slice(cx, cy, r, secure[0], secure[1])} fill="oklch(0.88 0.08 155)" />
          <path d={slice(cx, cy, r, avoid[0], avoid[1])} fill="oklch(0.84 0.07 270)" />
          <path d={slice(cx, cy, r, anxious[0], anxious[1])} fill="oklch(0.8 0.09 20)" />
          <g fill="none" stroke={INK} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
            <circle cx={cx} cy={cy} r={r} />
            <path d={`M${cx} ${cy} L${at(cx, cy, r, 0).join(" ")} M${cx} ${cy} L${at(cx, cy, r, 90).join(" ")} M${cx} ${cy} L${at(cx, cy, r, 158.4).join(" ")}`} />
            <Face x={92} y={136} mood="calm" />
            <Face x={478} y={128} mood="avoid" />
            <Face x={548} y={392} mood="anxious" />
            <Arrow d="M196 300 C160 300 150 250 120 214" head="M120 214 l-2 14 M120 214 l12 6" />
            <Arrow d="M436 236 C470 234 480 210 482 180" head="M482 180 l-8 10 M482 180 l9 9" />
            <Arrow d="M432 330 C440 380 470 392 496 392" head="M496 392 l-11 -7 M496 392 l-11 7" />
          </g>
          {label(secure[0], secure[1], "56%")}
          {label(avoid[0], avoid[1], "25%")}
          {label(anxious[0], anxious[1], "19%")}
        </g>
        <text x={150} y={144} fontSize={34} fill={INK}>안정형</text>
        <text x={522} y={138} fontSize={34} fill={INK}>회피형</text>
        <text x={470} y={462} fontSize={34} fill={INK}>불안형</text>
      </svg>
      <figcaption className="text-center text-xs leading-5 text-muted-foreground">
        신문 독자 설문으로 본 연인 관계의 애착 유형 (Hazan &amp; Shaver, 1987). 연구마다 비율은 조금씩 다르고, 같은 사람도 관계마다 달라질 수 있어요.
      </figcaption>
    </figure>
  );
}
