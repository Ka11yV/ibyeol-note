import Link from "next/link";

export function PageShell({ children, step }: { children: React.ReactNode; step?: string }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pb-16">
      <header className="flex items-center justify-between py-4">
        <Link href="/" className="text-base font-semibold tracking-tight text-foreground">
          다시, 우리
        </Link>
        {step && <span className="text-xs text-muted-foreground">{step}</span>}
      </header>
      <main className="flex flex-1 flex-col gap-5">{children}</main>
    </div>
  );
}
