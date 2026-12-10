// 로그인 · 모임 화면 · 멤버 출석 체크 시안이 함께 쓰는 조각
// 색·크기는 docs/design.md 토큰만 쓴다. 시안이라서 버튼을 눌러도 저장하지 않는다.
import Link from "next/link";

export const focusRing =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text";

// 주소의 ?state=… 를 읽는다. 목록에 없으면 첫 번째(기본) 상태
export function pickState<T extends string>(
  value: string | string[] | undefined,
  states: readonly { key: T }[],
): T {
  const v = Array.isArray(value) ? value[0] : value;
  return states.find((s) => s.key === v)?.key ?? states[0].key;
}

// 시안 확인용: 화면 맨 아래 "시안 상태 보기" 링크 줄 (실제 화면에는 넣지 않는다)
export function StateNav<T extends string>({
  basePath,
  states,
  current,
}: {
  basePath: string;
  states: readonly { key: T; label: string }[];
  current: T;
}) {
  return (
    <nav aria-label="시안 상태 보기" className="mt-8 flex flex-col gap-2 border-t border-line pt-4">
      <p className="text-small text-text-muted">시안 상태 보기</p>
      <ul className="flex flex-wrap gap-x-4">
        {states.map((s, i) => (
          <li key={s.key}>
            <Link
              href={i === 0 ? basePath : `${basePath}?state=${s.key}`}
              aria-current={s.key === current ? "page" : undefined}
              scroll={false}
              className={`inline-flex h-11 items-center text-small underline ${focusRing} ${
                s.key === current ? "font-semibold text-text" : "text-text-muted"
              }`}
            >
              {s.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// 입력칸 (design.md 5-2)
export function Field({
  id,
  label,
  placeholder,
  type = "text",
  defaultValue,
  error,
  help,
}: {
  id: string;
  label: string;
  placeholder?: string;
  type?: string;
  defaultValue?: string;
  error?: string;
  help?: string;
}) {
  const describedBy = error ? `${id}-error` : help ? `${id}-help` : undefined;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-small font-semibold">
        {label}
      </label>
      <input
        id={id}
        type={type}
        defaultValue={defaultValue}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`h-control w-full rounded-control bg-card px-4 text-body text-text [color-scheme:dark] placeholder:text-text-muted outline-none ${
          error ? "border-2 border-danger" : "border border-line-strong focus:border-2 focus:border-text"
        }`}
      />
      {error ? (
        <p id={`${id}-error`} className="text-small text-danger">
          ! {error}
        </p>
      ) : help ? (
        <p id={`${id}-help`} className="text-small text-text-muted">
          {help}
        </p>
      ) : null}
    </div>
  );
}

// 핵심 버튼 (design.md 5-1): 화면당 하나
export function PrimaryButton({
  children,
  full,
  disabled,
}: {
  children: React.ReactNode;
  full?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      className={`inline-flex h-control shrink-0 items-center justify-center rounded-control px-6 text-body font-semibold ${focusRing} ${
        full ? "w-full" : ""
      } ${
        disabled
          ? "bg-disabled-bg text-text-muted"
          : "bg-primary text-on-primary active:scale-[.98] active:bg-primary-pressed"
      }`}
    >
      {children}
    </button>
  );
}

// 보조 버튼 (design.md 5-1)
export function SecondaryButton({ children, href }: { children: React.ReactNode; href?: string }) {
  const cls = `inline-flex h-control shrink-0 items-center justify-center rounded-control border border-line-strong px-5 text-body font-semibold text-text active:bg-card-pressed ${focusRing}`;
  return href ? (
    <Link href={href} className={cls}>
      {children}
    </Link>
  ) : (
    <button type="button" className={cls}>
      {children}
    </button>
  );
}

// 글자 버튼 (design.md 5-1)
export function TextButton({ children, href }: { children: React.ReactNode; href?: string }) {
  const cls = `inline-flex h-11 items-center self-start px-1 text-small text-text-muted underline active:text-text ${focusRing}`;
  return href ? (
    <Link href={href} className={cls}>
      {children}
    </Link>
  ) : (
    <button type="button" className={cls}>
      {children}
    </button>
  );
}

// 상태 안내 (design.md 5-4): 안내 · 완료 · 오류
export function Notice({ kind, children }: { kind: "info" | "done" | "error"; children: React.ReactNode }) {
  const style = {
    info: "border border-line bg-card text-text-muted",
    done: "bg-primary-soft text-primary",
    error: "bg-danger-soft text-danger",
  }[kind];
  const mark = { info: "i", done: "✓", error: "!" }[kind];
  return (
    <p role={kind === "error" ? "alert" : "status"} className={`rounded-md px-4 py-3 text-small ${style}`}>
      {mark} {children}
    </p>
  );
}

// 결과 화면 (design.md 5-4): 출석 체크됐어요 / 이미 출석 체크했어요 / 메일을 보냈어요
export function ResultScreen({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="flex flex-col items-center py-12 text-center">
      <span
        aria-hidden
        className="flex size-16 items-center justify-center rounded-full bg-primary-soft text-[32px] text-primary"
      >
        ✓
      </span>
      <p className="mt-4 text-heading font-semibold">{title}</p>
      <p className="mt-2 text-small text-text-muted">{desc}</p>
    </div>
  );
}

// 기수 고르기 칩 (design.md 5-2, S5): 선택됨 = 주색 옅은 바탕 + 주색 2px 테두리 + 주색 글자
export function CohortChips({
  selected,
  error,
  stretch,
}: {
  selected: number | null;
  error?: string;
  stretch?: boolean;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-small font-semibold">기수</legend>
      <div className={stretch ? "grid grid-cols-5 gap-2" : "flex flex-wrap gap-2"}>
        {[1, 2, 3, 4, 5].map((n) => {
          const on = n === selected;
          return (
            <button
              key={n}
              type="button"
              aria-pressed={on}
              className={`inline-flex h-11 items-center justify-center rounded-control px-4 text-small ${focusRing} ${
                on
                  ? "border-2 border-primary bg-primary-soft font-semibold text-primary"
                  : "border border-line-strong bg-card text-text active:bg-card-pressed"
              }`}
            >
              {n}기
            </button>
          );
        })}
      </div>
      {error && <p className="text-small text-danger">! {error}</p>}
    </fieldset>
  );
}
