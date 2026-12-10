// 멤버 출석 체크 시안 B — 티켓 + 아래 고정 버튼 (Luma 티켓 화면처럼)
// 위에서 큰 제목으로 "무슨 모임, 몇 회차"를 먼저 보여 주고, 핵심 버튼은 화면 아래에 붙어 있다.
// 체크가 끝나면 티켓 카드(✓ + 모임·회차 두 줄)로 바뀐다. 다른 사람 정보는 보이지 않는다(D11).
import { Suspense } from "react";
import {
  CohortChips,
  Field,
  PrimaryButton,
  StateNav,
  TextButton,
  pickState,
} from "../../_shared/ui";
import { CHECK_STATES, DUPLICATE_MESSAGE, SAMPLE_CHECK as C, type CheckDraftState } from "../sample";

const BASE = "/drafts/check/b";

export default function CheckDraftB({ searchParams }: PageProps<"/drafts/check/b">) {
  return (
    <main className="mx-auto flex w-full max-w-member flex-1 flex-col px-4 pt-6">
      <Suspense fallback={<p className="text-small text-text-muted">불러오는 중…</p>}>
        {searchParams.then((sp) => (
          <Content state={pickState(sp.state, CHECK_STATES)} />
        ))}
      </Suspense>
    </main>
  );
}

function Content({ state }: { state: CheckDraftState }) {
  const form = state === "new" || state === "no-cohort" || state === "duplicate";
  const showButton = form || state === "returning";

  return (
    <>
      <div className="flex flex-1 flex-col gap-6 pt-4 pb-6">
        <Body state={state} />
      </div>

      {/* 핵심 버튼은 화면 아래에 붙는다 (누를 것이 있을 때만) */}
      {showButton && (
        <div className="sticky bottom-0 -mx-4 border-t border-line bg-bg px-4 pt-3 pb-4">
          <PrimaryButton full>
            {state === "returning" ? `${C.sessionLabel} 출석 체크` : "출석 체크"}
          </PrimaryButton>
        </div>
      )}

      <StateNav basePath={BASE} states={CHECK_STATES} current={state} />
    </>
  );
}

// 모임·회차 제목 (티켓 머리)
function TicketHead({ title }: { title: string }) {
  return (
    <header className="flex flex-col gap-2 border-b border-line pb-5">
      <p className="text-small text-text-muted">
        {C.groupName} · {C.sessionLabel}
      </p>
      <h1 className="text-title font-bold">{title}</h1>
    </header>
  );
}

// 체크가 끝난 뒤의 티켓 카드
function Ticket({ title }: { title: string }) {
  return (
    <div className="flex flex-col rounded-lg border border-line bg-card">
      <div className="flex flex-col items-center gap-4 px-5 py-8 text-center">
        <span
          aria-hidden
          className="flex size-16 items-center justify-center rounded-full bg-primary-soft text-[32px] text-primary"
        >
          ✓
        </span>
        <p className="text-heading font-semibold">{title}</p>
      </div>
      <dl className="flex flex-col divide-y divide-line border-t border-line px-5 text-small">
        <div className="flex justify-between py-3">
          <dt className="text-text-muted">모임</dt>
          <dd>{C.groupName}</dd>
        </div>
        <div className="flex justify-between py-3">
          <dt className="text-text-muted">회차</dt>
          <dd className="tabular-nums">
            {C.sessionLabel} · {C.sessionTime}
          </dd>
        </div>
      </dl>
    </div>
  );
}

function Body({ state }: { state: CheckDraftState }) {
  switch (state) {
    case "done":
      return <Ticket title="출석 체크됐어요" />;
    case "already":
      return (
        <>
          <Ticket title="이미 출석 체크했어요" />
          <TextButton>제가 아니에요</TextButton>
        </>
      );
    case "returning":
      return (
        <>
          <TicketHead title={`${C.memberName} 님, 반가워요`} />
          <p className="text-body text-text-muted">
            {C.memberCohort}기 {C.memberName} 님으로 체크해요. 이름은 다시 넣지 않아도 돼요.
          </p>
          <TextButton>제가 아니에요</TextButton>
        </>
      );
    case "closed":
      return (
        <>
          <TicketHead title="지금은 체크 시간이 아니에요" />
          <dl className="flex justify-between text-small">
            <dt className="text-text-muted">다음 체크</dt>
            <dd className="tabular-nums">{C.nextOpens}부터</dd>
          </dl>
        </>
      );
    case "invalid":
      return (
        <header className="flex flex-col gap-2">
          <h1 className="text-title font-bold">없는 출석 링크예요</h1>
          <p className="text-body text-text-muted">운영자에게 받은 링크가 맞는지 다시 확인해 주세요.</p>
        </header>
      );
    default:
      return (
        <>
          <TicketHead title="출석 체크" />
          <Field
            id="name"
            label="이름"
            placeholder="예: 김민수"
            defaultValue={state === "duplicate" ? C.memberName : undefined}
            error={state === "duplicate" ? DUPLICATE_MESSAGE : undefined}
            help="처음 한 번만 넣어요"
          />
          <CohortChips
            stretch
            selected={state === "duplicate" ? C.memberCohort : null}
            error={state === "no-cohort" ? "기수를 골라 주세요" : undefined}
          />
        </>
      );
  }
}
