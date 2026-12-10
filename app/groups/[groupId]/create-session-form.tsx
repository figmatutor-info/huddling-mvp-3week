"use client";

import { useActionState } from "react";
import { createSession, type CreateSessionState } from "./actions";
import { Notice, inputClass, primaryButton } from "../../_ui/ui";

const initialState: CreateSessionState = { status: "idle" };

export function CreateSessionForm({
  groupId,
  nextNumber,
}: {
  groupId: string;
  nextNumber: number; // 다음에 만들어질 회차 번호 (버튼 글자용)
}) {
  const [state, formAction, pending] = useActionState(createSession, initialState);
  const error = state.status === "error";

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="groupId" value={groupId} />
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2">
          <label htmlFor="date" className="text-small font-semibold">
            날짜
          </label>
          <input
            id="date"
            name="date"
            type="date"
            required
            defaultValue={error ? state.date : ""}
            className={inputClass(false)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="time" className="text-small font-semibold">
            시작 시각 (한국 시간)
          </label>
          <input
            id="time"
            name="time"
            type="time"
            required
            defaultValue={error ? state.time : ""}
            className={inputClass(false)}
          />
        </div>
      </div>
      {error && <Notice kind="error">{state.message}</Notice>}
      {state.status === "created" && (
        <Notice kind="done">{state.at} 회차를 만들었어요</Notice>
      )}
      <button type="submit" disabled={pending} className={primaryButton}>
        {pending ? "만드는 중…" : `${nextNumber}회차 만들기`}
      </button>
    </form>
  );
}
