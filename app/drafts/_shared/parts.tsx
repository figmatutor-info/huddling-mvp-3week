// 두 시안이 함께 쓰는 조각: 뒤로 가기 · 제목 · 기수 선택 · 완주 배지 · 빈 화면 안내
// 모든 색·크기는 docs/design.md 토큰(globals.css의 @theme)만 쓴다.
import Link from "next/link";
import { COHORTS, SAMPLE_GROUP } from "./sample";

const focusRing =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text";

export function BackLink() {
  return (
    <Link
      href="/drafts"
      className={`inline-flex h-11 items-center self-start px-1 text-small text-text-muted underline active:text-text ${focusRing}`}
    >
      ‹ {SAMPLE_GROUP.name}
    </Link>
  );
}

export function Title() {
  return (
    <div className="flex flex-col gap-1">
      <h1 className="text-title font-bold">출석 현황</h1>
      <p className="text-small text-text-muted">
        {SAMPLE_GROUP.name} ·{" "}
        {SAMPLE_GROUP.completionMin
          ? `${SAMPLE_GROUP.completionMin}회 이상 출석하면 완주`
          : "완주 기준 없음"}
      </p>
    </div>
  );
}

// 기수 선택 칩 (design.md 6-1-1): 선택됨 = 주색 바탕, 나머지 = 선 테두리
export function CohortPills({ basePath, selected }: { basePath: string; selected: number | null }) {
  const items: { label: string; value: number | null }[] = [
    { label: "전체", value: null },
    ...COHORTS.map((n) => ({ label: `${n}기`, value: n })),
  ];
  return (
    <nav aria-label="기수 선택" className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none]">
      <ul className="flex w-max gap-2">
        {items.map((item) => {
          const active = item.value === selected;
          return (
            <li key={item.label}>
              <Link
                href={item.value === null ? basePath : `${basePath}?cohort=${item.value}`}
                aria-current={active ? "page" : undefined}
                scroll={false}
                className={`inline-flex h-11 items-center rounded-control px-4 text-small font-semibold ${focusRing} ${
                  active
                    ? "bg-primary text-on-primary"
                    : "border border-line text-text active:bg-card-pressed"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

// 상태 배지: 완료에만 (design.md 6-4)
export function DoneBadge() {
  return (
    <span className="inline-flex h-6 items-center rounded-full bg-primary-soft px-2.5 text-small font-semibold text-primary">
      완주
    </span>
  );
}

// 빈 화면 안내 (design.md 5-5)
export function EmptyNotice({ cohort, basePath }: { cohort: number | null; basePath: string }) {
  return (
    <div className="flex flex-col items-center rounded-lg border border-line bg-card px-6 py-8 text-center">
      <p className="text-body font-semibold">
        {cohort ? `${cohort}기 멤버의 출석이 없어요` : "이 모임에는 아직 출석이 없어요"}
      </p>
      <p className="mt-1 text-small text-text-muted">
        {cohort ? "다른 기수를 골라 보세요" : "멤버가 출석 링크로 체크하면 여기에 보여요"}
      </p>
      {cohort && (
        <Link
          href={basePath}
          scroll={false}
          className={`mt-5 inline-flex h-control items-center rounded-control border border-line-strong px-5 text-body font-semibold active:bg-card-pressed ${focusRing}`}
        >
          전체 보기
        </Link>
      )}
    </div>
  );
}

export function Loading() {
  return <p className="text-small text-text-muted">불러오는 중…</p>;
}
