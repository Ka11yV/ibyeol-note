"use client";

import { useEffect, useState } from "react";
import { PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";

/** 운영자 예외 켜기·끄기 (검색에 노출하지 않음, 메뉴에 연결하지 않음) */
export default function OwnerPage() {
  const [owner, setOwner] = useState<boolean | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => { fetch("/api/owner", { cache: "no-store" }).then((r) => r.json()).then((v) => setOwner(!!v.owner)).catch(() => setOwner(false)); }, []);

  async function on() {
    setError(false);
    const r = await fetch("/api/owner", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
    if (r.ok) { setOwner(true); setCode(""); } else setError(true);
  }
  async function off() { await fetch("/api/owner", { method: "DELETE" }); setOwner(false); }

  return (
    <PageShell>
      <div className="flex flex-col gap-4 pt-10">
        <h1 className="font-serif text-[26px]">운영자 예외</h1>
        <p className="text-sm leading-6 text-muted-foreground">이 브라우저는 하루 분석·타로 횟수 제한을 받지 않아요. 테스트할 때만 쓰세요.</p>
        {owner === null ? null : owner ? (
          <>
            <p className="rounded-xl bg-muted/70 p-4 text-[15px]">이 브라우저는 운영자로 표시돼 있어요.</p>
            <a href="/owner/admin" className="flex h-12 items-center justify-center rounded-xl bg-primary text-[16px] font-semibold text-primary-foreground">어드민 열기</a>
            <Button variant="outline" className="w-fit rounded-full" onClick={off}>운영자 표시 지우기</Button>
          </>
        ) : (
          <>
            <input type="password" value={code} onChange={(e) => setCode(e.target.value)} placeholder="운영자 코드" autoComplete="off"
              className="h-11 rounded-xl bg-card px-4 ring-1 ring-border outline-none focus-visible:ring-2 focus-visible:ring-ring" />
            {error && <p className="text-sm text-destructive">코드가 맞지 않아요.</p>}
            <Button className="w-fit rounded-full" disabled={!code} onClick={on}>켜기</Button>
          </>
        )}
      </div>
    </PageShell>
  );
}
