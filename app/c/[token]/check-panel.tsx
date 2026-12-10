"use client";

import { useActionState } from "react";
import { checkInNewMember, type CheckInState } from "./actions";
import { CheckInForm } from "./check-in-form";
import {
  checkInReturningMember,
  type ReturningCheckState,
} from "./returning-actions";
import { ReturningCheckForm } from "./returning-check-form";
import { CheckCard } from "./check-card";
import { ResultScreen } from "../../_ui/ui";

export type ReturningMember = {
  memberName: string;
  alreadyChecked: boolean;
};

// 체크 시간 안의 출석 체크 화면.
// 처음 온 멤버(S5)와 다시 온 멤버(S6)의 결과를 여기서 함께 들고 있다.
// 처음 체크하면 쿠키가 저장되면서 화면이 다시 그려지는데, 그때도
// "이미 출석 체크했어요"가 아니라 "출석 체크됐어요"가 남아 있게 하려는 것이다.
export function CheckPanel({
  token,
  groupName,
  sessionLabel,
  returning,
}: {
  token: string;
  groupName: string;
  sessionLabel: string; // 예: "2회차" (모임에는 기수가 없다, D3)
  returning: ReturningMember | null;
}) {
  const [newState, newAction, newPending] = useActionState<
    CheckInState,
    FormData
  >(checkInNewMember, { status: "idle" });
  const [returnState, returnAction, returnPending] = useActionState<
    ReturningCheckState,
    FormData
  >(checkInReturningMember, { status: "idle" });

  const title = `${sessionLabel} 출석 체크`;
  const resultDesc = `${groupName} · ${sessionLabel}`;

  // 체크 완료: 이것만 보여 준다(D11)
  if (newState.status === "checked" || returnState.status === "checked") {
    return (
      <CheckCard groupName={groupName} title={title}>
        <ResultScreen title="출석 체크됐어요" desc={resultDesc} />
      </CheckCard>
    );
  }

  return (
    <CheckCard groupName={groupName} title={title}>
      {returning ? (
        <ReturningCheckForm
          token={token}
          memberName={returning.memberName}
          resultDesc={resultDesc}
          alreadyChecked={returning.alreadyChecked}
          state={returnState}
          formAction={returnAction}
          pending={returnPending}
        />
      ) : (
        <CheckInForm
          token={token}
          state={newState}
          formAction={newAction}
          pending={newPending}
        />
      )}
    </CheckCard>
  );
}
