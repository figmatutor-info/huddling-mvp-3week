// 모임 화면 시안 A — 할 일 카드 쌓기
// 순서: 뒤로 가기 → 제목 → 출석 현황 보기 → [출석 링크 카드] → [회차 카드: 만들기 + 목록]
// 운영자가 이 화면에서 하는 일(링크 복사, 회차 만들기)을 카드 하나씩으로 나눴다.
import { Suspense } from "react";
import {
  Field,
  Notice,
  PrimaryButton,
  SecondaryButton,
  StateNav,
  TextButton,
  pickState,
} from "../../_shared/ui";
import { GROUP_STATES, SAMPLE_GROUP_DETAIL as G, SAMPLE_SESSIONS, type GroupDraftState } from "../sample";

const BASE = "/drafts/group/a";

export default function GroupDraftA({ searchParams }: PageProps<"/drafts/group/a">) {
  return (
    <main className="mx-auto flex w-full max-w-member flex-col gap-6 px-4 pt-4 pb-8">
      <Suspense fallback={<p className="text-small text-text-muted">불러오는 중…</p>}>
        {searchParams.then((sp) => (
          <Content state={pickState(sp.state, GROUP_STATES)} />
        ))}
      </Suspense>
    </main>
  );
}

function Content({ state }: { state: GroupDraftState }) {
  const back = <TextButton href="/drafts/groups/b">‹ 내 정기 모임</TextButton>;

  if (state === "not-allowed") {
    return (
      <>
        {back}
        <Notice kind="error">볼 수 없는 모임이에요</Notice>
        <StateNav basePath={BASE} states={GROUP_STATES} current={state} />
      </>
    );
  }

  const sessions = state === "no-sessions" ? [] : SAMPLE_SESSIONS;

  return (
    <>
      <div className="flex flex-col gap-2">
        {back}
        <div className="flex flex-col gap-1">
          <h1 className="text-title font-bold">{G.name}</h1>
          <p className="text-small text-text-muted">
            {G.completionMin ? `${G.completionMin}회 이상 출석하면 완주` : "완주 기준 없음"}
          </p>
        </div>
      </div>

      <SecondaryButton href="/drafts/a">출석 현황 보기</SecondaryButton>

      {/* 출석 링크 카드 */}
      <section className="flex flex-col gap-3 rounded-lg border border-line bg-card p-5">
        <h2 className="text-heading font-semibold">출석 링크</h2>
        <p className="text-small text-text-muted">
          공지할 때 이 링크를 함께 보내 주세요. 매주 같은 링크예요.
        </p>
        <p className="rounded-md border border-line bg-bg px-4 py-3 text-small break-all">{G.checkUrl}</p>
        <SecondaryButton>복사</SecondaryButton>
        {state === "copied" && <Notice kind="done">링크를 복사했어요</Notice>}
      </section>

      {/* 회차 카드: 만들기 + 목록 */}
      <section className="flex flex-col gap-5 rounded-lg border border-line bg-card p-5">
        <h2 className="text-heading font-semibold">회차</h2>

        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <Field
              id="date"
              label="날짜"
              type="date"
              error={state === "form-error" ? "날짜를 골라 주세요" : undefined}
            />
            <Field id="time" label="시작 시각" type="time" defaultValue="20:30" />
          </div>
          <p className="text-small text-text-muted">
            한국 시간이에요. 시작 30분 전부터 3시간 뒤까지 체크할 수 있어요.
          </p>
          <PrimaryButton full>회차 만들기</PrimaryButton>
        </div>

        {sessions.length === 0 ? (
          <div className="flex flex-col items-center rounded-lg border border-line bg-bg px-6 py-8 text-center">
            <p className="text-body font-semibold">아직 회차가 없어요</p>
            <p className="mt-1 text-small text-text-muted">첫 회차의 날짜와 시작 시각을 넣어 주세요</p>
          </div>
        ) : (
          <ul className="flex flex-col divide-y divide-line border-t border-line">
            {sessions.map((s) => (
              <li key={s.number} className="flex flex-col gap-1 py-3">
                <p className="text-body">
                  <span className="font-semibold">{s.number}회차</span>{" "}
                  <span className="tabular-nums">
                    {s.date} {s.time}
                  </span>
                </p>
                <p className="text-small text-text-muted tabular-nums">체크 시간 {s.window}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <StateNav basePath={BASE} states={GROUP_STATES} current={state} />
    </>
  );
}
