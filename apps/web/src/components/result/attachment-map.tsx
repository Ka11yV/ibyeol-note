/**
 * 애착 2차원 지도 (Brennan, Clark & Shaver 1998 ECR): 가로 = 회피, 세로 = 불안.
 * 두 점(나/상대)은 dataviz 검증 팔레트 슬롯 1·2, 라벨을 점 옆에 직접 달아 색에만 의존하지 않는다.
 */
type Dim = { anxiety: number; avoidance: number };

const SIZE = 280, PAD = 28, INNER = SIZE - PAD * 2;
const x = (v: number) => PAD + v * INNER;
const y = (v: number) => PAD + (1 - v) * INNER;

export function AttachmentMap({ me, partner }: { me: Dim; partner: Dim }) {
  const points = [
    { who: "나", d: me, color: "var(--series-me)" },
    { who: "상대", d: partner, color: "var(--series-partner)" },
  ];
  // 사분면 이름은 칸 모서리에 둔다 (점수는 칸 가운데 근처에 몰리기 쉬워 가운데에 두면 점과 겹친다)
  const E = 10;
  const quad = [
    { label: "불안형", tx: PAD + E, ty: PAD + 18, anchor: "start" },
    { label: "혼란형", tx: PAD + INNER - E, ty: PAD + 18, anchor: "end" },
    { label: "안정형", tx: PAD + E, ty: PAD + INNER - E, anchor: "start" },
    { label: "회피형", tx: PAD + INNER - E, ty: PAD + INNER - E, anchor: "end" },
  ] as const;
  return (
    <figure className="flex flex-col items-center gap-2">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-full max-w-[300px]" role="img"
        aria-label={`애착 2차원 지도. 나: 불안 ${Math.round(me.anxiety * 100)}, 회피 ${Math.round(me.avoidance * 100)}. 상대: 불안 ${Math.round(partner.anxiety * 100)}, 회피 ${Math.round(partner.avoidance * 100)}.`}>
        <rect x={PAD} y={PAD} width={INNER} height={INNER} rx={12} fill="var(--muted)" />
        <line x1={x(0.5)} y1={PAD} x2={x(0.5)} y2={PAD + INNER} stroke="var(--border)" strokeWidth={1.5} strokeDasharray="4 4" />
        <line x1={PAD} y1={y(0.5)} x2={PAD + INNER} y2={y(0.5)} stroke="var(--border)" strokeWidth={1.5} strokeDasharray="4 4" />
        {quad.map((q) => (
          <text key={q.label} x={q.tx} y={q.ty} textAnchor={q.anchor} fontSize={11} fill="var(--muted-foreground)">{q.label}</text>
        ))}
        {/* 축 이름: 한글을 회전하면 작은 크기에서 깨져 보여 회전하지 않는다 */}
        <text x={PAD} y={PAD - 8} fontSize={11} fill="var(--muted-foreground)">↑ 불안 높음</text>
        <text x={PAD + INNER} y={PAD + INNER + 18} textAnchor="end" fontSize={11} fill="var(--muted-foreground)">회피 높음 →</text>
        {points.map((p) => (
          <g key={p.who}>
            <circle cx={x(p.d.avoidance)} cy={y(p.d.anxiety)} r={8} fill={p.color} stroke="var(--card)" strokeWidth={2.5} />
            <text x={x(p.d.avoidance) + (p.d.avoidance > 0.8 ? -12 : 12)} y={y(p.d.anxiety) + 4}
              textAnchor={p.d.avoidance > 0.8 ? "end" : "start"} fontSize={12} fontWeight={600} fill="var(--foreground)">{p.who}</text>
          </g>
        ))}
      </svg>
      <figcaption className="text-center text-[11px] leading-relaxed text-muted-foreground">
        애착 불안(버림받을까 걱정)과 애착 회피(가까워지는 게 불편)의 두 축으로 본 위치예요. 가운데 선이 기준이에요.
      </figcaption>
    </figure>
  );
}
