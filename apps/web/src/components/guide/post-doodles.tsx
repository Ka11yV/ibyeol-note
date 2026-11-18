/**
 * 심리 노트 글마다 넣는 손그림 그림 (SVG).
 * 원칙: 연구 수치는 글에 인용한 값만, 그 밖의 그림은 개념도나 예시로 보여 주고 캡션에 밝힌다.
 * 공통: 완만하게 흔들리는 펜 선(끊기지 않게 약하게) + 나눔펜 손글씨 + 옅은 파스텔 면.
 */
import { useId } from "react";

const INK = "oklch(0.32 0.02 50)";
const PAPER = "oklch(0.985 0.01 80)";
const GREEN = "oklch(0.88 0.08 155)", BLUE = "oklch(0.86 0.06 265)", RED = "oklch(0.82 0.08 20)", YELLOW = "oklch(0.93 0.08 92)";
const r1 = (n: number) => Math.round(n * 10) / 10;

/* ───────── 공통 틀 ───────── */

function Doodle({ label, caption, h = 400, children }: { label: string; caption: string; h?: number; children: React.ReactNode }) {
  const id = useId().replace(/:/g, "");
  return (
    <figure className="my-2 flex flex-col gap-2 rounded-2xl bg-card p-4 ring-1 ring-border sm:p-6">
      <svg viewBox={`0 0 640 ${h}`} role="img" aria-label={label} className="h-auto w-full" style={{ fontFamily: "var(--font-hand)" }}>
        <defs>
          <filter id={`w${id}`} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="1" seed="5" />
            <feDisplacementMap in="SourceGraphic" scale="2.2" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
        <g filter={`url(#w${id})`} fill="none" stroke={INK} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
          {children}
        </g>
      </svg>
      <figcaption className="text-center text-xs leading-5 text-muted-foreground">{caption}</figcaption>
    </figure>
  );
}

/** 손글씨 글자 (선 그룹 안에서 써도 채움으로 그려지게) */
function T({ x, y, s = 30, a = "middle", c = INK, children }: { x: number; y: number; s?: number; a?: "start" | "middle" | "end"; c?: string; children: React.ReactNode }) {
  return <text x={x} y={y} fontSize={s} textAnchor={a} fill={c} stroke="none">{children}</text>;
}

/** 휘어진 화살표: 시작 → (조절점) → 끝, 머리는 끝 방향에 맞춰 */
function Arrow({ x1, y1, cx, cy, x2, y2, w }: { x1: number; y1: number; cx: number; cy: number; x2: number; y2: number; w?: number }) {
  const ang = Math.atan2(y2 - cy, x2 - cx);
  const L = 13, spread = 0.5;
  const h1 = [x2 - L * Math.cos(ang - spread), y2 - L * Math.sin(ang - spread)];
  const h2 = [x2 - L * Math.cos(ang + spread), y2 - L * Math.sin(ang + spread)];
  return (
    <g strokeWidth={w}>
      <path d={`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`} />
      <path d={`M${r1(h1[0])} ${r1(h1[1])} L${x2} ${y2} L${r1(h2[0])} ${r1(h2[1])}`} />
    </g>
  );
}

type Mood = "calm" | "sad" | "anxious" | "avoid" | "angry" | "smirk" | "flat" | "think";

function Face({ x, y, r = 34, mood }: { x: number; y: number; r?: number; mood: Mood }) {
  const e = r * 0.34, ey = y - r * 0.12;
  const dot = (dx: number) => <circle cx={x + dx} cy={ey} r={2.4} fill={INK} stroke="none" />;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={PAPER} />
      {mood === "calm" && <>{dot(-e)}{dot(e)}<path d={`M${x - e} ${y + r * 0.3} q${e} ${r * 0.4} ${e * 2} 0`} /></>}
      {mood === "sad" && <>{dot(-e)}{dot(e)}<path d={`M${x - e} ${y + r * 0.48} q${e} ${-r * 0.3} ${e * 2} 0`} /></>}
      {mood === "anxious" && <>
        <path d={`M${x - e - 6} ${ey - 4} q6 -6 12 0 M${x + e - 6} ${ey - 4} q6 -6 12 0`} />
        <path d={`M${x - e} ${ey + 2} l0 ${r * 0.55} M${x + e} ${ey + 2} l0 ${r * 0.55}`} stroke="oklch(0.6 0.12 240)" />
        <path d={`M${x - e * 0.8} ${y + r * 0.6} q${e * 0.4} -5 ${e * 0.8} 0 q${e * 0.4} 5 ${e * 0.8} 0`} />
      </>}
      {mood === "avoid" && <>
        <path d={`M${x - e - 6} ${ey} l10 0 M${x + e - 4} ${ey} l10 0`} />{dot(-e + 4)}{dot(e + 6)}
        <path d={`M${x - e * 0.6} ${y + r * 0.45} l${e * 1.2} -2`} />
      </>}
      {mood === "angry" && <>
        <path d={`M${x - e - 6} ${ey - 8} l12 5 M${x + e + 6} ${ey - 8} l-12 5`} />{dot(-e)}{dot(e)}
        <path d={`M${x - e} ${y + r * 0.5} q${e} ${-r * 0.25} ${e * 2} 0`} />
      </>}
      {mood === "smirk" && <>
        <path d={`M${x - e - 6} ${ey} l12 0 M${x + e - 6} ${ey} l12 0`} />
        <path d={`M${x - e * 0.8} ${y + r * 0.4} q${e} 4 ${e * 1.8} -8`} />
      </>}
      {mood === "flat" && <>{dot(-e)}{dot(e)}<path d={`M${x - e} ${y + r * 0.4} l${e * 2} 0`} /></>}
      {mood === "think" && <>{dot(-e)}{dot(e)}<path d={`M${x - e * 0.4} ${y + r * 0.42} q${e * 0.4} -3 ${e * 0.8} 0`} /></>}
      <circle cx={x} cy={y} r={r} />
    </g>
  );
}

/** 사람 (머리 + 몸) */
function Person({ x, y, mood = "calm", s = 1, back = false }: { x: number; y: number; mood?: Mood; s?: number; back?: boolean }) {
  const r = 26 * s;
  return (
    <g>
      {back ? <><circle cx={x} cy={y} r={r} fill={PAPER} /><circle cx={x} cy={y} r={r} /><path d={`M${x - r * 0.6} ${y - r * 0.5} q${r * 0.6} -${r * 0.4} ${r * 1.2} 0`} /></>
        : <Face x={x} y={y} r={r} mood={mood} />}
      <path d={`M${x} ${y + r} L${x} ${y + r + 56 * s} M${x} ${y + r + 18 * s} L${x - 22 * s} ${y + r + 40 * s} M${x} ${y + r + 18 * s} L${x + 22 * s} ${y + r + 40 * s} M${x} ${y + r + 56 * s} L${x - 16 * s} ${y + r + 88 * s} M${x} ${y + r + 56 * s} L${x + 16 * s} ${y + r + 88 * s}`} />
    </g>
  );
}

/** 휴대폰 */
function Phone({ x, y, w = 130, h = 220, children }: { x: number; y: number; w?: number; h?: number; children?: React.ReactNode }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={20} fill={PAPER} />
      <rect x={x} y={y} width={w} height={h} rx={20} />
      <path d={`M${x + w / 2 - 14} ${y + 14} l28 0`} />
      {children}
    </g>
  );
}

/** 말풍선 (꼬리 방향 left|right) */
function Bubble({ x, y, w, h, tail = "left", fill = PAPER }: { x: number; y: number; w: number; h: number; tail?: "left" | "right"; fill?: string }) {
  const tx = tail === "left" ? x + 18 : x + w - 18;
  const d = tail === "left"
    ? `M${x + 14} ${y} H${x + w - 14} Q${x + w} ${y} ${x + w} ${y + 14} V${y + h - 14} Q${x + w} ${y + h} ${x + w - 14} ${y + h} H${tx + 12} L${tx - 8} ${y + h + 14} L${tx} ${y + h} H${x + 14} Q${x} ${y + h} ${x} ${y + h - 14} V${y + 14} Q${x} ${y} ${x + 14} ${y} Z`
    : `M${x + 14} ${y} H${x + w - 14} Q${x + w} ${y} ${x + w} ${y + 14} V${y + h - 14} Q${x + w} ${y + h} ${x + w - 14} ${y + h} H${tx} L${tx + 8} ${y + h + 14} L${tx - 12} ${y + h} H${x + 14} Q${x} ${y + h} ${x} ${y + h - 14} V${y + 14} Q${x} ${y} ${x + 14} ${y} Z`;
  return <path d={d} fill={fill} />;
}

/** 둥근 상자 + 글 (여러 줄) */
function Box({ x, y, w, h, lines, fill = PAPER, s = 28 }: { x: number; y: number; w: number; h: number; lines: string[]; fill?: string; s?: number }) {
  const top = y + h / 2 - ((lines.length - 1) * s * 1.05) / 2 + s * 0.35;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={16} fill={fill} />
      {lines.map((l, i) => <T key={i} x={x + w / 2} y={top + i * s * 1.05} s={s}>{l}</T>)}
    </g>
  );
}

/** 순환 고리: 원 둘레에 단계, 단계 사이 화살표 */
function Cycle({ cx, cy, r, steps, fills }: { cx: number; cy: number; r: number; steps: string[][]; fills: string[] }) {
  const n = steps.length, bw = 170, bh = 74;
  const pos = steps.map((_, i) => {
    const a = (-90 + (i * 360) / n) * (Math.PI / 180);
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
  });
  return (
    <g>
      {pos.map(([x, y], i) => {
        const [nx, ny] = pos[(i + 1) % n];
        const mx = (x + nx) / 2, my = (y + ny) / 2;
        const ox = (mx - cx) * 0.35, oy = (my - cy) * 0.35;
        const k = 0.42;
        return <Arrow key={`a${i}`} x1={r1(x + (nx - x) * (1 - k) * 0.5 + (nx - x) * 0.08)} y1={r1(y + (ny - y) * 0.26)} cx={r1(mx + ox)} cy={r1(my + oy)}
          x2={r1(nx - (nx - x) * 0.26)} y2={r1(ny - (ny - y) * 0.26)} />;
      })}
      {pos.map(([x, y], i) => <Box key={i} x={r1(x - bw / 2)} y={r1(y - bh / 2)} w={bw} h={bh} lines={steps[i]} fill={fills[i % fills.length]} s={26} />)}
    </g>
  );
}

/* ───────── 글마다 그림 ───────── */

/** 불안형: 확인할수록 불안해지는 고리 */
export function AnxiousLoopDoodle() {
  return (
    <Doodle label="불안 → 확인 → 잠깐 안심 → 더 큰 불안으로 도는 고리" caption="확인은 잠깐 안심을 주지만, 곧 다시 확인하고 싶어지는 고리를 만들어요 (Marshall, 2012를 바탕으로 한 개념도)." h={430}>
      <Cycle cx={320} cy={225} r={150} steps={[["불안해요"], ["프로필·대화방", "확인"], ["잠깐 안심"], ["더 큰 불안"]]} fills={[RED, YELLOW, GREEN, RED]} />
      <Face x={320} y={225} r={40} mood="anxious" />
    </Doodle>
  );
}

/** 회피형 후회: 꺼 둔 마음이 지치면 새어 나온다 */
export function AvoidantRegretDoodle() {
  return (
    <Doodle label="평소에는 꺼 둔 마음이, 지치거나 바쁠 때 새어 나오는 모습" caption="억누른 이별 생각은 머리를 많이 써야 할 때 다시 올라왔어요 (Mikulincer, Dolev & Shaver, 2004를 바탕으로 한 개념도)." h={350}>
      <T x={150} y={46} s={34}>평소</T>
      <Person x={150} y={100} mood="flat" s={1.3} />
      <rect x={222} y={150} width={48} height={76} rx={10} fill={PAPER} />
      <path d="M234 200 l24 0 M246 162 l0 26" />
      <T x={246} y={262} s={26}>꺼 둠</T>
      <Arrow x1={296} y1={190} cx={330} cy={146} x2={366} y2={190} />
      <T x={331} y={238} s={24}>지치거나</T>
      <T x={331} y={266} s={24}>바쁠 때</T>
      <T x={480} y={46} s={34}>그때</T>
      <Person x={480} y={100} mood="sad" s={1.3} />
      <path d="M520 72 q16 -20 34 -10 q16 -22 36 -4" />
      <path d="M552 104 c-10 -18 16 -28 16 -10 c0 -18 26 -8 16 10 l-16 16 z" fill={RED} />
      <T x={480} y={330} s={26}>새어 나오는 마음</T>
    </Doodle>
  );
}

/** 노컨택: 연락하고 싶을 때 하루 미루기 */
export function NoContactFlowDoodle() {
  return (
    <Doodle label="연락하고 싶은 마음이 들면 하루 미루고, 마음이 가라앉으면 다시 생각하는 흐름" caption="충동과 행동 사이에 시간을 두는 연습. 날짜가 아니라 내 상태가 기준이에요 (개념도)." h={340}>
      <Box x={20} y={120} w={170} h={90} lines={["연락하고", "싶다!"]} fill={RED} />
      <Arrow x1={196} y1={165} cx={220} cy={130} x2={244} y2={165} />
      <Box x={248} y={120} w={150} h={90} lines={["하루만", "미루기"]} fill={YELLOW} />
      <Arrow x1={404} y1={165} cx={428} cy={130} x2={452} y2={165} />
      <Box x={456} y={120} w={164} h={90} lines={["마음이", "가라앉았나?"]} fill={GREEN} />
      {/* 서랍 속 휴대폰 */}
      <rect x={270} y={240} width={110} height={60} rx={8} fill={PAPER} />
      <path d="M300 270 l50 0" />
      <T x={325} y={326} s={22}>휴대폰은 서랍에</T>
      <T x={320} y={70} s={30}>하루가 지나면, 보내고 싶은 말이 달라져요</T>
    </Doodle>
  );
}

/** 통보한 사람: 남고 싶은 이유와 떠나고 싶은 이유 사이의 저울 */
export function OneWhoLeftScaleDoodle() {
  return (
    <Doodle label="남고 싶은 이유와 떠나고 싶은 이유를 함께 올려 둔 저울" caption="떠날지 고민하는 사람의 절반가량은 두 마음을 동시에 가지고 있었어요 (Joel, MacDonald & Page-Gould, 2018)." h={390}>
      <path d="M320 340 L320 110 M280 340 L360 340" />
      <path d="M150 140 L490 110" />
      <circle cx={320} cy={110} r={8} fill={INK} stroke="none" />
      <path d="M150 140 L110 230 M150 140 L190 230 M100 230 Q150 262 200 230" fill={GREEN} />
      <path d="M490 110 L450 200 M490 110 L530 200 M440 200 Q490 232 540 200" fill={RED} />
      <T x={150} y={290} s={28}>남고 싶은 이유</T>
      <T x={490} y={260} s={28}>떠나고 싶은 이유</T>
      <T x={150} y={320} s={22} c="oklch(0.45 0.02 50)">정, 추억, 함께한 시간</T>
      <T x={490} y={290} s={22} c="oklch(0.45 0.02 50)">지침, 서운함</T>
      <Face x={320} y={60} r={30} mood="think" />
    </Doodle>
  );
}

/** 다시 만난 연인: 같은 장면이 돌아오는 고리 */
export function AgainLoopDoodle() {
  return (
    <Doodle label="헤어짐, 그리움, 다시 만남, 같은 장면이 반복되는 고리" caption="연인 10명 중 4명 이상이 다시 만나지만(Halpern-Meekin 외, 2013), 아무것도 바뀌지 않으면 같은 장면이 돌아와요 (개념도)." h={440}>
      <Cycle cx={320} cy={230} r={155} steps={[["헤어짐"], ["그리움"], ["다시 만남"], ["같은 장면", "또 반복"]]} fills={[RED, BLUE, GREEN, YELLOW]} />
      <T x={320} y={222} s={28}>무엇이</T>
      <T x={320} y={254} s={28}>바뀌었나요?</T>
    </Doodle>
  );
}

/** 네 가지 말버릇: 비난·경멸·방어·담쌓기 */
export function FourHorsemenDoodle() {
  const col = [80, 228, 376, 540];
  return (
    <Doodle label="비난, 경멸, 방어, 담쌓기를 나타낸 네 얼굴" caption="가트먼이 찾은 이별을 예고하는 네 가지 대화 방식 (Gottman, 1994)." h={330}>
      {/* 비난: 가리키는 손가락 */}
      <Face x={col[0]} y={130} r={44} mood="angry" />
      <path d={`M${col[0] + 44} ${150} l40 -6 M${col[0] + 84} ${144} l-8 -8 M${col[0] + 84} ${144} l-6 9`} />
      {/* 경멸: 비웃음 + 눈 굴리기 */}
      <Face x={col[1]} y={130} r={44} mood="smirk" />
      <path d={`M${col[1] - 20} ${100} q8 -14 16 0 M${col[1] + 6} ${100} q8 -14 16 0`} />
      {/* 방어: 방패 */}
      <Face x={col[2]} y={130} r={44} mood="flat" />
      <path d={`M${col[2] + 30} ${110} l34 -10 l34 10 q0 46 -34 64 q-34 -18 -34 -64 z`} fill={BLUE} />
      {/* 담쌓기: 벽 뒤에 숨은 얼굴 */}
      <Face x={col[3]} y={118} r={44} mood="avoid" />
      <path d={`M${col[3] - 58} 136 h116 v58 h-116 z`} fill={YELLOW} />
      <path d={`M${col[3] - 58} 156 h116 M${col[3] - 58} 176 h116 M${col[3] - 20} 136 v20 M${col[3] + 20} 136 v20 M${col[3]} 156 v20 M${col[3] - 38} 156 v20 M${col[3] + 38} 156 v20 M${col[3] - 20} 176 v18 M${col[3] + 20} 176 v18`} />
      {["비난", "경멸", "방어", "담쌓기"].map((t, i) => <T key={t} x={col[i]} y={230} s={34}>{t}</T>)}
      {["\"너는 항상\"", "\"ㅋ 그래\"", "\"너도 그랬잖아\"", "\"됐어\""].map((t, i) => <T key={t} x={col[i]} y={274} s={22} c="oklch(0.45 0.02 50)">{t}</T>)}
    </Doodle>
  );
}

/** 카톡 답장: 평소 기준 대비 흐름의 변화 (예시 그래프) */
export function ReplyTrendDoodle() {
  const pts = [[80, 250], [130, 246], [180, 252], [230, 244], [280, 250], [330, 236], [380, 210], [430, 190], [480, 160], [530, 140], [580, 120]];
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");
  return (
    <Doodle label="몇 주 동안 평소와 비슷하던 답장 시간이 점점 길어지는 예시 그래프" caption="예시 그림이에요. 한 번의 늦은 답이 아니라, 그 사람의 평소와 비교한 몇 주의 흐름을 보세요 (Kalman 외, 2006을 바탕으로 한 개념도)." h={340}>
      <path d="M60 290 L600 290 M60 290 L60 70" />
      <T x={70} y={64} s={22} a="start">답장까지 걸린 시간</T>
      <T x={600} y={322} s={22} a="end">몇 주</T>
      <path d="M60 248 L330 248" strokeDasharray="6 8" stroke="oklch(0.55 0.02 50)" />
      <T x={196} y={234} s={24}>그 사람의 평소</T>
      <path d={d} stroke="oklch(0.52 0.12 18)" strokeWidth={4} />
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4} fill="oklch(0.52 0.12 18)" stroke="none" />)}
      <T x={500} y={112} s={26}>흐름이 달라졌어요</T>
      <Arrow x1={470} y1={124} cx={460} cy={140} x2={472} y2={156} />
    </Doodle>
  );
}

/** 권태기: 갈림길 */
export function BoredomForkDoodle() {
  return (
    <Doodle label="설렘이 줄어든 뒤 권태로 가는 길과 끝으로 가는 길로 나뉘는 갈림길" caption="권태는 함께 새로운 걸 하면 다시 가까워질 수 있고(Aron 외, 2000), 경멸과 무덤덤함은 끝에 가까운 신호예요(Gottman & Levenson, 2002)." h={380}>
      <Box x={230} y={30} w={180} h={70} lines={["설렘이 줄었어요"]} fill={YELLOW} s={26} />
      <path d="M320 100 L320 160 M320 160 Q240 190 170 220 M320 160 Q400 190 470 220" />
      <Box x={40} y={220} w={240} h={110} lines={["권태", "다정함은 남아 있어요", "새로운 걸 함께 → 다시 가까이"]} fill={GREEN} s={22} />
      <Box x={360} y={220} w={240} h={110} lines={["끝에 가까운 신호", "비꼬기, 무반응", "싸워도 덤덤함"]} fill={RED} s={22} />
    </Doodle>
  );
}

/** 환승이별: 새 사람 곁에서 뒤돌아보는 모습 */
export function ReboundDoodle() {
  return (
    <Doodle label="새 연인과 손을 잡았지만 지난 사람과 비교하며 뒤돌아보는 모습" caption="빨리 새 관계를 시작한 사람은 새 사람을 전 연인과 더 많이 비교했어요 (Brumbaugh & Fraley, 2015)." h={380}>
      <Person x={380} y={110} mood="think" />
      <Person x={500} y={110} mood="calm" />
      <path d="M402 168 Q440 182 478 168" />
      <path d="M440 170 c-6 -10 8 -16 8 -6 c0 -10 14 -4 8 6 l-8 8 z" fill={RED} />
      <Bubble x={150} y={40} w={190} h={70} tail="right" fill={BLUE} />
      <T x={245} y={84} s={26}>그때 그 사람은…</T>
      <Person x={130} y={190} mood="flat" back />
      <path d="M180 250 Q260 260 340 250" strokeDasharray="4 10" />
      <T x={130} y={360} s={24}>지난 사람</T>
      <T x={440} y={360} s={24}>새 사람</T>
    </Doodle>
  );
}

/** "헤어지자"를 자주 말하는 연인: 항의 행동의 고리 */
export function BreakupThreatDoodle() {
  return (
    <Doodle label="서운함, 헤어지자는 말, 붙잡음, 잠깐 안심이 반복되는 고리" caption="'헤어지자'가 붙잡음으로 끝나면 잠깐 안심이 되어 반복되기 쉬워요. 애착 이론의 '항의 행동' (Bowlby, 1973)을 바탕으로 한 개념도." h={440}>
      <Cycle cx={320} cy={230} r={155} steps={[["서운함"], ["\"헤어지자\""], ["붙잡음"], ["잠깐 안심"]]} fills={[YELLOW, RED, BLUE, GREEN]} />
      <path d="M296 214 l14 18 l-10 6 l16 20" stroke="oklch(0.52 0.12 18)" />
      <T x={320} y={290} s={22}>바닥이 조금씩 금 가요</T>
    </Doodle>
  );
}

/** 전 연인의 연락: 한 줄에 담긴 여러 이유 */
export function ExReachedOutDoodle() {
  return (
    <Doodle label="잘 지내라는 한 줄 메시지와 그 뒤에 있을 수 있는 여러 이유" caption="전 연인에게 연락하는 이유는 여러 갈래예요. 가장 많이 꼽힌 건 '믿을 수 있는 사람이었고 정이 남아서'였어요 (Mogilski & Welling, 2017)." h={380}>
      <Phone x={250} y={70} w={140} h={240}>
        <Bubble x={266} y={130} w={108} h={50} tail="left" fill={BLUE} />
        <T x={320} y={164} s={24}>잘 지내?</T>
      </Phone>
      <Box x={24} y={60} w={180} h={64} lines={["정이 남아서"]} fill={GREEN} s={26} />
      <Box x={24} y={170} w={180} h={64} lines={["외로워서"]} fill={YELLOW} s={26} />
      <Box x={24} y={280} w={180} h={64} lines={["아직 좋아서"]} fill={RED} s={26} />
      <Box x={436} y={110} w={180} h={64} lines={["물건·볼일"]} fill={PAPER} s={26} />
      <Box x={436} y={230} w={180} h={64} lines={["확인하고 싶어서"]} fill={BLUE} s={24} />
      <path d="M204 92 L250 140 M204 202 L250 190 M204 312 L250 240 M436 142 L390 160 M436 262 L390 230" strokeDasharray="4 8" />
    </Doodle>
  );
}

/** 첫 메시지: 길고 무거운 말 대신 짧고 담백하게 */
export function FirstMessageDoodle() {
  return (
    <Doodle label="긴 장문 메시지에는 엑스 표시, 짧고 책임을 인정하는 메시지에는 동그라미 표시" caption="가장 효과적인 사과 요소는 '내 잘못이었어'라는 책임 인정이었어요 (Lewicki, Polin & Lount, 2016)." h={360}>
      <Bubble x={40} y={50} w={250} h={200} tail="right" fill={PAPER} />
      {[80, 104, 128, 152, 176, 200, 224].map((y, i) => <path key={y} d={`M64 ${y} L${i % 3 === 2 ? 210 : 266} ${y}`} stroke="oklch(0.6 0.02 50)" strokeWidth={2.4} />)}
      <path d="M60 60 L276 236 M276 60 L60 236" stroke="oklch(0.52 0.12 18)" strokeWidth={5} />
      <T x={165} y={312} s={26}>길고 무거운 장문</T>
      <Bubble x={360} y={110} w={240} h={90} tail="right" fill={BLUE} />
      <T x={480} y={150} s={22}>그땐 내가 미뤘던 것 같아.</T>
      <T x={480} y={180} s={22}>미안해. 답은 안 해도 돼.</T>
      <path d="M560 70 l18 22 l36 -46" stroke="oklch(0.55 0.12 150)" strokeWidth={6} />
      <T x={480} y={312} s={26}>짧고, 책임은 구체적으로</T>
    </Doodle>
  );
}

/** SNS 신호: 보고 있다 ≠ 돌아오고 싶다 */
export function SnsSignalsDoodle() {
  return (
    <Doodle label="스토리를 본 사람 표시와 눈, 그리고 보는 것과 돌아오는 것은 다르다는 그림" caption="이별 뒤 SNS 확인은 괴로움이 클수록 많아요 (Fox & Tokunaga, 2015). 보고 있다는 것과 돌아오고 싶다는 것은 달라요." h={360}>
      <Phone x={60} y={50} w={150} h={250}>
        <circle cx={135} cy={130} r={40} stroke="oklch(0.6 0.15 30)" strokeWidth={4} />
        <circle cx={135} cy={130} r={30} fill={BLUE} />
        <path d="M100 220 q35 -28 70 0 q-35 28 -70 0 z" />
        <circle cx={135} cy={220} r={8} fill={INK} stroke="none" />
        <T x={135} y={268} s={20}>본 사람 1</T>
      </Phone>
      <T x={330} y={150} s={40}>보고 있어요</T>
      <T x={330} y={200} s={44} c="oklch(0.52 0.12 18)">≠</T>
      <T x={330} y={250} s={40}>돌아오고 싶어요</T>
      <Face x={540} y={190} r={50} mood="think" />
      <path d="M520 120 q20 -24 40 -6 M582 132 q12 -10 18 4" />
    </Doodle>
  );
}

/** 차단: 문은 그 사람이 닫았고, 열쇠도 그 사람에게 */
export function BlockedDoodle() {
  return (
    <Doodle label="닫힌 문 앞에서 문을 두드리지 않고 돌아서서 자기 마음을 돌보는 사람" caption="많은 차단은 상대를 벌주기보다 스스로를 지키려는 선택이에요 (Fox & Tokunaga, 2015). 다시 열지는 그 사람이 정해요." h={380}>
      <rect x={120} y={60} width={150} height={260} rx={6} fill={BLUE} />
      <circle cx={246} cy={196} r={7} fill={INK} stroke="none" />
      <circle cx={195} cy={130} r={30} stroke="oklch(0.52 0.12 18)" strokeWidth={4} />
      <path d="M174 109 L216 151" stroke="oklch(0.52 0.12 18)" strokeWidth={4} />
      <T x={195} y={350} s={26}>그 사람이 닫은 문</T>
      <Person x={430} y={140} mood="calm" />
      <path d="M470 230 q30 -10 40 -40" />
      <path d="M500 196 c-10 -14 10 -22 12 -8 c2 -14 22 -6 12 8 l-12 12 z" fill={GREEN} />
      <Arrow x1={300} y1={250} cx={340} cy={290} x2={380} y2={260} />
      <T x={470} y={350} s={26}>문 대신 내 마음 돌보기</T>
    </Doodle>
  );
}

/** 운명일까 노력일까: 같은 갈등, 두 가지 믿음이 가는 길 */
export function DestinyGrowthDoodle() {
  return (
    <Doodle label="같은 갈등에서 운명 믿음은 '안 맞나 봐'로, 성장 믿음은 '어디서 엇갈렸지'로 가는 두 갈래" caption="사랑에 대한 두 가지 믿음 (Knee, 1998)을 바탕으로 한 개념도예요." h={420}>
      <Box x={240} y={24} w={160} h={68} lines={["갈등"]} fill={YELLOW} s={30} />
      <Arrow x1={290} y1={96} cx={210} cy={130} x2={170} y2={176} />
      <Arrow x1={350} y1={96} cx={430} cy={130} x2={470} y2={176} />
      <T x={160} y={150} s={22} a="end">운명 믿음</T>
      <T x={480} y={150} s={22} a="start">성장 믿음</T>
      <Box x={40} y={186} w={250} h={82} lines={["\"우린 안 맞나 봐\""]} fill={RED} s={26} />
      <Box x={350} y={186} w={250} h={82} lines={["\"어디서 엇갈렸지?\""]} fill={BLUE} s={26} />
      <Arrow x1={165} y1={272} cx={165} cy={300} x2={165} y2={326} />
      <Arrow x1={475} y1={272} cx={475} cy={300} x2={475} y2={326} />
      <Box x={60} y={332} w={210} h={68} lines={["멀어지거나 끝"]} fill={PAPER} s={26} />
      <Box x={370} y={332} w={210} h={68} lines={["함께 넘어가기"]} fill={GREEN} s={26} />
    </Doodle>
  );
}

/** 사랑의 언어: 내가 주는 사랑과 상대가 기다리는 사랑 */
export function LoveLanguageDoodle() {
  return (
    <Doodle label="한 사람은 선물을 내밀고, 다른 사람은 그냥 이야기를 들어 주길 바라는 모습" caption="같은 마음도 상대에게 닿는 방식이 다를 수 있어요. 이해를 돕기 위한 예시 그림이에요." h={380}>
      <Person x={170} y={150} mood="calm" />
      <Person x={470} y={150} mood="sad" />
      <rect x={222} y={196} width={56} height={46} rx={6} fill={YELLOW} />
      <rect x={222} y={196} width={56} height={46} rx={6} />
      <path d="M250 196 L250 242 M222 216 L278 216 M250 196 q-14 -18 -22 -4 q8 8 22 4 q14 -18 22 -4 q-8 8 -22 4" />
      <Bubble x={60} y={24} w={210} h={64} tail="right" fill={GREEN} />
      <T x={165} y={66} s={24}>이거 보면 좋아하겠지</T>
      <Bubble x={380} y={24} w={230} h={64} tail="left" fill={BLUE} />
      <T x={495} y={66} s={24}>그냥 얘기 들어 줬으면…</T>
      <T x={170} y={350} s={24}>내가 주는 사랑</T>
      <T x={470} y={350} s={24}>상대가 기다리는 사랑</T>
    </Doodle>
  );
}

/** 나만 노력하는 것 같을 때: 각자 기억하는 자기 몫이 가운데서 겹친다 */
export function OnlyMeDoodle() {
  return (
    <Doodle label="0에서 100%까지의 막대 위에서, 내가 기억하는 내 몫과 상대가 기억하는 상대 몫이 가운데서 겹치는 그림" caption="각자 자기 몫을 더 크게 기억해서, 더하면 100%를 넘어요 (Ross & Sicoly, 1979). 막대의 길이는 이해를 돕기 위한 예시예요." h={340}>
      <T x={40} y={56} s={26} a="start">내가 기억하는 내 몫</T>
      <rect x={40} y={74} width={360} height={52} rx={10} fill={GREEN} />
      <rect x={40} y={74} width={360} height={52} rx={10} />
      <rect x={240} y={150} width={360} height={52} rx={10} fill={BLUE} />
      <rect x={240} y={150} width={360} height={52} rx={10} />
      <T x={600} y={236} s={26} a="end">상대가 기억하는 상대 몫</T>
      <path d="M240 64 L240 212 M400 64 L400 212" strokeDasharray="4 9" stroke="oklch(0.52 0.12 18)" />
      <path d="M40 276 L600 276 M40 266 L40 286 M600 266 L600 286" strokeWidth={2.4} />
      <T x={40} y={316} s={22}>0</T>
      <T x={600} y={316} s={22}>100%</T>
      <T x={320} y={316} s={24} c="oklch(0.52 0.12 18)">둘 다 &lsquo;내가 했다&rsquo;고 기억하는 부분</T>
      <path d="M240 262 L400 262" stroke="oklch(0.52 0.12 18)" strokeWidth={5} />
    </Doodle>
  );
}

/** "노력할게": 마음과 행동 사이의 틈, 그 위에 놓는 다리 */
export function IntentionGapDoodle() {
  return (
    <Doodle label="'노력할게'라는 마음과 실제 행동 사이의 틈을 '언제, 무엇을'이라는 다리가 잇는 모습" caption="마음먹은 것과 행동 사이에는 틈이 있어요 (Sheeran, 2002). '언제, 무엇을'까지 정한 계획이 그 틈을 줄여요 (Gollwitzer, 1999)." h={380}>
      <path d="M20 250 L230 250 L230 360 M410 360 L410 250 L620 250" />
      <path d="M232 300 q20 -10 40 4 q30 18 60 -4 q30 -16 76 6" strokeDasharray="4 10" />
      <Person x={120} y={120} mood="think" />
      <Bubble x={50} y={14} w={170} h={56} tail="right" fill={YELLOW} />
      <T x={135} y={52} s={26}>노력할게</T>
      <T x={515} y={210} s={26}>달라진 행동</T>
      <path d="M220 236 Q320 196 420 236" strokeWidth={4} />
      <path d="M250 228 l0 22 M290 216 l0 30 M330 210 l0 32 M370 216 l0 30 M400 228 l0 20" strokeWidth={2.4} />
      <rect x={250} y={140} width={140} height={48} rx={10} fill={GREEN} />
      <rect x={250} y={140} width={140} height={48} rx={10} />
      <T x={320} y={173} s={24}>언제, 무엇을</T>
      <T x={320} y={340} s={22}>마음과 행동 사이의 틈</T>
    </Doodle>
  );
}

/** 재회하고 싶은 이유: 아픔을 멈추려는 길과 달라져서 다시 시작하는 길 */
export function PainOrPersonDoodle() {
  return (
    <Doodle label="아픔을 멈추려고 돌아가면 같은 이별로, 달라진 우리로 돌아가면 새로운 시작으로 이어지는 갈림길" caption="같은 '다시 만나고 싶어요'도 이유에 따라 다른 길로 가요. 연구를 바탕으로 한 개념도예요." h={420}>
      <Person x={320} y={70} mood="sad" s={0.9} />
      <Arrow x1={290} y1={190} cx={220} cy={220} x2={180} y2={252} />
      <Arrow x1={350} y1={190} cx={420} cy={220} x2={460} y2={252} />
      <Box x={30} y={258} w={270} h={70} lines={["아픔을 멈추고 싶어서"]} fill={RED} s={24} />
      <Box x={340} y={258} w={270} h={70} lines={["달라진 우리로"]} fill={GREEN} s={24} />
      <T x={165} y={378} s={24}>잠깐 안심, 같은 이별</T>
      <T x={475} y={378} s={24}>다시 시작</T>
    </Doodle>
  );
}

/** 설렘이 줄어든 뒤: 설렘은 내려오고 깊은 사랑이 올라오는 그래프 */
export function ButterfliesDoodle() {
  return (
    <Doodle label="시간이 지나며 설렘은 내려오고 편안함과 깊은 친밀감은 올라가는 두 선" caption="설렘(열정적 사랑)과 깊은 친밀감(동반자적 사랑)의 흐름을 보여 주는 개념도예요 (Hatfield & Walster, 1978). 실제 모양은 커플마다 달라요." h={380}>
      <path d="M70 40 L70 320 L610 320" />
      <T x={340} y={362} s={24}>함께한 시간</T>
      <path d="M80 70 C200 80 260 220 600 250" stroke="oklch(0.52 0.12 18)" strokeWidth={4} />
      <path d="M80 290 C220 270 300 160 600 120" stroke="oklch(0.45 0.08 155)" strokeWidth={4} />
      <T x={150} y={60} s={26} a="start" c="oklch(0.52 0.12 18)">설렘</T>
      <T x={600} y={104} s={26} a="end" c="oklch(0.45 0.08 155)">깊은 친밀감</T>
      <path d="M560 40 q10 -14 20 0 q10 -14 20 0 q-10 16 -20 22 q-10 -6 -20 -22" fill={RED} />
    </Doodle>
  );
}

/** 헤어지고 보이는 것: '그땐' 을 '다음엔' 으로 */
export function MyMistakesDoodle() {
  return (
    <Doodle label="노트 왼쪽에는 '그땐', 오른쪽에는 '다음엔'이 적힌 돌아보기 노트" caption="자책 대신 '다음엔'으로 옮겨 적으면 돌아보기가 성장이 돼요. 예시 그림이에요." h={400}>
      <rect x={60} y={30} width={520} height={340} rx={12} fill={PAPER} />
      <rect x={60} y={30} width={520} height={340} rx={12} />
      <path d="M320 30 L320 370" />
      <T x={190} y={84} s={30}>그땐</T>
      <T x={450} y={84} s={30} c="oklch(0.45 0.08 155)">다음엔</T>
      <T x={190} y={150} s={23}>사랑은 운명이라</T>
      <T x={190} y={180} s={23}>생각했어요</T>
      <T x={450} y={150} s={23}>사랑은 배우는 거라</T>
      <T x={450} y={180} s={23}>여길래요</T>
      <T x={190} y={250} s={23}>내 방식이</T>
      <T x={190} y={280} s={23}>정답인 줄 알았어요</T>
      <T x={450} y={250} s={23}>상대에게 닿는</T>
      <T x={450} y={280} s={23}>방식을 물어볼래요</T>
      <Arrow x1={290} y1={168} cx={320} cy={150} x2={350} y2={168} />
      <Arrow x1={290} y1={268} cx={320} cy={250} x2={350} y2={268} />
    </Doodle>
  );
}

/** 환승이별: 빨리 새 사람을 만나는 네 가지 이유 */
export function ReboundReasonsDoodle() {
  return (
    <Doodle label="가운데 '빨리 새 사람'을 두고 자존감 확인, 아픔 덮기, 애착 성향, 이미 끝난 마음의 네 가지 이유가 둘러싼 그림" caption="빨리 새 사람을 만나는 이유는 하나가 아니에요. 연구를 바탕으로 정리한 개념도예요." h={420}>
      <Box x={230} y={170} w={180} h={80} lines={["빨리", "새 사람"]} fill={RED} s={28} />
      <Box x={20} y={30} w={220} h={86} lines={["\"나 아직", "괜찮은 사람이지?\""]} fill={YELLOW} s={24} />
      <Box x={400} y={30} w={220} h={86} lines={["아픔을", "덮고 싶어서"]} fill={BLUE} s={24} />
      <Box x={20} y={304} w={220} h={86} lines={["애착 성향:", "끄거나, 채우거나"]} fill={GREEN} s={24} />
      <Box x={400} y={304} w={220} h={86} lines={["마음은 이미", "먼저 떠나 있었어요"]} fill={PAPER} s={24} />
      <Arrow x1={180} y1={120} cx={210} cy={150} x2={240} y2={172} />
      <Arrow x1={460} y1={120} cx={430} cy={150} x2={400} y2={172} />
      <Arrow x1={180} y1={300} cx={210} cy={270} x2={240} y2={250} />
      <Arrow x1={460} y1={300} cx={430} cy={270} x2={400} y2={250} />
    </Doodle>
  );
}

/** 이별 후 아픈 기간: 날마다 오르내리며 조금씩 내려오는 선, 다시 확인한 날의 솟음 */
export function HealingCurveDoodle() {
  return (
    <Doodle label="이별 직후 가장 높았던 아픔이 날마다 오르내리면서 조금씩 내려오고, 그 사람을 다시 확인한 날에는 잠깐 솟는 선" caption="이별 직후 감정은 크게 출렁이다가 조금씩 내려와요 (Sbarra & Emery, 2005). 연구를 바탕으로 그린 개념도이고, 실제 기간과 모양은 사람마다 달라요." h={380}>
      <path d="M70 30 L70 310 L610 310" />
      <T x={340} y={354} s={24}>이별 뒤 지난 시간</T>
      <T x={56} y={60} s={22} a="end">아픔</T>
      <path d="M84 56 L104 92 L118 60 L136 118 L152 96 L172 150 L188 128 L210 176 L226 160 L246 196 L262 182 L282 214 L300 120 L318 210 L340 232 L360 222 L384 248 L404 240 L430 260 L456 254 L486 272 L516 266 L548 280 L590 284" stroke="oklch(0.52 0.12 18)" strokeWidth={4} />
      <circle cx={300} cy={120} r={9} fill={YELLOW} />
      <path d="M300 106 Q330 70 380 66" strokeWidth={2.4} />
      <T x={388} y={60} s={22} a="start">다시 확인한 날</T>
      <T x={150} y={40} s={22} a="start">처음이 가장 출렁여요</T>
      <T x={590} y={258} s={22} a="end" c="oklch(0.45 0.08 155)">조금씩 잔잔해져요</T>
    </Doodle>
  );
}

/** 싸우면 잠수: 겉은 조용하지만 속은 요동치는 사람, 다가가는 사람 */
export function SilentWallDoodle() {
  return (
    <Doodle label="한 사람은 '왜 대답 안 해?'라며 다가가고, 다른 사람은 벽 뒤에서 조용하지만 속의 심장 선은 크게 요동치는 그림" caption="겉으로는 조용해도 몸은 크게 반응하고 있을 수 있어요 (Dozier & Kobak, 1992). 연구를 바탕으로 그린 개념도예요." h={400}>
      <Person x={130} y={150} mood="anxious" />
      <Bubble x={20} y={30} w={230} h={58} tail="right" fill={YELLOW} />
      <T x={135} y={68} s={26}>왜 대답 안 해?</T>
      <path d="M300 120 L300 330 M300 120 L360 120 L360 330 M300 155 L360 155 M300 190 L360 190 M300 225 L360 225 M300 260 L360 260 M300 295 L360 295 M330 120 L330 155 M330 190 L330 225 M330 260 L330 295" strokeWidth={2.6} />
      <Person x={490} y={150} mood="flat" />
      <T x={490} y={100} s={26}>…</T>
      <rect x={410} y={40} width={160} height={46} rx={10} fill={RED} />
      <path d="M422 64 L452 64 L462 46 L474 82 L486 50 L498 76 L510 58 L520 64 L558 64" strokeWidth={2.8} />
      <T x={490} y={300} s={22}>겉은 조용</T>
      <T x={490} y={328} s={22} c="oklch(0.52 0.12 18)">속은 요동</T>
      <T x={330} y={372} s={22}>다가갈수록 높아지는 벽</T>
    </Doodle>
  );
}

/** 불안 × 회피: 다가갈수록 물러나는 고리 */
export function ChaseLoopDoodle() {
  return (
    <Doodle label="한쪽이 다가가면 다른 쪽이 물러나고, 그러면 더 다가가고, 더 물러나는 고리" caption="친밀함을 원하는 정도가 크게 다른 커플에서 요구–철회가 잦았어요 (Millwood & Waltz, 2008). 고리 자체는 연구를 바탕으로 그린 개념도예요." h={430}>
      <Cycle cx={320} cy={225} r={150} steps={[["더 가까이", "다가가요"], ["숨이 막혀", "물러나요"], ["버려질까", "더 매달려요"], ["더 멀리", "닫아요"]]} fills={[YELLOW, BLUE, RED, BLUE]} />
      <path d="M300 222 q20 -26 40 0 q-20 26 -40 0" fill={RED} />
    </Doodle>
  );
}
