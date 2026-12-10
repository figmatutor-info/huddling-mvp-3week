import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { signOut } from "../login/actions";
import { CreateGroupForm } from "./create-group-form";

// 내 정기 모임 목록 (S1·S2). 화면 모양은 /drafts/groups/b 시안을 따른다 (docs/design.md).
// 순서: 제목(모임 수) → 새 모임 만들기 → 모임 목록(한 카드 안에 줄로 나눔) → 계정
const focusRing =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text";

export default function GroupsPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-bg font-suit text-body text-text">
      {/* React 19: <link precedence>는 <head>로 옮겨져 한 번만 들어간다 */}
      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@2/fonts/variable/woff2/SUIT-Variable.css"
        precedence="default"
      />
      <main className="mx-auto flex w-full max-w-member flex-col gap-6 px-4 pt-6 pb-8">
        <Suspense fallback={<p className="text-small text-text-muted">불러오는 중…</p>}>
          <GroupsContent />
        </Suspense>
      </main>
    </div>
  );
}

type GroupItem = {
  id: string;
  name: string;
  completion_min: number | null;
  sessions: { count: number }[];
  members: { count: number }[];
};

async function GroupsContent() {
  // proxy.ts가 먼저 막지만, 화면에서도 한 번 더 확인한다.
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  // 내가 운영자인 정기 모임만 보인다. 걸러 내는 일은 DB 권한(RLS)이 한다.
  // 회차 수와 멤버 수(한 번이라도 출석한 사람, D9)도 같이 센다.
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("groups")
    .select("id, name, completion_min, sessions(count), members(count)")
    .order("created_at", { ascending: false });
  const groups = (data ?? []) as GroupItem[];

  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="text-title font-bold">내 정기 모임</h1>
        {!error && (
          <p className="text-small text-text-muted tabular-nums">
            {groups.length === 0 ? "아직 없어요" : `${groups.length}개`}
          </p>
        )}
      </header>

      <CreateGroupForm />

      {error ? (
        <p role="alert" className="rounded-md bg-danger-soft px-4 py-3 text-small text-danger">
          ! 모임 목록을 불러오지 못했어요. 잠시 뒤에 다시 시도해 주세요.
        </p>
      ) : groups.length === 0 ? (
        <div className="flex flex-col items-center rounded-lg bg-card px-6 py-8 text-center">
          <p className="text-body font-semibold">아직 정기 모임이 없어요</p>
          <p className="mt-1 text-small text-text-muted">첫 정기 모임을 만들어 보세요</p>
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-line rounded-lg bg-card">
          {groups.map((group) => (
            <GroupRow key={group.id} group={group} />
          ))}
        </ul>
      )}

      {/* 계정은 맨 아래에 작게 */}
      <footer className="flex items-center justify-between gap-3 border-t border-line pt-2">
        <p className="truncate text-small text-text-muted">{user.email}</p>
        <form action={signOut}>
          <button
            type="submit"
            className={`inline-flex h-11 items-center rounded-control px-1 text-small text-text-muted underline active:text-text ${focusRing}`}
          >
            로그아웃
          </button>
        </form>
      </footer>
    </>
  );
}

function GroupRow({ group }: { group: GroupItem }) {
  const sessionCount = group.sessions[0]?.count ?? 0;
  const memberCount = group.members[0]?.count ?? 0;
  return (
    <li>
      <Link
        href={`/groups/${group.id}`}
        className={`flex items-center gap-3 px-4 py-3 active:bg-card-pressed ${focusRing}`}
      >
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="truncate text-body font-semibold">{group.name}</p>
          <p className="text-small text-text-muted">
            {group.completion_min
              ? `${group.completion_min}회 이상 출석하면 완주`
              : "완주 기준 없음"}
          </p>
        </div>
        <p className="shrink-0 text-right text-small text-text-muted tabular-nums">
          {sessionCount === 0 ? "회차 없음" : `${sessionCount}회차 · ${memberCount}명`}
        </p>
        <span aria-hidden className="text-body text-text-muted">
          ›
        </span>
      </Link>
    </li>
  );
}
