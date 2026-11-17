import { AppShell } from "@/components/app/app-shell";

/** 흐름 화면(분석·결과·결제) 공통 틀. wide: 리포트처럼 컴퓨터에서 넓게 쓰는 화면 */
export function PageShell({ children, step, wide = false }: { children: React.ReactNode; step?: string; wide?: boolean }) {
  return <AppShell aside={step} wide={wide}>{children}</AppShell>;
}
