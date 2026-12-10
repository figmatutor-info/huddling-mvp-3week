"use client";

import { forgetThisDevice, type ReturningCheckState } from "./returning-actions";
import { ClosedMessage, InvalidLinkMessage } from "./check-card";
import { Notice, ResultScreen, primaryButton, textButton } from "../../_ui/ui";

// S6: 같은 브라우저로 다시 온 멤버. 이름 입력 없이 체크 버튼 하나.
// 이 내용은 CheckCard(카드 한 장) 안에 들어간다.
export function ReturningCheckForm({
  token,
  memberName,
  resultDesc,
  alreadyChecked,
  state,
  formAction,
  pending,
}: {
  token: string;
  memberName: string;
  resultDesc: string; // 예: "화요일 저녁 독서 모임 · 5회차"
  alreadyChecked: boolean;
  state: ReturningCheckState;
  formAction: (formData: FormData) => void;
  pending: boolean;
}) {
  const notMe = (
    // 같은 컴퓨터를 다른 사람이 쓰는 경우: 기억을 지우고 이름 입력으로 돌아간다
    <form action={forgetThisDevice}>
      <input type="hidden" name="token" value={token} />
      <button type="submit" className={textButton}>
        제가 아니에요
      </button>
    </form>
  );

  if (alreadyChecked || state.status === "already_checked") {
    return (
      <>
        <ResultScreen title="이미 출석 체크했어요" desc={resultDesc} />
        {notMe}
      </>
    );
  }

  if (state.status === "closed") return <ClosedMessage />;
  if (state.status === "invalid_link") return <InvalidLinkMessage />;

  return (
    <>
      <form action={formAction} className="flex flex-col gap-5">
        <input type="hidden" name="token" value={token} />
        <div className="flex flex-col gap-1 text-center">
          <p className="text-heading font-semibold">{memberName} 님</p>
          <p className="text-small text-text-muted">지난번 이름으로 체크해요</p>
        </div>
        {state.status === "unknown_member" && (
          <Notice kind="error">
            기억된 정보를 찾지 못했어요. 아래 &ldquo;제가 아니에요&rdquo;를 눌러 이름을 다시 넣어 주세요
          </Notice>
        )}
        {state.status === "error" && (
          <Notice kind="error">체크하지 못했어요. 잠시 뒤에 다시 시도해 주세요</Notice>
        )}
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "체크하는 중…" : "출석 체크"}
        </button>
      </form>
      {notMe}
    </>
  );
}
