// 시안 B — 멤버 카드 목록 (완주한 사람 / 아직인 사람으로 나눠 보기)
// 순서: 뒤로 가기 → 제목 → 기수 선택 → 숫자 요약(한 카드에 3칸) → 기록(멤버마다 카드 한 장)
// 표를 가로로 밀지 않아도 휴대폰 한 화면에 한 사람의 기록이 다 보이게 했다.
import { Suspense } from "react";
import type { MemberRow } from "@/lib/attendance-summary";
import { BackLink, CohortPills, DoneBadge, EmptyNotice, Loading, Title } from "../_shared/parts";
import { SAMPLE_GROUP, SESSION_NUMBERS, parseCohort, sampleSummary } from "../_shared/sample";

const BASE = "/drafts/b";

export default function DraftB({ searchParams }: PageProps<"/drafts/b">) {
  return (
    <main className="mx-auto flex w-full max-w-member flex-col gap-6 px-4 pt-4 pb-8">
      <Suspense fallback={<Loading />}>
        {searchParams.then((sp) => (
          <Content cohort={parseCohort(sp.cohort)} />
        ))}
      </Suspense>
    </main>
  );
}

function Content({ cohort }: { cohort: number | null }) {
  const summary = sampleSummary(cohort);
  const hasCompletion = SAMPLE_GROUP.completionMin !== null;
  const done = summary.rows.filter((r) => r.completed);
  const notYet = summary.rows.filter((r) => !r.completed);

  return (
    <>
      <div className="flex flex-col gap-2">
        <BackLink />
        <Title />
      </div>

      <CohortPills basePath={BASE} selected={cohort} />

      {summary.attendedMembers === 0 ? (
        <EmptyNotice cohort={cohort} basePath={BASE} />
      ) : (
        <>
          {/* 숫자 요약: 한 카드를 가는 선으로 3칸 나눔 (Vercel처럼) */}
          <dl className="grid grid-cols-3 divide-x divide-line rounded-lg border border-line bg-card">
            {hasCompletion && <Stat label="완주" value={summary.completedMembers ?? 0} unit="명" />}
            <Stat label="출석한 멤버" value={summary.attendedMembers} unit="명" />
            {hasCompletion && <Stat label="완주율" value={summary.completionRate ?? 0} unit="%" />}
          </dl>

          {hasCompletion ? (
            <>
              <Section title="완주" count={done.length} rows={done} />
              <Section title="아직 완주 전" count={notYet.length} rows={notYet} />
            </>
          ) : (
            <Section title="출석한 멤버" count={summary.rows.length} rows={summary.rows} />
          )}
        </>
      )}
    </>
  );
}

function Stat({ label, value, unit }: { label: string; value: number; unit: string }) {
  return (
    <div className="flex flex-col gap-1 px-4 py-4">
      <dt className="text-small text-text-muted">{label}</dt>
      <dd className="tabular-nums">
        <span className="text-number font-bold">{value}</span>
        <span className="ml-1 text-body text-text-muted">{unit}</span>
      </dd>
    </div>
  );
}

function Section({ title, count, rows }: { title: string; count: number; rows: MemberRow[] }) {
  if (rows.length === 0) return null;
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-small font-semibold text-text-muted">
        {title} <span className="tabular-nums">{count}명</span>
      </h2>
      <ul className="flex flex-col gap-3">
        {rows.map((row) => (
          <MemberCard key={row.memberId} row={row} />
        ))}
      </ul>
    </section>
  );
}

function MemberCard({ row }: { row: MemberRow }) {
  return (
    <li className="flex flex-col gap-3 rounded-lg border border-line bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <p>
          <span className="text-body font-semibold">{row.memberName}</span>{" "}
          <span className="text-small text-text-muted">
            {row.memberCohort ? `${row.memberCohort}기` : "기수 없음"}
          </span>
        </p>
        {row.completed && <DoneBadge />}
      </div>

      {/* 한 사람의 회차 기록: 있음 ○, 없음 빈칸, 칸에 색을 채우지 않음 */}
      <div className="flex items-end justify-between gap-3">
        <ol className="flex border-t border-line" aria-label={`${row.memberName} 회차별 출석`}>
          {row.attended.map((came, i) => (
            <li key={i} className="flex w-11 flex-col items-center pt-2">
              <span className="text-small text-text-muted tabular-nums">{SESSION_NUMBERS[i]}회</span>
              <span className="flex h-6 items-center text-body" aria-label={came ? "출석" : "결석"}>
                {came ? "○" : ""}
              </span>
            </li>
          ))}
        </ol>
        <p className="text-small text-text-muted tabular-nums">
          <span className="text-body font-semibold text-text">{row.count}</span>회 출석
        </p>
      </div>
    </li>
  );
}
