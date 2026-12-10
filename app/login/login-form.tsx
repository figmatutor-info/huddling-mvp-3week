"use client";

import { useActionState, useState } from "react";
import { sendLoginLink, type LoginState } from "./actions";
import {
  FieldError,
  Notice,
  ResultScreen,
  inputClass,
  primaryButton,
  textButton,
} from "../_ui/ui";

const initialState: LoginState = { status: "idle" };

// "다른 이메일로 받기"를 누르면 폼을 새로 그려서 처음 상태로 돌린다
export function LoginCard({ linkError }: { linkError: boolean }) {
  const [round, setRound] = useState(0);
  return (
    <LoginForm
      key={round}
      linkError={linkError && round === 0}
      onReset={() => setRound((r) => r + 1)}
    />
  );
}

function LoginForm({ linkError, onReset }: { linkError: boolean; onReset: () => void }) {
  const [state, formAction, pending] = useActionState(sendLoginLink, initialState);

  if (state.status === "sent") {
    return (
      <>
        <ResultScreen title="메일을 보냈어요" desc={`${state.email} 메일함을 확인해 주세요`} />
        <button type="button" onClick={onReset} className={textButton}>
          다른 이메일로 받기
        </button>
      </>
    );
  }

  const error = state.status === "error";

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {linkError && state.status === "idle" && (
        <Notice kind="error">링크가 만료됐어요. 이메일을 다시 넣어 주세요</Notice>
      )}
      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="text-small font-semibold">
          이메일
        </label>
        <input
          id="email"
          name="email"
          type="text"
          inputMode="email"
          autoComplete="email"
          defaultValue={error ? state.email : ""}
          placeholder="you@example.com"
          aria-invalid={error || undefined}
          aria-describedby={error ? "email-error" : undefined}
          className={inputClass(error)}
        />
        {error && <FieldError id="email-error">{state.message}</FieldError>}
      </div>
      <button type="submit" disabled={pending} className={primaryButton}>
        {pending ? "보내는 중…" : "로그인 링크 받기"}
      </button>
    </form>
  );
}
