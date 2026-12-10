// 시안 A — 한 장짜리 표 (HabitKit처럼 한 줄 = 한 사람, 칸 = 회차)
// 순서: 뒤로 가기 → 제목 → 기수 선택 → 숫자 요약(카드 3개) → 기록 표
import { Suspense } from "react";
import { BackLink, CohortPills, DoneBadge, EmptyNotice, Loading, Title } from "../_shared/parts";
import { SAMPLE_GROUP, SESSION_NUMBERS, parseCohort, sampleSummary } from "../_shared/sample";

const BASE = "/drafts/a";

export default function DraftA({ searchParams }: PageProps<"/drafts/a">) {
  return (
    <main className="mx-auto flex w-full max-w-operator flex-col gap-6 px-4 pt-4 pb-8 md:px-6">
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
          {/* 숫자 요약: 작은 이름이 위, 큰 숫자가 아래, 숫자에 주색 없음 */}
          <dl className="grid grid-cols-3 gap-3">
            {hasCompletion && <Stat label="완주" value={summary.completedMembers ?? 0} unit="명" />}
            <Stat label="출석한 멤버" value={summary.attendedMembers} unit="명" />
            {hasCompletion && <Stat label="완주율" value={summary.completionRate ?? 0} unit="%" />}
          </dl>

          {/* 기록 표: 있음 ○, 없음 빈칸, 칸을 색으로 채우지 않음. 표만 가로로 밀린다 */}
          <div className="overflow-x-auto rounded-lg border border-line">
            <table className="w-full border-collapse text-small tabular-nums">
              <thead className="bg-card">
                <tr className="h-12 border-b border-line text-text-muted">
                  <th scope="col" className="sticky left-0 bg-card px-4 text-left font-normal">
                    멤버
                  </th>
                  {SESSION_NUMBERS.map((n) => (
                    <th key={n} scope="col" className="w-11 min-w-11 font-normal">
                      {n}회
                    </th>
                  ))}
                  <th scope="col" className="px-3 font-normal whitespace-nowrap">출석</th>
                  {hasCompletion && (
                    <th scope="col" className="px-4 text-left font-normal whitespace-nowrap">완주</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {summary.rows.map((row) => (
                  <tr key={row.memberId} className="h-12 border-b border-line last:border-b-0">
                    <th scope="row" className="sticky left-0 bg-bg px-4 text-left whitespace-nowrap">
                      <span className="font-semibold">{row.memberName}</span>{" "}
                      <span className="font-normal text-text-muted">
                        {row.memberCohort ? `${row.memberCohort}기` : "기수 없음"}
                      </span>
                    </th>
                    {row.attended.map((came, i) => (
                      <td
                        key={i}
                        className="text-center text-body"
                        aria-label={`${SESSION_NUMBERS[i]}회 ${came ? "출석" : "결석"}`}
                      >
                        {came ? "○" : ""}
                      </td>
                    ))}
                    <td className="px-3 text-center font-semibold">{row.count}</td>
                    {hasCompletion && (
                      <td className="px-4">{row.completed && <DoneBadge />}</td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}

function Stat({ label, value, unit }: { label: string; value: number; unit: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-line bg-card p-4">
      <dt className="text-small text-text-muted">{label}</dt>
      <dd className="tabular-nums">
        <span className="text-number font-bold">{value}</span>
        <span className="ml-1 text-body text-text-muted">{unit}</span>
      </dd>
    </div>
  );
}
