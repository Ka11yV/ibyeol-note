"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy, Loader2, Mail } from "lucide-react";
import { PageShell } from "@/components/page-shell";
import { Button, buttonVariants } from "@/components/ui/button";
import { localAnalysis, useLocalAnalysis } from "@/lib/local-analysis";

/*
 * 메일로 대화 보내기 (명세 6·10).
 * 일회용 주소를 받아 카톡에서 '텍스트만' 메일로 보내면, 이메일 Worker가 암호화해 서버에 잠시(최대 10분) 두고,
 * 이 화면이 2초마다 확인하다가 도착하면 한 번 가져와(서버 사본은 즉시 삭제) 업로드 방식과 똑같이 이 기기에서 읽는다.
 * 실제 메뉴 이름은 최신 카톡 앱으로 확인 후 반영 (명세 6번).
 */
const IOS_STEPS = [
  "카톡 대화방 오른쪽 위 ☰ 메뉴 → 설정(톱니바퀴)",
  "대화 내용 내보내기 → 텍스트만 보내기",
  "메일 앱을 고르고, 받는 사람에 위 주소를 붙여 넣어 보내기",
];
const ANDROID_STEPS = [
  "카톡 대화방 오른쪽 위 ☰ 메뉴 → 설정(톱니바퀴)",
  "대화 내용 내보내기 → 텍스트만 보내기",
  "Gmail 등 메일 앱을 고르고, 받는 사람에 위 주소를 붙여 넣어 보내기",
];

const KEY = "ibyeolnote:inbox";
interface Inbox { id: string; address: string; token: string; expiresAt: string }
type Phase = "creating" | "waiting" | "receiving" | "taking" | "failed" | "expired" | "unavailable" | "limited";

const loadInbox = (): Inbox | null => {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Inbox | null;
    return v && Date.parse(v.expiresAt) > Date.now() ? v : null;
  } catch { return null; }
};
const saveInbox = (v: Inbox | null) => {
  try { if (v) sessionStorage.setItem(KEY, JSON.stringify(v)); else sessionStorage.removeItem(KEY); } catch { /* 무시 */ }
};

const FAIL_MESSAGE: Record<string, string> = {
  no_attachment: "메일에 대화 파일이 붙어 있지 않았어요. 카톡에서 '텍스트만 보내기'로 다시 보내 주세요.",
  processing: "메일을 처리하지 못했어요. 새 주소로 다시 보내 주세요.",
};

export default function EmailPage() {
  const router = useRouter();
  const s = useLocalAnalysis();
  const [inbox, setInbox] = useState<Inbox | null>(null);
  const [phase, setPhase] = useState<Phase>("creating");
  const [failReason, setFailReason] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const started = useRef(false);

  useEffect(() => { if (!s.consented) router.replace("/analyze"); }, [s.consented, router]);
  // 받은 파일을 이 기기에서 다 읽으면 업로드 방식과 같은 '나 고르기' 화면으로
  useEffect(() => { if (s.status === "parsed" && s.id) router.push(`/analyze/${s.id}/select`); }, [s.status, s.id, router]);

  const create = useCallback(async () => {
    setPhase("creating");
    setFailReason(null);
    saveInbox(null);
    try {
      const res = await fetch("/api/inbox", { method: "POST" });
      if (res.status === 503) { setPhase("unavailable"); return; }
      if (res.status === 429) { setPhase("limited"); return; }
      if (!res.ok) throw new Error(String(res.status));
      const v = (await res.json()) as Inbox;
      saveInbox(v);
      setInbox(v);
      setPhase("waiting");
    } catch {
      setPhase("unavailable");
    }
  }, []);

  useEffect(() => {
    if (!s.consented || started.current) return;
    started.current = true;
    const saved = loadInbox();
    if (saved) { setInbox(saved); setPhase("waiting"); } else void create();
  }, [s.consented, create]);

  // 도착 확인 (2초마다)
  useEffect(() => {
    if (!inbox || (phase !== "waiting" && phase !== "receiving")) return;
    let stopped = false;
    const tick = async () => {
      try {
        const res = await fetch(`/api/inbox/${inbox.id}?t=${encodeURIComponent(inbox.token)}`, { cache: "no-store" });
        if (res.ok) {
          const st = (await res.json()) as { status: string; error: string | null };
          if (st.status === "receiving") setPhase("receiving");
          else if (st.status === "expired") { saveInbox(null); setPhase("expired"); return; }
          else if (st.status === "failed") { saveInbox(null); setFailReason(st.error); setPhase("failed"); return; }
          else if (st.status === "received") { await take(inbox); return; }
          else if (st.status === "consumed") { saveInbox(null); setPhase("expired"); return; }
        }
      } catch { /* 네트워크 일시 오류: 다음에 다시 */ }
      if (!stopped) timer = setTimeout(tick, 2000);
    };
    let timer = setTimeout(tick, 1000);
    return () => { stopped = true; clearTimeout(timer); };
  }, [inbox, phase]);   // eslint-disable-line react-hooks/exhaustive-deps

  async function take(v: Inbox) {
    setPhase("taking");
    try {
      const res = await fetch(`/api/inbox/${v.id}/take?t=${encodeURIComponent(v.token)}`, { method: "POST" });
      if (!res.ok) throw new Error(String(res.status));
      const name = decodeURIComponent(res.headers.get("X-File-Name") ?? "KakaoTalk_Chat.txt");
      const file = new File([await res.blob()], name);
      saveInbox(null);
      localAnalysis.parseFile(file);   // 이후는 업로드와 똑같이 이 기기 안에서 읽는다
    } catch {
      saveInbox(null);
      setFailReason("processing");
      setPhase("failed");
    }
  }

  useEffect(() => {
    if (phase !== "waiting") return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [phase]);

  useEffect(() => {
    if (inbox && phase === "waiting" && Date.parse(inbox.expiresAt) <= now) { saveInbox(null); setPhase("expired"); }
  }, [inbox, phase, now]);

  async function copy() {
    if (!inbox) return;
    try { await navigator.clipboard.writeText(inbox.address); } catch { /* 길게 눌러 복사 */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const left = inbox ? Math.max(0, Date.parse(inbox.expiresAt) - now) : 0;
  const mmss = `${Math.floor(left / 60000)}:${String(Math.floor((left % 60000) / 1000)).padStart(2, "0")}`;
  const parsing = s.status === "parsing";

  if (phase === "unavailable" || phase === "limited") {
    return (
      <PageShell step="2 / 3">
        <div className="flex flex-col items-center gap-4 pt-16 text-center">
          <h1 className="font-serif text-[28px] leading-snug">
            {phase === "limited" ? "주소를 너무 많이 받았어요" : "메일로 보내기를 지금 쓸 수 없어요"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {phase === "limited" ? "잠시 후 다시 시도하거나, 파일로 올려 주세요." : "파일로 올려 주시면 바로 분석할 수 있어요."}
          </p>
          <Link href="/analyze/upload" className={buttonVariants({ size: "lg", className: "h-11 rounded-full px-6 text-[15px]" })}>파일로 올리기</Link>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell step="2 / 3">
      <div className="flex flex-col gap-1 pt-2">
        <h1 className="font-serif text-[28px] leading-snug">이 주소로 대화를 보내 주세요</h1>
        <p className="text-sm text-muted-foreground">카톡에서 바로 메일로 보내면, 도착하는 대로 이 화면이 이어서 읽어요.</p>
      </div>

      {(phase === "creating") && (
        <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden />주소를 만들고 있어요
        </div>
      )}

      {inbox && (phase === "waiting" || phase === "receiving" || phase === "taking") && (
        <section className="flex flex-col gap-4 rounded-2xl bg-card p-5 ring-1 ring-border">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Mail className="size-4" strokeWidth={1.5} aria-hidden />
            일회용 주소 · {phase === "waiting" ? <span className="tabular-nums">{mmss} 남음</span> : "메일이 도착했어요"}
          </div>
          <p className="select-all break-all font-mono text-lg leading-7">{inbox.address}</p>
          <Button variant="outline" className="h-11 rounded-lg text-[15px]" onClick={copy}>
            {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
            {copied ? "복사했어요" : "주소 복사"}
          </Button>
          <p className="text-xs leading-5 text-muted-foreground">이 주소는 한 번만, 30분 동안 쓸 수 있어요.</p>
        </section>
      )}

      {(phase === "receiving" || phase === "taking" || parsing) && (
        <div className="flex items-center justify-center gap-2 py-4 text-sm text-muted-foreground" aria-live="polite">
          <Loader2 className="size-4 animate-spin" aria-hidden />
          {parsing ? "대화를 이 기기에서 읽고 있어요" : "받은 대화를 가져오고 있어요"}
        </div>
      )}

      {phase === "waiting" && (
        <section className="grid gap-5 sm:grid-cols-2">
          {[{ title: "아이폰", steps: IOS_STEPS }, { title: "안드로이드", steps: ANDROID_STEPS }].map((g) => (
            <div key={g.title} className="flex flex-col gap-3">
              <h2 className="text-[15px] font-medium">{g.title}</h2>
              <ol className="flex flex-col gap-2">
                {g.steps.map((t, i) => (
                  <li key={t} className="flex gap-3 text-sm leading-6 text-secondary-foreground">
                    <span className="w-4 shrink-0 font-serif tabular-nums text-muted-foreground">{i + 1}</span>{t}
                  </li>
                ))}
              </ol>
            </div>
          ))}
          <p className="text-xs leading-5 text-muted-foreground sm:col-span-2">
            메뉴 이름은 카톡 버전에 따라 조금 다를 수 있어요. 메일 원문과 보낸 사람 주소는 저장하지 않아요.
            대화 파일은 잠긴 상태(암호화)로만 최대 10분 머물고, 이 화면이 가져가는 순간 서버에서 지워져요.
          </p>
        </section>
      )}

      {(phase === "failed" || phase === "expired" || s.status === "error") && (
        <section className="flex flex-col gap-4 rounded-2xl bg-muted/70 p-5">
          <p className="text-[15px] leading-7">
            {s.status === "error" ? s.error
              : phase === "expired" ? "주소의 사용 시간이 지났거나 이미 사용됐어요."
              : FAIL_MESSAGE[failReason ?? "processing"] ?? FAIL_MESSAGE.processing}
          </p>
          <div className="flex flex-wrap gap-3">
            <Button size="lg" className="h-11 rounded-full px-6 text-[15px]" onClick={() => { localAnalysis.reset(); void create(); }}>새 주소 받기</Button>
            <Link href="/analyze/upload" className={buttonVariants({ size: "lg", variant: "outline", className: "h-11 rounded-full px-6 text-[15px]" })}>파일로 올리기</Link>
          </div>
        </section>
      )}
    </PageShell>
  );
}
