"use client";

import { useActionState } from "react";
import { Field, Notice, PrimaryButton, ResultHero, Steps, TextInput, TextLink } from "@/app/_components/ui";
import { sendLoginLink, type LoginState } from "./actions";

const initialState: LoginState = { status: "idle" };

export function LoginForm({ linkError }: { linkError: boolean }) {
  const [state, formAction, pending] = useActionState(
    sendLoginLink,
    initialState,
  );

  // 메일 보냄: 다음 할 일이 '메일함 열기'라서 토스트 대신 결과로 보여 준다 (design.md 5-8 [가정])
  if (state.status === "sent") {
    return (
      <>
        <ResultHero title="메일을 보냈어요" description={state.email} />
        <Steps
          items={[
            <>메일함에서 &ldquo;로그인 링크&rdquo; 메일을 열어요</>,
            <>이 브라우저에서 링크를 열어야 로그인돼요. 다른 브라우저가 열리면 링크 주소를 복사해 이 브라우저 주소창에 붙여 넣어 주세요</>,
          ]}
        />
        <TextLink href="/login">다른 이메일로 받기</TextLink>
      </>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-6">
      {/* 링크로 로그인하지 못하고 돌아온 경우 (app/auth/callback). 원인을 하나로 알 수 없어서 흔한 경우를 함께 알려 준다 */}
      {linkError && state.status === "idle" && (
        <Notice tone="error">
          로그인 링크를 쓸 수 없어요. 링크가 만료됐거나, 이미 쓴 링크이거나, 링크를 요청한 브라우저가 아닌
          곳에서 열었을 수 있어요. 이 브라우저에서 링크를 다시 받아 주세요.
        </Notice>
      )}
      <Field id="email" label="이메일" error={state.status === "error" ? state.message : undefined}>
        <TextInput
          id="email"
          name="email"
          type="text"
          inputMode="email"
          autoComplete="email"
          defaultValue={state.status === "error" ? state.email : ""}
          placeholder="you@example.com"
          invalid={state.status === "error"}
        />
      </Field>
      <PrimaryButton type="submit" disabled={pending}>
        {pending ? "보내는 중…" : "로그인 링크 받기"}
      </PrimaryButton>
    </form>
  );
}
