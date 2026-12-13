"use client";

import { BottomActions, ErrorText, MemberCard, Notice, PageHeader, PrimaryButton, TextButton } from "@/app/_components/ui";
import { forgetThisDevice, type ReturningCheckState } from "./returning-actions";

// S6: 같은 브라우저로 다시 온 멤버. 이름 입력 없이 체크 버튼 하나.
export function ReturningCheckForm({
  token,
  groupName,
  sessionLabel,
  memberName,
  alreadyChecked,
  state,
  formAction,
  pending,
}: {
  token: string;
  groupName: string;
  sessionLabel: string;
  memberName: string;
  alreadyChecked: boolean;
  state: ReturningCheckState;
  formAction: (formData: FormData) => void;
  pending: boolean;
}) {
  const header = <PageHeader eyebrow={groupName} title={`${sessionLabel} 출석 체크`} />;

  const notMe = (
    // 같은 컴퓨터를 다른 사람이 쓰는 경우: 기억을 지우고 이름 입력으로 돌아간다
    <form action={forgetThisDevice} className="flex flex-col">
      <input type="hidden" name="token" value={token} />
      <TextButton type="submit">제가 아니에요</TextButton>
    </form>
  );

  if (alreadyChecked || state.status === "already_checked") {
    return (
      <>
        {header}
        <Notice>{memberName} 님은 이미 출석 체크했어요</Notice>
        <BottomActions>{notMe}</BottomActions>
      </>
    );
  }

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

  return (
    <>
      {header}
      {/* 누구로 체크하는지 먼저 보여 준다 */}
      <MemberCard name={memberName} description="지난번 이름으로 체크해요" />
      <BottomActions>
        {state.status === "unknown_member" && (
          <ErrorText>기억된 정보를 찾지 못했어요. 아래 &ldquo;제가 아니에요&rdquo;를 눌러 이름을 다시 넣어 주세요.</ErrorText>
        )}
        {state.status === "error" && <ErrorText>체크하지 못했어요. 잠시 뒤에 다시 시도해 주세요.</ErrorText>}
        <form action={formAction} className="flex flex-col">
          <input type="hidden" name="token" value={token} />
          <PrimaryButton type="submit" disabled={pending}>
            {pending ? "체크하는 중…" : "출석 체크"}
          </PrimaryButton>
        </form>
        {notMe}
      </BottomActions>
    </>
  );
}
