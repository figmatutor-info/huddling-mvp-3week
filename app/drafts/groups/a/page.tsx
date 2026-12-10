// [내 모임 목록] 시안 A — 모임 카드 목록 + 아래 만들기 카드
// 순서: 제목·계정 → 모임 카드(누르면 모임으로) → 새 정기 모임 만들기 카드
// 모임마다 카드 한 장에 완주 기준·회차·멤버·최근 회차를 함께 보여 준다.
import { Suspense } from "react";
import Link from "next/link";
import { CompletionField, EmptyGroups, PrimaryButton, TextButton, TextField, focusRing } from "../_parts";
import { SAMPLE_EMAIL, SAMPLE_GROUPS, completionText, parseState, type SampleGroup } from "../_sample";

export default function GroupsDraftA({ searchParams }: PageProps<"/drafts/groups/a">) {
  return (
    <main className="mx-auto flex w-full max-w-member flex-col gap-6 px-4 pt-6 pb-8">
      <Suspense fallback={<p className="text-small text-text-muted">불러오는 중…</p>}>
        {searchParams.then((sp) => (
          <Content state={parseState(sp.state)} />
        ))}
      </Suspense>
    </main>
  );
}

function Content({ state }: { state: "normal" | "empty" | "error" }) {
  const groups = state === "empty" ? [] : SAMPLE_GROUPS;

  return (
    <>
      {/* 제목 + 계정: 제목은 왼쪽, 이메일과 로그아웃은 제목 아래 한 줄 */}
      <header className="flex flex-col gap-1">
        <h1 className="text-title font-bold">내 정기 모임</h1>
        <div className="flex items-center justify-between gap-3">
          <p className="truncate text-small text-text-muted">{SAMPLE_EMAIL}</p>
          <TextButton>로그아웃</TextButton>
        </div>
      </header>

      {groups.length === 0 ? (
        <EmptyGroups />
      ) : (
        <ul className="flex flex-col gap-3">
          {groups.map((g) => (
            <GroupCard key={g.id} group={g} />
          ))}
        </ul>
      )}

      {/* 새 정기 모임 만들기: 화면의 핵심 버튼은 이것 하나 */}
      <section
        aria-labelledby="create-title"
        className="flex flex-col gap-5 rounded-lg border border-line bg-card p-5"
      >
        <h2 id="create-title" className="text-heading font-semibold">
          새 정기 모임 만들기
        </h2>
        <TextField
          id="a-name"
          label="모임 이름"
          placeholder="예: 화요일 저녁 독서 모임"
          error={state === "error" ? "모임 이름을 넣어 주세요" : undefined}
        />
        <CompletionField id="a-min" />
        <PrimaryButton full>모임 만들기</PrimaryButton>
      </section>
    </>
  );
}

function GroupCard({ group }: { group: SampleGroup }) {
  const meta =
    group.sessionCount === 0
      ? "아직 회차가 없어요"
      : `회차 ${group.sessionCount}개 · 멤버 ${group.memberCount}명 · 최근 ${group.lastSession}`;
  return (
    <li>
      <Link
        href="/drafts/groups/a"
        className={`flex items-center gap-3 rounded-lg border border-line bg-card p-5 active:bg-card-pressed ${focusRing}`}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="text-heading font-semibold">{group.name}</p>
          <p className="text-small text-text-muted">{completionText(group.completionMin)}</p>
          <p className="text-small text-text-muted tabular-nums">{meta}</p>
        </div>
        <span aria-hidden className="text-heading text-text-muted">
          ›
        </span>
      </Link>
    </li>
  );
}
