// 모임 화면 (시안 B — 현황 먼저)
// 요약 숫자 → 출석 링크 한 줄 → 회차 표 → 맨 아래 다음 회차 만들기
import { Suspense } from "react";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { formatCheckWindow, formatSeoulDate, formatSeoulTime } from "@/lib/check-window";
import { DarkScreen, Notice, focusRing, textButton } from "../../_ui/ui";
import { CopyLink } from "./copy-button";
import { CreateSessionForm } from "./create-session-form";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function GroupPage({ params }: PageProps<"/groups/[groupId]">) {
  return (
    <DarkScreen className="gap-6 pt-4 pb-8">
      <Suspense fallback={<p className="text-small text-text-muted">불러오는 중…</p>}>
        {params.then(({ groupId }) => (
          <GroupDetail groupId={groupId} />
        ))}
      </Suspense>
    </DarkScreen>
  );
}

const back = (
  <Link href="/groups" className={textButton}>
    ‹ 내 정기 모임
  </Link>
);

async function GroupDetail({ groupId }: { groupId: string }) {
  // proxy.ts가 먼저 막지만, 화면에서도 한 번 더 확인한다.
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  // 주소가 모임 ID 모양이 아니면 DB에 묻지 않고 바로 "볼 수 없음"
  if (!UUID_PATTERN.test(groupId)) return <NotAllowed />;

  // 내 모임이 아니면 DB 권한(RLS) 때문에 아무 줄도 오지 않는다.
  // 회차는 그 모임의 운영자만 볼 수 있다(RLS). 모임에는 기수가 없고 회차 번호만 있다(D3).
  const supabase = await createClient();
  const [groupResult, sessionsResult] = await Promise.all([
    supabase
      .from("groups")
      .select("id, name, completion_min, check_token, members(count)")
      .eq("id", groupId)
      .maybeSingle(),
    supabase
      .from("sessions")
      .select("id, number, starts_at")
      .eq("group_id", groupId)
      .order("number", { ascending: true }),
  ]);

  if (groupResult.error) {
    return (
      <>
        {back}
        <Notice kind="error">모임을 불러오지 못했어요. 잠시 뒤에 다시 시도해 주세요</Notice>
      </>
    );
  }
  const group = groupResult.data;
  if (!group) return <NotAllowed />;

  const sessions = sessionsResult.data ?? [];
  const memberCount = group.members[0]?.count ?? 0;
  const checkUrl = `${await getOrigin()}/c/${group.check_token}`;

  return (
    <>
      <div className="flex flex-col gap-2">
        {back}
        <div className="flex flex-col gap-1">
          <h1 className="text-title font-bold">{group.name}</h1>
          <p className="text-small text-text-muted">
            {group.completion_min
              ? `${group.completion_min}회 이상 출석하면 완주`
              : "완주 기준 없음"}
          </p>
        </div>
      </div>

      {/* 숫자 요약 + 출석 현황으로 가는 줄 */}
      <div className="flex flex-col overflow-hidden rounded-lg bg-card">
        <dl className="grid grid-cols-2 divide-x divide-line">
          <Stat label="회차" value={sessions.length} unit="개" />
          <Stat label="출석한 멤버" value={memberCount} unit="명" />
        </dl>
        <Link
          href={`/groups/${group.id}/attendance`}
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
        <h2 className="text-small font-semibold text-text-muted">
          출석 링크 · 매주 같은 링크예요
        </h2>
        <CopyLink text={checkUrl} />
      </section>

      {/* 회차 표 */}
      <section className="flex flex-col gap-2">
        <h2 className="text-small font-semibold text-text-muted">회차</h2>
        {sessionsResult.error ? (
          <Notice kind="error">회차를 불러오지 못했어요. 잠시 뒤에 다시 시도해 주세요</Notice>
        ) : sessions.length === 0 ? (
          <div className="flex flex-col items-center rounded-lg bg-card px-6 py-8 text-center">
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
                {sessions.map((s) => {
                  const startsAt = new Date(s.starts_at);
                  return (
                    <tr key={s.id} className="h-12 border-b border-line last:border-b-0">
                      <th scope="row" className="px-4 text-left font-semibold whitespace-nowrap">
                        {s.number}회
                      </th>
                      <td className="px-2 whitespace-nowrap">{formatSeoulDate(startsAt)}</td>
                      <td className="px-2">{formatSeoulTime(startsAt)}</td>
                      <td className="px-4 whitespace-nowrap text-text-muted">
                        {formatCheckWindow(startsAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 회차 만들기: 맨 아래 한 묶음 */}
      <section className="flex flex-col gap-3 border-t border-line pt-6">
        <h2 className="text-heading font-semibold">다음 회차 만들기</h2>
        <CreateSessionForm groupId={group.id} nextNumber={sessions.length + 1} />
      </section>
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

function NotAllowed() {
  return (
    <>
      {back}
      <Notice kind="error">볼 수 없는 모임이에요</Notice>
    </>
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
