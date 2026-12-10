// 로그인 · 모임 화면 · 멤버 출석 체크가 함께 쓰는 화면 조각
// 색·크기는 docs/design.md 토큰만 쓴다. (폴더 이름이 _로 시작해서 주소로는 열리지 않는다)

export const focusRing =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text";

// 버튼 모양 (design.md 5-1). <button>과 <Link> 모두에 붙여 쓴다.
export const primaryButton = `inline-flex h-control w-full items-center justify-center rounded-control bg-primary px-6 text-body font-semibold text-on-primary active:scale-[.98] active:bg-primary-pressed disabled:bg-disabled-bg disabled:text-text-muted ${focusRing}`;
export const secondaryButton = `inline-flex h-control shrink-0 items-center justify-center rounded-control border border-line-strong px-5 text-body font-semibold text-text active:bg-card-pressed ${focusRing}`;
export const textButton = `inline-flex h-11 items-center self-start px-1 text-small text-text-muted underline active:text-text ${focusRing}`;

// 입력칸 모양 (design.md 5-2): 오류면 위험 색 2px 테두리
export function inputClass(error: boolean) {
  return `h-control w-full rounded-control bg-card px-4 text-body text-text [color-scheme:dark] placeholder:text-text-muted outline-none ${
    error ? "border-2 border-danger" : "border border-line-strong focus:border-2 focus:border-text"
  }`;
}

// 화면 바탕: 어두운 디자인 기준과 SUIT 글꼴을 이 화면에서만 쓴다
export function DarkScreen({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-bg font-suit text-body text-text">
      {/* React 19: <link precedence>는 <head>로 옮겨져 한 번만 들어간다 */}
      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@2/fonts/variable/woff2/SUIT-Variable.css"
        precedence="default"
      />
      <main className={`mx-auto flex w-full max-w-member flex-1 flex-col px-4 ${className}`}>
        {children}
      </main>
    </div>
  );
}

// 상태 안내 (design.md 5-4): 안내 · 완료 · 오류
export function Notice({
  kind,
  children,
}: {
  kind: "info" | "done" | "error";
  children: React.ReactNode;
}) {
  const style = {
    info: "bg-card text-text-muted",
    done: "bg-primary-soft text-primary",
    error: "bg-danger-soft text-danger",
  }[kind];
  const mark = { info: "i", done: "✓", error: "!" }[kind];
  return (
    <p
      role={kind === "error" ? "alert" : "status"}
      className={`rounded-md px-4 py-3 text-small ${style}`}
    >
      {mark} {children}
    </p>
  );
}

// 입력칸 아래 오류 한 줄
export function FieldError({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <p id={id} role="alert" className="text-small text-danger">
      ! {children}
    </p>
  );
}

// 결과 화면 (design.md 5-4): 출석 체크됐어요 / 이미 출석 체크했어요 / 메일을 보냈어요
export function ResultScreen({ title, desc }: { title: string; desc: string }) {
  return (
    <div role="status" className="flex flex-col items-center py-12 text-center">
      <span
        aria-hidden
        className="flex size-16 items-center justify-center rounded-full bg-primary-soft text-[32px] text-primary"
      >
        ✓
      </span>
      <p className="mt-4 text-heading font-semibold">{title}</p>
      <p className="mt-2 text-small break-all text-text-muted">{desc}</p>
    </div>
  );
}
