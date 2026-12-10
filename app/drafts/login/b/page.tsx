// 로그인 시안 B — 위에서부터 읽는 한 단계 화면 + 아래 고정 버튼 (Luma처럼)
// 카드 없이 큰 제목 → 이메일 칸. 핵심 버튼은 화면 아래에 붙어 있어 엄지로 바로 누른다.
// 메일을 보내면 같은 자리에 완료 안내와 다음 할 일 2단계를 보여 준다.
import { Suspense } from "react";
import { Field, Notice, PrimaryButton, StateNav, TextButton, pickState } from "../../_shared/ui";
import { LOGIN_STATES, SAMPLE_LOGIN_EMAIL, type LoginDraftState } from "../states";

const BASE = "/drafts/login/b";

export default function LoginDraftB({ searchParams }: PageProps<"/drafts/login/b">) {
  return (
    <main className="mx-auto flex w-full max-w-member flex-1 flex-col px-4 pt-6">
      <Suspense fallback={<p className="text-small text-text-muted">불러오는 중…</p>}>
        {searchParams.then((sp) => (
          <Content state={pickState(sp.state, LOGIN_STATES)} />
        ))}
      </Suspense>
    </main>
  );
}

function Content({ state }: { state: LoginDraftState }) {
  const sent = state === "sent";
  return (
    <>
      <div className="flex flex-1 flex-col gap-6 pt-6">
        <header className="flex flex-col gap-2">
          <p className="text-small text-text-muted">운영자 로그인</p>
          <h1 className="text-title font-bold">
            {sent ? "메일함을 열어 주세요" : "이메일로 로그인 링크를 보내 드려요"}
          </h1>
        </header>

        {sent ? (
          <>
            <Notice kind="done">{SAMPLE_LOGIN_EMAIL}로 메일을 보냈어요</Notice>
            <ol className="flex flex-col gap-3 text-body">
              <li className="flex gap-3">
                <span className="text-text-muted tabular-nums">1</span>
                <span>메일함에서 로그인 메일을 연다</span>
              </li>
              <li className="flex gap-3">
                <span className="text-text-muted tabular-nums">2</span>
                <span>메일 안의 링크를 누르면 내 모임 목록이 열린다</span>
              </li>
            </ol>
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
              help="비밀번호는 필요 없어요"
            />
          </>
        )}
      </div>

      {/* 아래 고정 버튼: 메일을 보낸 뒤에는 누를 것이 없으므로 숨긴다 */}
      {!sent && (
        <div className="sticky bottom-0 -mx-4 border-t border-line bg-bg px-4 pt-3 pb-4">
          <PrimaryButton full>로그인 링크 받기</PrimaryButton>
        </div>
      )}

      <StateNav basePath={BASE} states={LOGIN_STATES} current={state} />
    </>
  );
}
