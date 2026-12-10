import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { formatSeoulDateTime } from "@/lib/check-window";
import {
  summarizeAttendance,
  type AttendanceRecord,
} from "@/lib/attendance-summary";
import {
  BackLink,
  CohortPills,
  DoneBadge,
  EmptyNotice,
  ErrorNotice,
  Screen,
  Stat,
  parseCohort,
} from "./parts";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// 운영자 전용 출석 현황 (S8). 로그인 안 한 사람은 proxy.ts가 /login으로 보낸다.
// 모임에는 기수가 없다(D3). 표는 그 모임의 모든 회차, 멤버 옆에는 참가자의 기수(D12).
// 화면 모양은 /drafts/a 시안(한 장짜리 표)을 따른다 (docs/design.md 6장).
// 순서: 뒤로 가기 → 제목 → 기수 선택 → 숫자 요약 → 기록 표
export default function AttendancePage({
  params,
  searchParams,
}: PageProps<"/groups/[groupId]/attendance">) {
  return (
    <Screen>
      <Suspense fallback={<p className="text-small text-text-muted">불러오는 중…</p>}>
        {Promise.all([params, searchParams]).then(([{ groupId }, sp]) => (
          <AttendanceContent groupId={groupId} cohort={parseCohort(sp.cohort)} />
        ))}
      </Suspense>
    </Screen>
  );
}

async function AttendanceContent({
  groupId,
  cohort,
}: {
  groupId: string;
  cohort: number | null;
}) {
  // proxy.ts가 먼저 막지만, 화면에서도 한 번 더 확인한다.
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  if (!UUID_PATTERN.test(groupId)) return <NotAllowed />;

  // 아래 읽기는 모두 DB 권한(RLS)을 거친다. 그 모임의 운영자가 아니면 아무 줄도 오지 않는다.
  const supabase = await createClient();

  const { data: group } = await supabase
    .from("groups")
    .select("id, name, completion_min")
    .eq("id", groupId)
    .maybeSingle();
  if (!group) return <NotAllowed />;

  const completionMin: number | null = group.completion_min ?? null;
  const hasCompletion = completionMin !== null;
  const basePath = `/groups/${group.id}/attendance`;

  const header = (
    <div className="flex flex-col gap-2">
      <BackLink href={`/groups/${group.id}`} label={group.name} />
      <div className="flex flex-col gap-1">
        <h1 className="text-title font-bold">출석 현황</h1>
        <p className="text-small text-text-muted">
          {group.name} ·{" "}
          {completionMin ? `${completionMin}회 이상 출석하면 완주` : "완주 기준 없음"}
        </p>
      </div>
    </div>
  );

  const { data: sessions, error: sessionsError } = await supabase
    .from("sessions")
    .select("id, number, starts_at")
    .eq("group_id", group.id)
    .order("number", { ascending: true });
  if (sessionsError) return <>{header}<LoadError /></>;

  // 고를 것이 없는 상태에서는 기수 선택 자리를 비운다 (design.md 6-1)
  if (sessions.length === 0) {
    return (
      <>
        {header}
        <EmptyNotice
          title="아직 회차가 없어요"
          desc="모임 화면에서 회차를 먼저 만들어 주세요"
          action={{ href: `/groups/${group.id}`, label: "모임으로 가기" }}
        />
      </>
    );
  }

  const numberBySession = new Map(sessions.map((s) => [s.id, s.number]));

  const { data: attendances, error: attendancesError } = await supabase
    .from("attendances")
    .select("session_id, member_id, members(name, cohort_number)")
    .in("session_id", sessions.map((s) => s.id));
  if (attendancesError) return <>{header}<LoadError /></>;

  const records: AttendanceRecord[] = attendances.map((a) => {
    // 출석 한 줄에 멤버는 한 명이다. 타입 정보가 없어 목록 모양으로도 올 수 있어 둘 다 받는다.
    const member = Array.isArray(a.members) ? a.members[0] : a.members;
    return {
      memberId: a.member_id,
      memberName: String(member?.name ?? "(이름 없음)"),
      memberCohort: member?.cohort_number ?? null,
      sessionNumber: numberBySession.get(a.session_id) ?? 0,
    };
  });

  if (records.length === 0) {
    return (
      <>
        {header}
        <EmptyNotice
          title="이 모임에는 아직 출석이 없어요"
          desc="멤버가 출석 링크로 체크하면 여기에 보여요"
        />
      </>
    );
  }

  // 고른 기수의 멤버만으로 요약과 표를 다시 계산한다. "기수 없음" 멤버는 "전체"에서만 보인다.
  const sessionNumbers = sessions.map((s) => s.number);
  const summary = summarizeAttendance(
    cohort === null ? records : records.filter((r) => r.memberCohort === cohort),
    sessionNumbers,
    completionMin,
  );

  return (
    <>
      {header}

      <CohortPills basePath={basePath} selected={cohort} />

      {summary.attendedMembers === 0 ? (
        <EmptyNotice
          title={`${cohort}기 멤버의 출석이 없어요`}
          desc="다른 기수를 골라 보세요"
          action={{ href: basePath, label: "전체 보기" }}
        />
      ) : (
        <>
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
                  {sessions.map((s) => (
                    <th
                      key={s.id}
                      scope="col"
                      className="w-11 min-w-11 font-normal whitespace-nowrap"
                      title={formatSeoulDateTime(new Date(s.starts_at))}
                    >
                      {s.number}회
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
                        aria-label={`${sessionNumbers[i]}회 ${came ? "출석" : "결석"}`}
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

          <p className="text-small text-text-muted">열 때마다 지금 기록으로 다시 계산해요.</p>
        </>
      )}
    </>
  );
}

function NotAllowed() {
  return <ErrorNotice>볼 수 없는 모임이에요</ErrorNotice>;
}

function LoadError() {
  return <ErrorNotice>출석 현황을 불러오지 못했어요. 잠시 뒤에 다시 시도해 주세요.</ErrorNotice>;
}
