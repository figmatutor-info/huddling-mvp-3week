// 멤버 출석 체크 시안 A — 가운데 카드 하나
// 위에 모임 이름과 회차, 아래 카드 한 장에 할 일(이름·기수·체크)이 모두 들어 있다.
// 결과(체크됨, 이미 체크함)도 같은 카드 자리에서 ✓ 결과 화면으로 바뀐다.
import { Suspense } from "react";
import {
  CohortChips,
  Field,
  Notice,
  PrimaryButton,
  ResultScreen,
  StateNav,
  TextButton,
  pickState,
} from "../../_shared/ui";
import { CHECK_STATES, DUPLICATE_MESSAGE, SAMPLE_CHECK as C, type CheckDraftState } from "../sample";

const BASE = "/drafts/check/a";

export default function CheckDraftA({ searchParams }: PageProps<"/drafts/check/a">) {
  return (
    <main className="mx-auto flex w-full max-w-member flex-1 flex-col px-4 pt-8 pb-8">
      <Suspense fallback={<p className="text-small text-text-muted">불러오는 중…</p>}>
        {searchParams.then((sp) => (
          <Content state={pickState(sp.state, CHECK_STATES)} />
        ))}
      </Suspense>
    </main>
  );
}

function Content({ state }: { state: CheckDraftState }) {
  return (
    <>
      <div className="flex flex-col gap-6">
        {state !== "invalid" && (
          <header className="flex flex-col gap-1 text-center">
            <p className="text-small text-text-muted">{C.groupName}</p>
            <h1 className="text-title font-bold">{C.sessionLabel} 출석 체크</h1>
          </header>
        )}

        <section className="flex flex-col gap-5 rounded-lg border border-line bg-card p-5">
          <Body state={state} />
        </section>
      </div>

      <StateNav basePath={BASE} states={CHECK_STATES} current={state} />
    </>
  );
}

function Body({ state }: { state: CheckDraftState }) {
  const notMe = <TextButton>제가 아니에요</TextButton>;

  switch (state) {
    case "done":
      return <ResultScreen title="출석 체크됐어요" desc={`${C.groupName} · ${C.sessionLabel}`} />;
    case "already":
      return (
        <>
          <ResultScreen title="이미 출석 체크했어요" desc={`${C.groupName} · ${C.sessionLabel}`} />
          {notMe}
        </>
      );
    case "returning":
      return (
        <>
          <div className="flex flex-col gap-1 text-center">
            <p className="text-heading font-semibold">{C.memberName} 님</p>
            <p className="text-small text-text-muted">{C.memberCohort}기 · 지난번 이름으로 체크해요</p>
          </div>
          <PrimaryButton full>출석 체크</PrimaryButton>
          {notMe}
        </>
      );
    case "closed":
      return (
        <div className="flex flex-col gap-2 py-4 text-center">
          <p className="text-heading font-semibold">지금은 체크 시간이 아니에요</p>
          <p className="text-small text-text-muted">다음 체크는 {C.nextOpens}부터예요</p>
        </div>
      );
    case "invalid":
      return (
        <>
          <Notice kind="error">없는 출석 링크예요</Notice>
          <p className="text-small text-text-muted">운영자에게 받은 링크가 맞는지 다시 확인해 주세요.</p>
        </>
      );
    default:
      // new · no-cohort · duplicate: 이름과 기수를 처음 한 번 남긴다
      return (
        <>
          <Field
            id="name"
            label="이름"
            placeholder="예: 김민수"
            defaultValue={state === "duplicate" ? C.memberName : undefined}
            error={state === "duplicate" ? DUPLICATE_MESSAGE : undefined}
            help="처음 한 번만 넣어요. 다음부터는 버튼만 누르면 돼요."
          />
          <CohortChips
            selected={state === "duplicate" ? C.memberCohort : null}
            error={state === "no-cohort" ? "기수를 골라 주세요" : undefined}
          />
          <PrimaryButton full>출석 체크</PrimaryButton>
        </>
      );
  }
}
