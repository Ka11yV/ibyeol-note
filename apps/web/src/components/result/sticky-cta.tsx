"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * 휴대폰에서 결제 안내를 지나 스크롤했을 때 화면 아래에 남는 버튼.
 * 결제 안내가 보이는 동안이나 아직 그 위에 있을 때는 숨긴다 (같은 버튼이 두 개 보이지 않게).
 */
export function StickyCta({ href, label }: { href: string; label: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const paywall = document.getElementById("paywall");
    if (!paywall) return;
    // IntersectionObserver는 '안 보임 → 안 보임'(아래에서 위로 한 번에 지나감)을 알려 주지 않아 스크롤 위치로 판단한다
    let frame = 0;
    const update = () => {
      frame = 0;
      setShow(paywall.getBoundingClientRect().bottom < 0);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, []);

  return (
    <div
      aria-hidden={!show}
      className={cn(
        "fixed inset-x-0 bottom-0 z-30 mx-auto max-w-[448px] border-t border-border bg-background/95 px-5 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur transition-transform duration-300 md:hidden",
        show ? "translate-y-0" : "pointer-events-none translate-y-full",
      )}
    >
      <Link href={href} tabIndex={show ? 0 : -1} className={buttonVariants({ size: "lg", className: "h-12 w-full rounded-full text-base" })}>
        {label}
      </Link>
    </div>
  );
}
