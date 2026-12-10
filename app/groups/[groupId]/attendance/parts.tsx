// 출석 현황 화면 조각 (시안 A를 옮김). 색·크기는 docs/design.md 토큰만 쓴다.
import Link from "next/link";

export const COHORTS = [1, 2, 3, 4, 5]; // 고를 수 있는 기수 (D12)

const focusRing =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text";

// 주소의 ?cohort=2 를 읽는다. 1~5가 아니면 "전체"(null)
export function parseCohort(value: string | string[] | undefined): number | null {
  const n = Number(Array.isArray(value) ? value[0] : value);
  return COHORTS.includes(n) ? n : null;
}

// 화면 바탕: 이 화면만 어두운 디자인 기준을 쓰고, SUIT 글꼴도 여기서만 불러온다
export function Screen({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-bg font-suit text-body text-text">
      {/* React 19: <link precedence>는 <head>로 옮겨져 한 번만 들어간다 */}
      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@2/fonts/variable/woff2/SUIT-Variable.css"
        precedence="default"
      />
      <main className="mx-auto flex w-full max-w-operator flex-col gap-6 px-4 pt-4 pb-8 md:px-6">
        {children}
      </main>
    </div>
  );
}

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className={`inline-flex h-11 items-center self-start px-1 text-small text-text-muted underline active:text-text ${focusRing}`}
    >
      ‹ {label}
    </Link>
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

// 숫자 요약 카드: 작은 이름이 위, 큰 숫자가 아래, 숫자에 주색 없음 (design.md 6-2)
export function Stat({ label, value, unit }: { label: string; value: number; unit: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg bg-card p-4">
      <dt className="text-small text-text-muted">{label}</dt>
      <dd className="tabular-nums">
        <span className="text-number font-bold">{value}</span>
        <span className="ml-1 text-body text-text-muted">{unit}</span>
      </dd>
    </div>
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
export function EmptyNotice({
  title,
  desc,
  action,
}: {
  title: string;
  desc: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="flex flex-col items-center rounded-lg bg-card px-6 py-8 text-center">
      <p className="text-body font-semibold">{title}</p>
      <p className="mt-1 text-small text-text-muted">{desc}</p>
      {action && (
        <Link
          href={action.href}
          scroll={false}
          className={`mt-5 inline-flex h-control items-center rounded-control border border-line-strong px-5 text-body font-semibold active:bg-card-pressed ${focusRing}`}
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}

// 상태 안내 — 오류 (design.md 5-4). 색만으로 구분하지 않게 "!"를 붙인다
export function ErrorNotice({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="rounded-md bg-danger-soft px-4 py-3 text-small text-danger">
      ! {children}
    </p>
  );
}
