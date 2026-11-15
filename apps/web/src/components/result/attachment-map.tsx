/**
 * 애착 2차원 지도 (Brennan, Clark & Shaver 1998 ECR): 가로 = 회피, 세로 = 불안.
 * 리포트에서 가장 공들인 요소. 색은 이 지도와 근거 말풍선에서만 쓴다 (나 = 파랑, 상대 = 주황, dataviz 검증 팔레트).
 * 점마다 이름을 직접 달고, 축까지 옅은 안내선을 그어 수치를 읽을 수 있게 한다 (색에만 의존하지 않음).
 */
type Dim = { anxiety: number; avoidance: number };

const W = 300, PAD_L = 16, PAD_T = 24, PAD_R = 16, PAD_B = 40;
const INNER = W - PAD_L - PAD_R;
const H = PAD_T + INNER + PAD_B;
const x = (v: number) => PAD_L + v * INNER;
const y = (v: number) => PAD_T + (1 - v) * INNER;

/** compact: 랜딩 미리보기용 — 바깥 카드와 설명 문단을 뺀다 */
export function AttachmentMap({ me, partner, compact = false }: { me: Dim; partner: Dim; compact?: boolean }) {
  const points = [
    { who: "나", d: me, color: "var(--series-me)" },
    { who: "상대", d: partner, color: "var(--series-partner)" },
  ];
  // 사분면 이름은 칸 모서리에 둔다 (점은 가운데 근처에 몰리기 쉽다)
  const E = 10;
  const quad = [
    { label: "불안형", tx: PAD_L + E, ty: PAD_T + 20, anchor: "start" },
    { label: "혼란형", tx: PAD_L + INNER - E, ty: PAD_T + 20, anchor: "end" },
    { label: "안정형", tx: PAD_L + E, ty: PAD_T + INNER - E, anchor: "start" },
    { label: "회피형", tx: PAD_L + INNER - E, ty: PAD_T + INNER - E, anchor: "end" },
  ] as const;
  const ink = "var(--muted-foreground)";

  return (
    <figure className={compact ? "flex flex-col gap-3" : "flex flex-col gap-3 rounded-xl bg-card p-5 ring-1 ring-border"}>
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto w-full max-w-[340px]" role="img"
        aria-label={`애착 2차원 지도. 나: 불안 ${Math.round(me.anxiety * 100)}, 회피 ${Math.round(me.avoidance * 100)}. 상대: 불안 ${Math.round(partner.anxiety * 100)}, 회피 ${Math.round(partner.avoidance * 100)}.`}>
        <rect x={PAD_L} y={PAD_T} width={INNER} height={INNER} rx={10} fill="var(--muted)" />
        {/* 기준선 (50%) */}
        <line x1={x(0.5)} y1={PAD_T} x2={x(0.5)} y2={PAD_T + INNER} stroke="var(--foreground)" strokeOpacity={0.14} strokeWidth={1} />
        <line x1={PAD_L} y1={y(0.5)} x2={PAD_L + INNER} y2={y(0.5)} stroke="var(--foreground)" strokeOpacity={0.14} strokeWidth={1} />
        {quad.map((q) => (
          <text key={q.label} x={q.tx} y={q.ty} textAnchor={q.anchor} fontSize={12} fill={ink}>{q.label}</text>
        ))}
        {/* 축 이름: 한글은 회전하면 작은 크기에서 깨져 보여 회전하지 않는다 */}
        <text x={PAD_L} y={PAD_T - 8} fontSize={12} fill={ink}>↑ 불안 높음</text>
        <text x={PAD_L + INNER} y={PAD_T + INNER + 20} textAnchor="end" fontSize={12} fill={ink}>회피 높음 →</text>
        <text x={PAD_L} y={PAD_T + INNER + 20} fontSize={12} fill={ink}>낮음</text>

        {points.map((p) => {
          const cx = x(p.d.avoidance), cy = y(p.d.anxiety);
          const left = p.d.avoidance > 0.78;
          return (
            <g key={p.who}>
              {/* 축까지 안내선 */}
              <line x1={cx} y1={cy} x2={cx} y2={PAD_T + INNER} stroke={p.color} strokeOpacity={0.35} strokeWidth={1} strokeDasharray="2 3" />
              <line x1={PAD_L} y1={cy} x2={cx} y2={cy} stroke={p.color} strokeOpacity={0.35} strokeWidth={1} strokeDasharray="2 3" />
              <circle cx={cx} cy={cy} r={9} fill={p.color} stroke="var(--card)" strokeWidth={3} />
              <text x={cx + (left ? -14 : 14)} y={cy + 4.5} textAnchor={left ? "end" : "start"} fontSize={13} fontWeight={500} fill="var(--foreground)">
                {p.who}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="flex flex-col gap-2">
        <div className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm tabular-nums">
          {points.map((p) => (
            <span key={p.who} className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="size-2 rounded-full" style={{ background: p.color }} aria-hidden />
              {p.who} <span className="text-muted-foreground">불안 {Math.round(p.d.anxiety * 100)} · 회피 {Math.round(p.d.avoidance * 100)}</span>
            </span>
          ))}
        </div>
        {!compact && (
          <p className="text-center text-xs leading-5 text-muted-foreground">
            애착 불안(버림받을까 걱정)과 애착 회피(가까워지는 게 불편)의 두 축으로 본 위치예요. 가운데 선이 기준이에요.
          </p>
        )}
      </figcaption>
    </figure>
  );
}
