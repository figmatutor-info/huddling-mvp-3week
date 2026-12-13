"use client";

import { useActionState, useRef } from "react";
import {
  Field,
  InputWithUnit,
  PlusIcon,
  PrimaryButton,
  SmallPrimaryButton,
  TextInput,
  Toast,
} from "@/app/_components/ui";
import { BottomSheet, SheetFooter } from "@/app/_components/ui-client";
import { createGroup, type CreateGroupState } from "./actions";

// 새 정기 모임 만들기 (design.md 5-14 바텀시트)
// "+ 새 모임" 버튼을 누르면 아래에서 시트가 올라온다. 모임 이름과 완주 기준(선택)을 넣는다.

const initialState: CreateGroupState = { status: "idle" };

export function CreateGroupSheet() {
  const sheetRef = useRef<HTMLDialogElement>(null);

  // 만들면 시트를 닫는다. 실패하면 시트를 연 채로 오류를 보여 준다
  const [state, formAction, pending] = useActionState(
    async (prev: CreateGroupState, formData: FormData) => {
      const result = await createGroup(prev, formData);
      if (result.status === "created") sheetRef.current?.close();
      return result;
    },
    initialState,
  );
  const error = state.status === "error" ? state.message : undefined;

  return (
    <>
      <SmallPrimaryButton icon={<PlusIcon />} aria-haspopup="dialog" onClick={() => sheetRef.current?.showModal()}>
        새 모임
      </SmallPrimaryButton>

      <BottomSheet ref={sheetRef} id="group-sheet" title="새 모임 만들기">
        <form action={formAction} className="flex flex-col gap-6">
          <Field id="name" label="모임 이름" error={error}>
            <TextInput
              // 만들고 나면 입력칸을 비운다
              key={state.status === "created" ? state.name : "form"}
              id="name"
              // 시트가 열리면 이름 칸부터 바로 쓸 수 있게 한다
              autoFocus
              name="name"
              type="text"
              maxLength={50}
              defaultValue={state.status === "error" ? state.name : ""}
              placeholder="예: 화요일 저녁 독서 모임"
              invalid={!!error}
            />
          </Field>
          <Field id="completionMin" label="완주 기준 (선택)" help="한 번만 하는 모임이거나 완주가 없는 모임이면 비워 두세요.">
            <InputWithUnit unit="회 이상 출석하면 완주">
              <TextInput
                key={state.status === "created" ? `${state.name}-min` : "form-min"}
                id="completionMin"
                name="completionMin"
                type="number"
                min={1}
                max={100}
                inputMode="numeric"
                defaultValue={state.status === "error" ? state.completionMin : ""}
                placeholder="3"
                width="short"
              />
            </InputWithUnit>
          </Field>
          <SheetFooter>
            <PrimaryButton type="submit" disabled={pending}>
              {pending ? "만드는 중…" : "모임 만들기"}
            </PrimaryButton>
          </SheetFooter>
        </form>
      </BottomSheet>

      {/* 결과 알림 (design.md 5-8) */}
      {state.status === "created" && <Toast key={state.name}>“{state.name}” 모임을 만들었어요</Toast>}
    </>
  );
}
