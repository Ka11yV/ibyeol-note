import { AppShell } from "@/components/app/app-shell";

/** 흐름 화면(분석·결과·결제) 공통 틀. 사이트 전체가 한 열이라 wide는 더 이상 폭을 바꾸지 않는다 */
export function PageShell({ children, step }: { children: React.ReactNode; step?: string; wide?: boolean }) {
  return <AppShell aside={step}>{children}</AppShell>;
}
