"use client";

import { useActionState } from "react";
import { createGroup, type CreateGroupState } from "./actions";

const initialState: CreateGroupState = { status: "idle" };

const focusRing =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text";

// 입력칸 공통 모양 (design.md 5-2): 높이 52, 좌우 16, 모서리 radius-control
const inputBase =
  "h-control rounded-control bg-card px-4 text-body text-text placeholder:text-text-muted outline-none";
const inputBorder = (invalid: boolean) =>
  invalid ? "border-2 border-danger" : "border border-line-strong focus:border-2 focus:border-text";

// 새 정기 모임 만들기 (시안 B: 이름 칸 + 만들기 버튼 한 줄, 아래에 완주 기준)
export function CreateGroupForm() {
  const [state, formAction, pending] = useActionState(
    createGroup,
    initialState,
  );

  // 어떤 칸의 오류인지 문장으로 나눈다 (서버가 돌려주는 문장 기준)
  const error = state.status === "error" ? state.message : null;
  const nameError = error?.includes("이름") ? error : null;
  const completionError = error?.includes("완주") ? error : null;
  const otherError = error && !nameError && !completionError ? error : null;

  return (
    <form action={formAction} aria-label="새 정기 모임 만들기" className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label htmlFor="name" className="text-small font-semibold">
          새 정기 모임
        </label>
        <div className="flex gap-2">
          <input
            // 만들고 나면 입력칸을 비운다
            key={state.status === "created" ? state.name : "form"}
            id="name"
            name="name"
            type="text"
            maxLength={50}
            defaultValue={state.status === "error" ? state.name : ""}
            placeholder="모임 이름"
            aria-invalid={nameError ? true : undefined}
            aria-describedby={nameError ? "name-error" : undefined}
            className={`min-w-0 flex-1 ${inputBase} ${inputBorder(Boolean(nameError))}`}
          />
          {/* 핵심 버튼 (design.md 5-1). 처리 중에는 비활성 모양 */}
          <button
            type="submit"
            disabled={pending}
            className={`inline-flex h-control shrink-0 items-center justify-center rounded-control px-6 text-body font-semibold ${focusRing} ${
              pending
                ? "bg-disabled-bg text-text-muted"
                : "bg-primary text-on-primary active:scale-[.98] active:bg-primary-pressed"
            }`}
          >
            {pending ? "만드는 중…" : "만들기"}
          </button>
        </div>
        {nameError && (
          <p id="name-error" className="text-small text-danger">
            ! {nameError}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="completionMin" className="text-small font-semibold">
          완주 기준 <span className="font-normal text-text-muted">(선택)</span>
        </label>
        <div className="flex items-center gap-3">
          <input
            key={state.status === "created" ? `${state.name}-min` : "form-min"}
            id="completionMin"
            name="completionMin"
            type="number"
            min={1}
            max={100}
            inputMode="numeric"
            defaultValue={state.status === "error" ? state.completionMin : ""}
            placeholder="3"
            aria-invalid={completionError ? true : undefined}
            aria-describedby={completionError ? "completion-error" : "completion-help"}
            className={`w-20 ${inputBase} ${inputBorder(Boolean(completionError))}`}
          />
          <span className="text-small text-text-muted">회 이상 출석하면 완주</span>
        </div>
        {completionError ? (
          <p id="completion-error" className="text-small text-danger">
            ! {completionError}
          </p>
        ) : (
          <p id="completion-help" className="text-small text-text-muted">
            한 번만 하는 모임이면 비워 두세요.
          </p>
        )}
      </div>

      {/* 상태 안내 (design.md 5-4): 오류는 위험 색, 완료는 주색 */}
      {otherError && (
        <p role="alert" className="rounded-md bg-danger-soft px-4 py-3 text-small text-danger">
          ! {otherError}
        </p>
      )}
      {state.status === "created" && (
        <p role="status" className="rounded-md bg-primary-soft px-4 py-3 text-small text-primary">
          ✓ “{state.name}” 모임을 만들었어요
        </p>
      )}
    </form>
  );
}
