// 로그인 시안 A — 가운데 카드
// 화면 가운데에 서비스 소개 한 줄과 카드 하나. 카드 안에 이메일 칸과 핵심 버튼.
// 메일을 보내면 카드 자리가 결과 화면(✓)으로 바뀐다.
import { Suspense } from "react";
import { Field, Notice, PrimaryButton, ResultScreen, StateNav, TextButton, pickState } from "../../_shared/ui";
import { LOGIN_STATES, SAMPLE_LOGIN_EMAIL, type LoginDraftState } from "../states";

const BASE = "/drafts/login/a";

export default function LoginDraftA({ searchParams }: PageProps<"/drafts/login/a">) {
  return (
    <main className="mx-auto flex w-full max-w-member flex-1 flex-col px-4 pt-12 pb-8">
      <Suspense fallback={<p className="text-small text-text-muted">불러오는 중…</p>}>
        {searchParams.then((sp) => (
          <Content state={pickState(sp.state, LOGIN_STATES)} />
        ))}
      </Suspense>
    </main>
  );
}

function Content({ state }: { state: LoginDraftState }) {
  return (
    <>
      <div className="flex flex-1 flex-col justify-center gap-6">
        <header className="flex flex-col gap-1 text-center">
          <h1 className="text-title font-bold">운영자 로그인</h1>
          <p className="text-small text-text-muted">비밀번호 없이, 메일로 온 링크를 누르면 로그인돼요</p>
        </header>

        <section className="flex flex-col gap-5 rounded-lg border border-line bg-card p-5">
          {state === "sent" ? (
            <>
              <ResultScreen title="메일을 보냈어요" desc={`${SAMPLE_LOGIN_EMAIL} 메일함을 확인해 주세요`} />
              <TextButton href={BASE}>다른 이메일로 받기</TextButton>
            </>
          ) : (
            <>
              {state === "expired" && (
                <Notice kind="error">링크가 만료됐어요. 이메일을 다시 넣어 주세요</Notice>
              )}
              <Field
                id="email"
                label="이메일"
                type="email"
                placeholder="you@example.com"
                defaultValue={state === "invalid" ? "organizer@" : undefined}
                error={state === "invalid" ? "이메일 형식이 맞지 않아요" : undefined}
              />
              <PrimaryButton full>로그인 링크 받기</PrimaryButton>
            </>
          )}
        </section>
      </div>

      <StateNav basePath={BASE} states={LOGIN_STATES} current={state} />
    </>
  );
}
