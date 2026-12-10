// [내 모임 목록] 두 시안이 함께 쓰는 입력칸·버튼 (docs/design.md 5장 토큰만 사용)
// 시안이라서 버튼을 눌러도 저장하지 않는다.

export const focusRing =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text";

// 입력칸 (design.md 5-2): 높이 52, 좌우 16, 모서리 12, 오류면 위험 색 2px 테두리
export function TextField({
  id,
  label,
  placeholder,
  error,
  defaultValue,
}: {
  id: string;
  label: string;
  placeholder: string;
  error?: string;
  defaultValue?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-small font-semibold">
        {label}
      </label>
      <input
        id={id}
        type="text"
        maxLength={50}
        defaultValue={defaultValue}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`h-control rounded-control bg-card px-4 text-body text-text placeholder:text-text-muted outline-none ${
          error
            ? "border-2 border-danger"
            : "border border-line-strong focus:border-2 focus:border-text"
        }`}
      />
      {error && (
        <p id={`${id}-error`} className="text-small text-danger">
          ! {error}
        </p>
      )}
    </div>
  );
}

// 완주 기준 입력 (숫자 하나 + 뒤에 설명)
export function CompletionField({ id }: { id: string }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-small font-semibold">
        완주 기준 <span className="font-normal text-text-muted">(선택)</span>
      </label>
      <div className="flex items-center gap-3">
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={1}
          max={100}
          placeholder="3"
          className="h-control w-20 rounded-control border border-line-strong bg-card px-4 text-body text-text placeholder:text-text-muted outline-none focus:border-2 focus:border-text"
        />
        <span className="text-small text-text-muted">회 이상 출석하면 완주</span>
      </div>
      <p className="text-small text-text-muted">한 번만 하는 모임이면 비워 두세요.</p>
    </div>
  );
}

// 핵심 버튼 (design.md 5-1): 높이 56, 모서리 radius-control, 주색 바탕 + 검정 글자
export function PrimaryButton({ children, full }: { children: React.ReactNode; full?: boolean }) {
  return (
    <button
      type="button"
      className={`inline-flex h-control shrink-0 items-center justify-center rounded-control bg-primary px-6 text-body font-semibold text-on-primary active:scale-[.98] active:bg-primary-pressed ${focusRing} ${
        full ? "w-full" : ""
      }`}
    >
      {children}
    </button>
  );
}

// 글자 버튼 (design.md 5-1): 높이 44, 흐린 글자 + 밑줄
export function TextButton({ children }: { children: React.ReactNode }) {
  return (
    <button
      type="button"
      className={`inline-flex h-11 items-center px-1 text-small text-text-muted underline active:text-text ${focusRing}`}
    >
      {children}
    </button>
  );
}

// 빈 화면 안내 (design.md 5-5)
export function EmptyGroups() {
  return (
    <div className="flex flex-col items-center rounded-lg border border-line bg-card px-6 py-8 text-center">
      <p className="text-body font-semibold">아직 정기 모임이 없어요</p>
      <p className="mt-1 text-small text-text-muted">첫 정기 모임을 만들어 보세요</p>
    </div>
  );
}
