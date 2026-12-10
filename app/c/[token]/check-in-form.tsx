"use client";

import type { CheckInState } from "./actions";
import { ClosedMessage, InvalidLinkMessage } from "./check-card";
import { FieldError, Notice, focusRing, inputClass, primaryButton } from "../../_ui/ui";

// S5: 처음 온 멤버의 이름·기수 입력. 결과 상태는 CheckPanel이 들고 있다.
// 이 내용은 CheckCard(카드 한 장) 안에 들어간다.

const COHORTS = [1, 2, 3, 4, 5]; // 고를 수 있는 기수 (D12)

export function CheckInForm({
  token,
  state,
  formAction,
  pending,
}: {
  token: string;
  state: CheckInState;
  formAction: (formData: FormData) => void;
  pending: boolean;
}) {
  // 화면을 연 뒤에 체크 시간이 끝난 경우
  if (state.status === "closed") return <ClosedMessage />;
  if (state.status === "invalid_link") return <InvalidLinkMessage />;

  const previousName = "name" in state ? state.name : "";
  const previousCohort = "cohort" in state ? String(state.cohort) : "";

  const nameError =
    state.status === "duplicate_name"
      ? "같은 기수에 이미 있는 이름이에요. 구별할 수 있게 다른 이름을 넣어 주세요 (예: 김민수(디자인))"
      : state.status === "invalid_name"
        ? "이름을 1~20자로 넣어 주세요"
        : null;
  const cohortError = state.status === "invalid_cohort";

  return (
    <form
      // 결과가 올 때마다 새로 그려서, 오류가 나도 넣은 이름과 고른 기수가 그대로 남게 한다
      key={"at" in state ? state.at : 0}
      action={formAction}
      className="flex flex-col gap-5"
    >
      <input type="hidden" name="token" value={token} />

      <div className="flex flex-col gap-2">
        <label htmlFor="name" className="text-small font-semibold">
          이름
        </label>
        <input
          id="name"
          name="name"
          type="text"
          maxLength={20}
          autoComplete="name"
          defaultValue={previousName}
          placeholder="예: 김민수"
          aria-invalid={nameError ? true : undefined}
          aria-describedby={nameError ? "name-error" : "name-help"}
          className={inputClass(Boolean(nameError))}
        />
        {nameError ? (
          <FieldError id="name-error">{nameError}</FieldError>
        ) : (
          <p id="name-help" className="text-small text-text-muted">
            처음 한 번만 넣어요. 다음부터는 버튼만 누르면 돼요.
          </p>
        )}
      </div>

      {/* 기수 고르기 칩 (design.md 5-2): 선택됨 = 주색 옅은 바탕 + 주색 2px 테두리 + 주색 글자 */}
      <fieldset className="flex flex-col gap-2" aria-describedby={cohortError ? "cohort-error" : undefined}>
        <legend className="mb-2 text-small font-semibold">기수</legend>
        <div className="flex flex-wrap gap-2">
          {COHORTS.map((n) => (
            <label
              key={n}
              className={`inline-flex h-11 cursor-pointer items-center justify-center rounded-control border border-line-strong bg-card px-4 text-small text-text active:bg-card-pressed has-[:checked]:border-2 has-[:checked]:border-primary has-[:checked]:bg-primary-soft has-[:checked]:font-semibold has-[:checked]:text-primary has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-text ${focusRing}`}
            >
              <input
                type="radio"
                name="cohort"
                value={n}
                defaultChecked={previousCohort === String(n)}
                className="sr-only"
              />
              {n}기
            </label>
          ))}
        </div>
        {cohortError && <FieldError id="cohort-error">기수를 골라 주세요</FieldError>}
      </fieldset>

      {state.status === "error" && (
        <Notice kind="error">체크하지 못했어요. 잠시 뒤에 다시 시도해 주세요</Notice>
      )}

      <button type="submit" disabled={pending} className={primaryButton}>
        {pending ? "체크하는 중…" : "출석 체크"}
      </button>
    </form>
  );
}
