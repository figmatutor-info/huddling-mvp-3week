// [내 모임 목록] 시안 B — 만들기를 위에, 목록은 한 장의 표처럼
// 순서: 제목(모임 수) → 새 모임 만들기(이름 칸 + 버튼 한 줄) → 모임 목록(한 카드 안에 줄로 나눔) → 계정
// Vercel처럼 가는 선으로 줄을 나누고, 한 줄에는 이름과 꼭 필요한 숫자만 둔다.
import { Suspense } from "react";
import Link from "next/link";
import { CompletionField, EmptyGroups, PrimaryButton, TextButton, TextField, focusRing } from "../_parts";
import { SAMPLE_EMAIL, SAMPLE_GROUPS, completionText, parseState, type SampleGroup } from "../_sample";

export default function GroupsDraftB({ searchParams }: PageProps<"/drafts/groups/b">) {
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
      <header className="flex flex-col gap-1">
        <h1 className="text-title font-bold">내 정기 모임</h1>
        <p className="text-small text-text-muted tabular-nums">
          {groups.length === 0 ? "아직 없어요" : `${groups.length}개`}
        </p>
      </header>

      {/* 새 정기 모임 만들기: 이름 칸과 핵심 버튼을 위에 둔다 */}
      <section aria-label="새 정기 모임 만들기" className="flex flex-col gap-4">
        <div className="flex items-end gap-2">
          <div className="min-w-0 flex-1">
            <TextField
              id="b-name"
              label="새 정기 모임"
              placeholder="모임 이름"
              error={state === "error" ? "모임 이름을 넣어 주세요" : undefined}
            />
          </div>
          {/* 오류 문장이 입력칸 아래에 붙어도 버튼이 입력칸 높이에 맞도록 */}
          <div className={state === "error" ? "mb-7" : ""}>
            <PrimaryButton>만들기</PrimaryButton>
          </div>
        </div>
        <CompletionField id="b-min" />
      </section>

      {groups.length === 0 ? (
        <EmptyGroups />
      ) : (
        <ul className="flex flex-col divide-y divide-line rounded-lg border border-line bg-card">
          {groups.map((g) => (
            <GroupRow key={g.id} group={g} />
          ))}
        </ul>
      )}

      {/* 계정은 맨 아래에 작게 */}
      <footer className="flex items-center justify-between gap-3 border-t border-line pt-2">
        <p className="truncate text-small text-text-muted">{SAMPLE_EMAIL}</p>
        <TextButton>로그아웃</TextButton>
      </footer>
    </>
  );
}

function GroupRow({ group }: { group: SampleGroup }) {
  return (
    <li>
      <Link
        href="/drafts/groups/b"
        className={`flex items-center gap-3 px-4 py-3 first:rounded-t-lg active:bg-card-pressed ${focusRing}`}
      >
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="truncate text-body font-semibold">{group.name}</p>
          <p className="text-small text-text-muted">{completionText(group.completionMin)}</p>
        </div>
        <p className="shrink-0 text-right text-small text-text-muted tabular-nums">
          {group.sessionCount === 0 ? "회차 없음" : `${group.sessionCount}회차 · ${group.memberCount}명`}
        </p>
        <span aria-hidden className="text-body text-text-muted">
          ›
        </span>
      </Link>
    </li>
  );
}
