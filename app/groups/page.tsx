import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { formatSeoulDateTime, getCheckWindow } from "@/lib/check-window";
import {
  AccountBar,
  LabeledSection,
  LinkCard,
  Loading,
  Notice,
  Page,
  PageHeader,
  Screen,
  SegmentedControl,
  TextButton,
} from "@/app/_components/ui";
import { signOut } from "../login/actions";
import { CreateGroupSheet } from "./create-group-sheet";

// 내 정기 모임 (S2)
// 순서: 제목 → [진행 중 | 끝난 모임] → 모임 N개 (+ 새 모임, 바텀시트) → 모임 카드 목록 → 내 계정
// 칸은 주소로 나눈다: /groups = 진행 중, /groups?view=ended = 끝난 모임 (새로 고쳐도 같은 칸)
export default function GroupsPage({ searchParams }: PageProps<"/groups">) {
  return (
    <Page>
      <PageHeader title="내 정기 모임" />
      <Suspense fallback={<Loading />}>
        {searchParams.then(({ view }) => (
          <GroupsContent ended={view === "ended"} />
        ))}
      </Suspense>
    </Page>
  );
}

type GroupCard = { id: string; name: string; description: string };

async function GroupsContent({ ended }: { ended: boolean }) {
  // proxy.ts가 먼저 막지만, 화면에서도 한 번 더 확인한다.
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  // 내가 운영자인 정기 모임만 보인다. 걸러 내는 일은 DB 권한(RLS)이 한다.
  // 진행 중·끝남을 가르려고 회차 시작 시각도 함께 읽는다.
  const supabase = await createClient();
  const { data: groups, error } = await supabase
    .from("groups")
    .select("id, name, completion_min, sessions(starts_at)")
    .order("created_at", { ascending: false });

  const tabs = (counts?: { live: number; ended: number }) => (
    <SegmentedControl
      label="모임 보기"
      items={[
        { href: "/groups", label: counts ? `진행 중 ${counts.live}` : "진행 중" },
        { href: "/groups?view=ended", label: counts ? `끝난 모임 ${counts.ended}` : "끝난 모임" },
      ]}
      current={ended ? "/groups?view=ended" : "/groups"}
    />
  );
  const account = (
    <AccountBar
      email={user.email ?? ""}
      action={
        <form action={signOut}>
          <TextButton type="submit" align="end">
            로그아웃
          </TextButton>
        </form>
      }
    />
  );

  if (error) {
    return (
      <Screen>
        {tabs()}
        <Notice tone="error">모임 목록을 불러오지 못했어요. 잠시 뒤에 다시 시도해 주세요.</Notice>
        {account}
      </Screen>
    );
  }

  // 끝난 모임 = 회차가 있고, 마지막 회차의 체크 시간까지 지난 모임 [가정]
  // 회차가 아직 없는 모임(막 만든 모임)은 진행 중으로 본다
  const now = new Date();
  const live: GroupCard[] = [];
  const done: GroupCard[] = [];
  for (const g of groups) {
    const starts = (g.sessions ?? []).map((s) => new Date(s.starts_at)).sort((a, b) => a.getTime() - b.getTime());
    const lastStart = starts.at(-1);
    const isEnded = !!lastStart && getCheckWindow(lastStart).closesAt < now;
    // 아직 체크 시간이 끝나지 않은 가장 가까운 회차
    const next = starts.find((d) => getCheckWindow(d).closesAt >= now);
    const rule = g.completion_min ? `${g.completion_min}회 이상 완주` : "완주 기준 없음";
    const card = {
      id: g.id,
      name: g.name,
      description: isEnded
        ? `${rule} · 회차 ${starts.length}개 · ${formatSeoulDateTime(lastStart).replace(/ \d{2}:\d{2}$/, "")} 끝남`
        : next
          ? `${rule} · 다음 회차 ${formatSeoulDateTime(next)}`
          : `${rule} · 아직 회차가 없어요`,
    };
    (isEnded ? done : live).push(card);
  }
  const list = ended ? done : live;

  return (
    <Screen>
      {tabs({ live: live.length, ended: done.length })}

      <LabeledSection label={`모임 ${list.length}개`} action={<CreateGroupSheet />}>
        {list.length === 0 ? (
          <Notice>
            {ended ? "끝난 모임이 없어요" : "진행 중인 모임이 없어요. 오른쪽 위 버튼으로 새 모임을 만들어 보세요"}
          </Notice>
        ) : (
          <ul className="flex flex-col gap-3">
            {list.map((g) => (
              <li key={g.id}>
                <LinkCard href={`/groups/${g.id}`} title={g.name} description={g.description} />
              </li>
            ))}
          </ul>
        )}
      </LabeledSection>

      {account}
    </Screen>
  );
}
