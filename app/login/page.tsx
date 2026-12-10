// 운영자 로그인 (시안 A — 가운데 카드)
import { Suspense } from "react";
import { DarkScreen } from "../_ui/ui";
import { LoginCard } from "./login-form";

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <DarkScreen className="justify-center gap-6 pt-12 pb-8">
      <header className="flex flex-col gap-1 text-center">
        <h1 className="text-title font-bold">운영자 로그인</h1>
        <p className="text-small text-text-muted">
          비밀번호 없이, 메일로 온 링크를 누르면 로그인돼요
        </p>
      </header>
      <section className="flex flex-col gap-5 rounded-lg bg-card p-5">
        <Suspense fallback={<p className="text-small text-text-muted">불러오는 중…</p>}>
          {searchParams.then(({ error }) => (
            <LoginCard linkError={error === "link"} />
          ))}
        </Suspense>
      </section>
    </DarkScreen>
  );
}
