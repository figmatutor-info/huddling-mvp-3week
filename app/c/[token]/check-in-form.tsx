"use client";

import { BottomActions, ChoiceChips, ErrorText, Field, Notice, PageHeader, PrimaryButton, TextInput } from "@/app/_components/ui";
import type { CheckInState } from "./actions";

// S5: 처음 온 멤버의 이름·기수 입력 화면. 결과 상태는 CheckPanel이 들고 있다.
// 순서: 모임 이름 → N회차 출석 체크 → 이름 → 기수 칩 → 출석 체크(핵심 버튼, 화면 아래) (design.md 6-4)

const COHORTS = [1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: `${n}기` })); // 고를 수 있는 기수 (D12)

export function CheckInForm({
  token,
  groupName,
  sessionLabel,
  state,
  formAction,
  pending,
}: {
  token: string;
  groupName: string;
  sessionLabel: string;
  state: CheckInState;
  formAction: (formData: FormData) => void;
  pending: boolean;
}) {
  const header = <PageHeader eyebrow={groupName} title={`${sessionLabel} 출석 체크`} />;

  // 화면을 연 뒤에 체크 시간이 끝난 경우
  if (state.status === "closed") {
    return (
      <>
        {header}
        <Notice>지금은 체크 시간이 아니에요</Notice>
      </>
    );
  }

  if (state.status === "invalid_link") {
    return (
      <>
        {header}
        <Notice tone="error">없는 출석 링크예요</Notice>
      </>
    );
  }

  const previousName = "name" in state ? state.name : "";
  const previousCohort = "cohort" in state ? String(state.cohort) : "";

  const nameError =
    state.status === "duplicate_name"
      ? "같은 기수에 이미 있는 이름이에요. 구별할 수 있게 다른 이름을 넣어 주세요 (예: 김민수(디자인))"
      : state.status === "invalid_name"
        ? "이름을 1~20자로 넣어 주세요"
        : undefined;

  return (
    <form action={formAction} className="flex flex-1 flex-col gap-6">
      {header}
      <input type="hidden" name="token" value={token} />
      <Field id="name" label="이름" help="처음 한 번만 넣어요. 다음부터는 버튼만 누르면 돼요." error={nameError}>
        <TextInput
          id="name"
          name="name"
          type="text"
          maxLength={20}
          autoComplete="name"
          defaultValue={previousName}
          placeholder="예: 김민수"
          invalid={!!nameError}
        />
      </Field>
      <ChoiceChips
        // 결과가 올 때마다 새로 그려서, 오류가 나도 고른 기수가 그대로 남게 한다
        key={"at" in state ? state.at : 0}
        name="cohort"
        legend="기수"
        options={COHORTS}
        defaultValue={previousCohort}
        error={state.status === "invalid_cohort" ? "기수를 골라 주세요" : undefined}
      />
      <BottomActions>
        {state.status === "error" && <ErrorText>체크하지 못했어요. 잠시 뒤에 다시 시도해 주세요.</ErrorText>}
        <PrimaryButton type="submit" disabled={pending}>
          {pending ? "체크하는 중…" : "출석 체크"}
        </PrimaryButton>
      </BottomActions>
    </form>
  );
}
