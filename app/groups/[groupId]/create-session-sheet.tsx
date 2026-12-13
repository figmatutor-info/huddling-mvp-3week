"use client";

import { useActionState, useRef, useState } from "react";
import {
  ErrorText,
  PickedSummary,
  Reveal,
  PlusIcon,
  PrimaryButton,
  SmallPrimaryButton,
  SubSection,
  Toast,
} from "@/app/_components/ui";
import {
  BottomSheet,
  Calendar,
  SheetFooter,
  TimeWheel,
  formatDay,
  ymd,
} from "@/app/_components/ui-client";
import { createSession, type CreateSessionState } from "./actions";

// 다음 회차 만들기 (design.md 5-14 바텀시트)
// "+ 다음 회차" 버튼을 누르면 아래에서 시트가 올라온다. 달력에서 날짜를 누르고, 그 아래 휠을 돌려 시각을 고른다.
// 모양은 모두 공용 부품이고, 이 파일은 고른 값과 저장만 맡는다.

// "2026-12-15" + 7 → "2026-12-22"
function addDays(date: string, days: number) {
  const [y, m, d] = date.split("-").map(Number);
  const next = new Date(Date.UTC(y, m - 1, d + days));
  return ymd(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate());
}

const initialState: CreateSessionState = { status: "idle" };

export function CreateSessionSheet({
  groupId,
  nextNumber,
  defaultDate,
  defaultTime,
  today,
}: {
  groupId: string;
  nextNumber: number;
  defaultDate: string; // "YYYY-MM-DD", 한국 날짜
  defaultTime: string; // "HH:MM"
  today: string;
}) {
  const sheetRef = useRef<HTMLDialogElement>(null);
  const [date, setDate] = useState(defaultDate);
  const [hour, setHour] = useState(defaultTime.slice(0, 2));
  const [minute, setMinute] = useState(defaultTime.slice(3, 5));
  // 휠은 시트가 열려 보일 때 그려야 고른 값 위치로 굴려 둘 수 있다
  const [open, setOpen] = useState(false);
  // 날짜를 고르면 달력을 2주로 접고, 아래에 시작 시각 휠을 펼친다 (날짜 → 시각 순서로 고르게)
  const [dateChosen, setDateChosen] = useState(false);

  const [createdLabel, setCreatedLabel] = useState("");

  // 회차를 만들면 시트를 닫고, 다음에 열 때는 1주 뒤 날짜가 골라져 있게 한다.
  // 실패하면 시트를 연 채로 오류를 보여 준다
  const [state, formAction, pending] = useActionState(
    async (prev: CreateSessionState, formData: FormData) => {
      const result = await createSession(prev, formData);
      if (result.status === "created") {
        sheetRef.current?.close();
        setCreatedLabel(`${nextNumber}회차`);
        setDate(addDays(String(formData.get("date")), 7));
      }
      return result;
    },
    initialState,
  );

  return (
    <>
      <SmallPrimaryButton
        icon={<PlusIcon />}
        aria-haspopup="dialog"
        onClick={() => {
          sheetRef.current?.showModal();
          setOpen(true);
        }}
      >
        다음 회차
      </SmallPrimaryButton>

      <BottomSheet
        ref={sheetRef}
        id="session-sheet"
        title={`${nextNumber}회차 만들기`}
        onClose={() => {
          setOpen(false);
          setDateChosen(false);
        }}
      >
        <form action={formAction} className="flex flex-col gap-4">
          <input type="hidden" name="groupId" value={groupId} />
          <input type="hidden" name="date" value={date} />
          <input type="hidden" name="time" value={`${hour}:${minute}`} />

          {/* 날짜와 시각은 한 묶음: 시각이 접혀 있을 때 빈 간격이 남지 않게 간격을 안에서 준다 */}
          <div className="flex flex-col">
            <SubSection title="날짜">
              <Calendar
                value={date}
                today={today}
                onChange={(d) => {
                  setDate(d);
                  setDateChosen(true);
                }}
                collapsed={dateChosen}
                onExpand={() => setDateChosen(false)}
              />
            </SubSection>

            {/* 날짜를 고른 뒤에 펼쳐진다 */}
            <Reveal open={dateChosen}>
              <div className="pt-4">
                <SubSection
                  title="시작 시각"
                  note="한국 시간 · 30분 전부터 3시간 뒤까지 체크"
                >
                  {open && (
                    <TimeWheel
                      hour={hour}
                      minute={minute}
                      onHourChange={setHour}
                      onMinuteChange={setMinute}
                    />
                  )}
                </SubSection>
              </div>
            </Reveal>
          </div>

          {/* 고른 값 한 줄 요약 + 만들기 */}
          <SheetFooter>
            {/* 시각이 접혀 있을 때만 고른 값 한 줄을 보여 준다 (펼쳐지면 달력·휠에 이미 보이므로 빼서 높이를 아낀다) */}
            <Reveal open={!dateChosen}>
              <PickedSummary>
                {formatDay(date)} {hour}:{minute}
              </PickedSummary>
            </Reveal>
            {state.status === "error" && <ErrorText>{state.message}</ErrorText>}
            <PrimaryButton type="submit" disabled={pending}>
              {pending ? "만드는 중…" : `${nextNumber}회차 만들기`}
            </PrimaryButton>
          </SheetFooter>
        </form>
      </BottomSheet>

      {/* 결과 알림 (design.md 5-8) */}
      {state.status === "created" && (
        <Toast key={state.at}>{createdLabel}를 만들었어요</Toast>
      )}
    </>
  );
}
