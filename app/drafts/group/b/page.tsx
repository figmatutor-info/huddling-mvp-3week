// 모임 화면 시안 B — 현황 먼저 (요약 → 링크 한 줄 → 회차 표 → 맨 아래 만들기)
// design.md 화면 순서(뒤로 가기 → 제목 → 요약 → 표)를 그대로 따른다.
// 들어오자마자 "몇 회차까지 했고 몇 명이 왔는지"가 보이고, 만들기는 표 아래에 한 줄로.
import { Suspense } from "react";
import Link from "next/link";
import {
  Field,
  Notice,
  PrimaryButton,
  SecondaryButton,
  StateNav,
  TextButton,
  focusRing,
  pickState,
} from "../../_shared/ui";
import { GROUP_STATES, SAMPLE_GROUP_DETAIL as G, SAMPLE_SESSIONS, type GroupDraftState } from "../sample";

const BASE = "/drafts/group/b";

export default function GroupDraftB({ searchParams }: PageProps<"/drafts/group/b">) {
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

      {/* 숫자 요약 + 출석 현황으로 가는 줄 */}
      <div className="flex flex-col overflow-hidden rounded-lg border border-line bg-card">
        <dl className="grid grid-cols-2 divide-x divide-line">
          <Stat label="회차" value={sessions.length} unit="개" />
          <Stat label="출석한 멤버" value={sessions.length === 0 ? 0 : G.memberCount} unit="명" />
        </dl>
        <Link
          href="/drafts/a"
          className={`flex h-control items-center justify-between border-t border-line px-4 text-body font-semibold active:bg-card-pressed ${focusRing}`}
        >
          출석 현황 보기
          <span aria-hidden className="text-text-muted">
            ›
          </span>
        </Link>
      </div>

      {/* 출석 링크: 한 줄 + 복사 */}
      <section className="flex flex-col gap-2">
        <h2 className="text-small font-semibold text-text-muted">출석 링크 · 매주 같은 링크예요</h2>
        <div className="flex items-center gap-2">
          <p className="flex h-control min-w-0 flex-1 items-center rounded-control border border-line bg-card px-4 text-small">
            <span className="truncate">{G.checkUrl}</span>
          </p>
          <SecondaryButton>복사</SecondaryButton>
        </div>
        {state === "copied" && <Notice kind="done">링크를 복사했어요</Notice>}
      </section>

      {/* 회차 표 */}
      <section className="flex flex-col gap-2">
        <h2 className="text-small font-semibold text-text-muted">회차</h2>
        {sessions.length === 0 ? (
          <div className="flex flex-col items-center rounded-lg border border-line bg-card px-6 py-8 text-center">
            <p className="text-body font-semibold">아직 회차가 없어요</p>
            <p className="mt-1 text-small text-text-muted">아래에서 첫 회차를 만들어 주세요</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-line">
            <table className="w-full border-collapse text-small tabular-nums">
              <thead className="bg-card text-text-muted">
                <tr className="h-12 border-b border-line">
                  <th scope="col" className="px-4 text-left font-normal whitespace-nowrap">회차</th>
                  <th scope="col" className="px-2 text-left font-normal whitespace-nowrap">날짜</th>
                  <th scope="col" className="px-2 text-left font-normal whitespace-nowrap">시작</th>
                  <th scope="col" className="px-4 text-left font-normal whitespace-nowrap">체크 시간</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((s) => (
                  <tr key={s.number} className="h-12 border-b border-line last:border-b-0">
                    <th scope="row" className="px-4 text-left font-semibold whitespace-nowrap">
                      {s.number}회
                    </th>
                    <td className="px-2 whitespace-nowrap">{s.date}</td>
                    <td className="px-2">{s.time}</td>
                    <td className="px-4 whitespace-nowrap text-text-muted">{s.window}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 회차 만들기: 맨 아래 한 묶음 */}
      <section className="flex flex-col gap-3 border-t border-line pt-6">
        <h2 className="text-heading font-semibold">다음 회차 만들기</h2>
        <div className="grid grid-cols-2 gap-3">
          <Field
            id="date"
            label="날짜"
            type="date"
            error={state === "form-error" ? "날짜를 골라 주세요" : undefined}
          />
          <Field id="time" label="시작 시각 (한국 시간)" type="time" defaultValue="20:30" />
        </div>
        <PrimaryButton full>
          {sessions.length + 1}회차 만들기
        </PrimaryButton>
      </section>

      <StateNav basePath={BASE} states={GROUP_STATES} current={state} />
    </>
  );
}

function Stat({ label, value, unit }: { label: string; value: number; unit: string }) {
  return (
    <div className="flex flex-col gap-1 p-4">
      <dt className="text-small text-text-muted">{label}</dt>
      <dd className="tabular-nums">
        <span className="text-number font-bold">{value}</span>
        <span className="ml-1 text-body text-text-muted">{unit}</span>
      </dd>
    </div>
  );
}
