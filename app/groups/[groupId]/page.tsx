import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { formatCheckWindow, formatSeoulDateTime, getCheckWindow, suggestNextSession, toSeoulInputs } from "@/lib/check-window";
import {
  CopyField,
  LabeledSection,
  Muted,
  Loading,
  Notice,
  Page,
  PageHeader,
  Screen,
  SessionList,
  type SessionStatus,
} from "@/app/_components/ui";
import { CopyButton } from "./copy-button";
import { CreateSessionSheet } from "./create-session-sheet";
import { GroupTabs } from "./group-tabs";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const BACK = { href: "/groups", label: "내 정기 모임" };

// 정기 모임 상세 · 회차 정보 보기
// 순서: 뒤로 가기 → 모임 이름 → [회차 정보 | 출석 현황] → 출석 링크 → 회차 N개 (+ 다음 회차 버튼, 바텀시트) → 회차 목록
export default function GroupPage({ params }: PageProps<"/groups/[groupId]">) {
  return (
    <Page>
      <Suspense fallback={<Loading />}>
        {params.then(({ groupId }) => (
          <GroupDetail groupId={groupId} />
        ))}
      </Suspense>
    </Page>
  );
}

async function GroupDetail({ groupId }: { groupId: string }) {
  // proxy.ts가 먼저 막지만, 화면에서도 한 번 더 확인한다.
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  // 주소가 모임 ID 모양이 아니면 DB에 묻지 않고 바로 "볼 수 없음"
  if (!UUID_PATTERN.test(groupId)) return <NotAllowed />;

  // 내 모임이 아니면 DB 권한(RLS) 때문에 아무 줄도 오지 않는다.
  const supabase = await createClient();
  const { data: group, error } = await supabase
    .from("groups")
    .select("id, name, completion_min, check_token")
    .eq("id", groupId)
    .maybeSingle();

  if (error) {
    return (
      <Screen>
        <PageHeader back={BACK} title="모임" />
        <Notice tone="error">모임을 불러오지 못했어요. 잠시 뒤에 다시 시도해 주세요.</Notice>
      </Screen>
    );
  }
  if (!group) return <NotAllowed />;

  // 회차 목록. 그 모임의 운영자만 볼 수 있다(DB 권한, RLS).
  // 모임에는 기수가 없다(D3). 회차는 모임 안 번호(1회차, 2회차…)만 가진다.
  const { data: sessions, error: sessionsError } = await supabase
    .from("sessions")
    .select("id, number, starts_at")
    .eq("group_id", group.id)
    .order("number", { ascending: true });

  const checkUrl = `${await getOrigin()}/c/${group.check_token}`;
  const last = sessions?.at(-1);
  // 바텀시트에 처음 골라 둘 날짜·시각: 지난 회차 + 1주
  const now = new Date();
  const suggested = suggestNextSession(last ? new Date(last.starts_at) : null, now);

  // 회차 상태 (D6 체크 시간 = 시작 30분 전 ~ 3시간 뒤)
  // 종료: 체크 시간이 지남 → 진행: 체크 시간 안 → 오늘: 한국 날짜로 오늘 → 예정: 그 뒤 날짜
  const todaySeoul = toSeoulInputs(now).date;
  const statusOf = (startsAt: Date): SessionStatus => {
    const { opensAt, closesAt } = getCheckWindow(startsAt);
    if (now > closesAt) return "ended";
    if (now >= opensAt) return "live";
    if (toSeoulInputs(startsAt).date === todaySeoul) return "today";
    return "upcoming";
  };

  return (
    <Screen>
      <PageHeader
        back={BACK}
        title={group.name}
        description={group.completion_min ? `${group.completion_min}회 이상 출석하면 완주` : "완주 기준 없음"}
      />

      <GroupTabs groupId={group.id} current="sessions" />

      <LabeledSection label="출석 링크 · 매주 같은 링크예요">
        <CopyField value={checkUrl}>
          <CopyButton text={checkUrl} />
        </CopyField>
        <Muted>멤버에게 공지할 때 이 링크를 함께 보내 주세요.</Muted>
      </LabeledSection>

      <LabeledSection
        label={`회차 ${sessions?.length ?? 0}개`}
        action={
          <CreateSessionSheet
            groupId={group.id}
            nextNumber={(last?.number ?? 0) + 1}
            defaultDate={suggested.date}
            defaultTime={suggested.time}
            today={suggested.today}
          />
        }
      >
        {sessionsError ? (
          <Notice tone="error">회차를 불러오지 못했어요. 잠시 뒤에 다시 시도해 주세요.</Notice>
        ) : sessions.length === 0 ? (
          <Notice>아직 회차가 없어요. 오른쪽 위 버튼으로 첫 회차를 만들어 주세요.</Notice>
        ) : (
          <SessionList
            sessions={sessions.map((s) => {
              const startsAt = new Date(s.starts_at);
              return {
                id: s.id,
                number: s.number,
                when: formatSeoulDateTime(startsAt),
                window: formatCheckWindow(startsAt),
                status: statusOf(startsAt),
              };
            })}
          />
        )}
      </LabeledSection>
    </Screen>
  );
}

function NotAllowed() {
  return (
    <Screen>
      <PageHeader back={BACK} title="모임" />
      <Notice tone="error">볼 수 없는 모임이에요</Notice>
    </Screen>
  );
}

// 출석 링크에 쓸 사이트 주소
// 1) 설정값 NEXT_PUBLIC_SITE_URL(.env.local, Vercel 환경 변수)이 있으면 그 주소를 쓴다.
//    → 내 컴퓨터(localhost)에서 모임 화면을 봐도 참석자에게 보낼 배포 주소로 나온다.
// 2) 없으면 지금 접속한 사이트 주소를 쓴다. (예: https://○○.vercel.app)
async function getOrigin() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  if (siteUrl) return siteUrl;

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto =
    h.get("x-forwarded-proto") ??
    (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
