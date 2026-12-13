import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { formatSeoulDateTime } from "@/lib/check-window";
import {
  summarizeAttendance,
  type AttendanceRecord,
} from "@/lib/attendance-summary";
import {
  AttendanceTable,
  Loading,
  Muted,
  Notice,
  Page,
  PageHeader,
  Screen,
  Stat,
  StatGrid,
} from "@/app/_components/ui";
import { GroupTabs } from "../group-tabs";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// 운영자 전용 출석 현황 (S8). 로그인 안 한 사람은 proxy.ts가 /login으로 보낸다.
// 모임에는 기수가 없다(D3). 표는 그 모임의 모든 회차, 멤버 옆에는 참가자의 기수(D12).
export default function AttendancePage({
  params,
}: PageProps<"/groups/[groupId]/attendance">) {
  return (
    <Page>
      <Suspense fallback={<Loading />}>
        {params.then(({ groupId }) => (
          <AttendanceContent groupId={groupId} />
        ))}
      </Suspense>
    </Page>
  );
}

// 정기 모임 상세 · 출석 현황 보기
// 순서: 뒤로 가기 → 모임 이름 → [회차 정보 | 출석 현황] → 숫자 요약 카드 → 출석 표 (design.md 6-2, 6-3)
async function AttendanceContent({ groupId }: { groupId: string }) {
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

  // 회차 정보 보기와 같은 머리 (같은 화면의 다른 칸처럼 보이게)
  const header = (
    <>
      <PageHeader
        back={{ href: "/groups", label: "내 정기 모임" }}
        title={group.name}
        description={completionMin ? `${completionMin}회 이상 출석하면 완주` : "완주 기준 없음"}
      />
      <GroupTabs groupId={group.id} current="attendance" />
    </>
  );

  const { data: sessions, error: sessionsError } = await supabase
    .from("sessions")
    .select("id, number, starts_at")
    .eq("group_id", group.id)
    .order("number", { ascending: true });
  if (sessionsError) return <LoadError header={header} />;

  if (sessions.length === 0) {
    return (
      <Screen>
        {header}
        <Notice>아직 회차가 없어요. 회차 정보에서 회차를 먼저 만들어 주세요.</Notice>
      </Screen>
    );
  }

  const numberBySession = new Map(sessions.map((s) => [s.id, s.number]));

  const { data: attendances, error: attendancesError } = await supabase
    .from("attendances")
    .select("session_id, member_id, members(name, cohort_number)")
    .in("session_id", sessions.map((s) => s.id));
  if (attendancesError) return <LoadError header={header} />;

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

  const summary = summarizeAttendance(
    records,
    sessions.map((s) => s.number),
    completionMin,
  );

  if (summary.attendedMembers === 0) {
    return (
      <Screen>
        {header}
        <Notice>이 모임에는 아직 출석이 없어요</Notice>
      </Screen>
    );
  }

  const hasCompletion = summary.completedMembers !== null;

  return (
    <Screen>
      {header}

      {/* 숫자 요약 (design.md 6-2): 완주 기준이 없으면 출석한 멤버만 */}
      {hasCompletion ? (
        <StatGrid columns={3}>
          <Stat label="완주" value={summary.completedMembers} unit="명" />
          <Stat label="출석한 멤버" value={summary.attendedMembers} unit="명" />
          <Stat label="완주율" value={summary.completionRate} unit="%" />
        </StatGrid>
      ) : (
        <StatGrid columns={1}>
          <Stat label="출석한 멤버" value={summary.attendedMembers} unit="명" />
        </StatGrid>
      )}

      <div className="flex flex-col gap-2">
        <AttendanceTable
          rows={summary.rows.map((row) => ({
            id: row.memberId,
            name: row.memberName,
            cohort: row.memberCohort,
            marks: row.attended,
            count: row.count,
            completed: row.completed,
          }))}
          // 회차 칸에 마우스를 올리면 날짜가 보인다
          sessions={sessions.map((s) => ({
            number: s.number,
            hint: formatSeoulDateTime(new Date(s.starts_at)),
          }))}
          showCompletion={hasCompletion}
        />
        <Muted>열 때마다 지금 기록으로 다시 계산해요.</Muted>
      </div>
    </Screen>
  );
}

function NotAllowed() {
  return (
    <Screen>
      <PageHeader back={{ href: "/groups", label: "내 정기 모임" }} title="출석 현황" />
      <Notice tone="error">볼 수 없는 모임이에요</Notice>
    </Screen>
  );
}

function LoadError({ header }: { header: ReactNode }) {
  return (
    <Screen>
      {header}
      <Notice tone="error">출석 현황을 불러오지 못했어요. 잠시 뒤에 다시 시도해 주세요.</Notice>
    </Screen>
  );
}
