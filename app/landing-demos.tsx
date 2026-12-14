"use client";

// 랜딩 장면 3개: 휴대폰 틀 안에서 마우스 커서가 실제로 조작하는 흐름이 저절로 반복된다 (design.md 6-5).
// - 휴대폰은 위 2/3만 보이고 아래는 틀 밖으로 잘린다. 화면 안은 실제 크기(375×812)로 그리고 줄여서 넣는다.
// - 화면에 보일 때만 돈다(안 보이면 멈춘다).
// - 움직임 줄이기 설정이 켜져 있으면 움직이지 않고, 끝난 모습만 보여 준다.
// - 화면들은 같은 칸에 겹쳐 두고 보이기만 바꾼다. 그래서 장면이 바뀌어도 높이가 그대로라 흔들리지 않는다.

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react";
import {
  AttendanceTable,
  ChipGroup,
  CloseIcon,
  CopyField,
  CopyIcon,
  Field,
  LabeledSection,
  MemberCard,
  Muted,
  Notice,
  PageHeader,
  PickedSummary,
  PlusIcon,
  PrimaryButton,
  ResultHero,
  SegmentedControl,
  SessionList,
  SmallPrimaryButton,
  Stat,
  StatGrid,
  SubSection,
  Subtitle,
  TextButton,
  TextInput,
  Title,
  Toast,
  type AttendanceRow,
} from "./_components/ui";
import { Calendar } from "./_components/ui-client";

// ══════════════════════════════════════════════════════
// 공통: 움직임 줄이기, 단계 반복, 커서, 휴대폰 틀
// ══════════════════════════════════════════════════════

// ── 움직임 줄이기 설정 읽기 ──
const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";
function subscribeReduce(onChange: () => void) {
  const m = window.matchMedia(REDUCE_QUERY);
  m.addEventListener("change", onChange);
  return () => m.removeEventListener("change", onChange);
}
function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReduce,
    () => window.matchMedia(REDUCE_QUERY).matches,
    () => false,
  );
}

// ── 단계 반복: durations[i] 밀리초 뒤에 다음 단계로, 마지막 다음은 처음으로 ──
// 움직임 줄이기면 끝 단계(finalPhase)에 멈춰 있는다
function useDemoLoop(durations: number[], finalPhase: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [phase, setPhase] = useState(0);
  const reduced = useReducedMotion();

  // 화면에 보일 때만 돌린다
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || reduced) return;
    const t = setTimeout(() => setPhase((p) => (p + 1) % durations.length), durations[phase]);
    return () => clearTimeout(t);
  }, [visible, reduced, phase, durations]);

  return { ref, phase: reduced ? finalPhase : phase, reduced };
}

// ── 마우스 커서 ──
// target이 있으면 그 요소(pick이 있으면 그 안에서 pick에 맞는 요소) 가운데로 0.7초 동안 움직이고,
// 없으면 오른쪽 아래 구석에서 쉰다. 위치는 상태 대신 요소의 style을 바로 바꾼다
type CursorTarget = { ref: RefObject<HTMLElement | null>; pick?: string } | null;

function DemoCursor({
  area,
  target,
  pressing,
  hidden,
}: {
  area: RefObject<HTMLDivElement | null>;
  target: CursorTarget;
  pressing: boolean;
  hidden: boolean;
}) {
  const cursor = useRef<HTMLSpanElement>(null);
  // 휴대폰 폭(PC/휴대폰)이 바뀌면 다시 그려서 아래에서 위치를 다시 잰다
  usePhoneWidth();

  useEffect(() => {
    const box = area.current;
    const el = cursor.current;
    if (!box || !el) return;
    const b = box.getBoundingClientRect();
    let x = b.width - 44;
    let y = b.height - 44;
    const base = target?.ref.current;
    const t = base && target?.pick ? base.querySelector(target.pick) : base;
    if (t) {
      const r = t.getBoundingClientRect();
      x = r.left - b.left + r.width / 2 - 4;
      y = r.top - b.top + r.height / 2 - 2;
    }
    el.style.translate = `${x}px ${y}px`;
  });

  return (
    <span
      ref={cursor}
      aria-hidden
      className={`pointer-events-none absolute top-0 left-0 z-10 transition-[translate,opacity] duration-700 ease-in-out ${hidden ? "opacity-0" : "opacity-100"}`}
    >
      {/* 누르는 순간 작아졌다 돌아온다 */}
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        className={`origin-top-left transition-transform duration-150 ${pressing ? "scale-75" : "scale-100"}`}
      >
        <path
          d="M5 3l14 8.2-6.2 1.4L9.6 19 5 3z"
          className="fill-(--c-text) stroke-(--c-bg)"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

// ── 휴대폰 틀 ──
const PHONE_W = 240; // 휴대폰 폭 기본값 (design.md 4-4 phone). 실제 값은 globals.css --phone-w를 읽는다
const PHONE_LINE = 3; // 휴대폰 테두리 굵기
const SCREEN_W = 375; // 화면 안 실제 폭
const SCREEN_H = 812; // 화면 안 실제 높이
const PANEL_TOP = 20; // 틀 위 여백

// 휴대폰 폭에 따라 줄이는 비율·휴대폰 높이·보이는 높이(위 2/3)를 계산한다
function phoneSize(phoneW: number) {
  const scale = (phoneW - PHONE_LINE * 2) / SCREEN_W;
  const phoneH = SCREEN_H * scale + PHONE_LINE * 2;
  return { scale, phoneH, shownH: Math.round(phoneH * (2 / 3)) };
}
// 화면 안에서 보이는 높이(실제 크기). 토스트를 보이는 아래쪽에 띄울 때 쓴다
// 휴대폰 폭이 바뀌어도 화면 안 기준으로는 거의 같아서(1px 안쪽 차이) 기본 폭으로 계산한다
const SHOWN_SCREEN_H = (phoneSize(PHONE_W).shownH - PHONE_LINE) / phoneSize(PHONE_W).scale;

// 지금 휴대폰 폭: globals.css의 --phone-w (휴대폰 240, PC 1024 이상 300). 화면 폭이 1024를 넘나들면 다시 읽는다
const WIDE_QUERY = "(min-width: 64rem)";
function subscribeWide(onChange: () => void) {
  const mq = window.matchMedia(WIDE_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
function usePhoneWidth() {
  return useSyncExternalStore(
    subscribeWide,
    () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--phone-w")) || PHONE_W,
    () => PHONE_W,
  );
}

// surface 틀 + 어디서 보는 화면인지 한 줄 + 휴대폰(text 테두리, 둥근 모서리, 위 2/3만 보임)
// children = 화면 안(실제 크기), cursor = 틀 위에 그리는 커서
function PhoneFrame({
  label,
  area,
  cursor,
  children,
}: {
  label: string;
  area: RefObject<HTMLDivElement | null>;
  cursor: ReactNode;
  children: ReactNode;
}) {
  const phoneW = usePhoneWidth();
  const { scale, phoneH, shownH } = phoneSize(phoneW);
  return (
    <figure className="flex flex-col rounded-[8px] bg-(--c-surface)">
      <figcaption className="px-3.5 pt-2 text-[12px] text-(--c-muted)">{label}</figcaption>
      {/* 진짜 화면이 아니므로 누르거나 키보드로 갈 수 없게 막는다(inert) */}
      <div ref={area} inert className="relative overflow-hidden" style={{ height: shownH + PANEL_TOP }}>
        <div
          className="absolute left-1/2 -translate-x-1/2 overflow-hidden rounded-[36px] border-(--c-text) bg-(--c-bg)"
          style={{ top: PANEL_TOP, width: phoneW, height: phoneH, borderWidth: PHONE_LINE }}
        >
          <div
            className="relative origin-top-left overflow-hidden"
            style={{ width: SCREEN_W, height: SCREEN_H, transform: `scale(${scale})` }}
          >
            {/* 위 가운데 카메라 자리 */}
            <span aria-hidden className="absolute top-3 left-1/2 z-20 h-7 w-28 -translate-x-1/2 rounded-full bg-(--c-text)" />
            {children}
          </div>
        </div>
        {cursor}
      </div>
    </figure>
  );
}

// 화면 칸: 화면들을 같은 칸에 겹쳐 둔다. 위는 카메라 자리만큼 비운다
function Screens({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-[minmax(0,1fr)] px-5 pt-16">{children}</div>;
}

// 같은 칸에 겹쳐 두고 보이기만 바꾸는 화면 한 장
function Layer({ show, children }: { show: boolean; children: ReactNode }) {
  return (
    <div
      aria-hidden={!show}
      className={`col-start-1 row-start-1 flex flex-col gap-6 transition-opacity duration-300 motion-reduce:transition-none ${show ? "opacity-100" : "opacity-0"}`}
    >
      {children}
    </div>
  );
}

// 토스트: 실제로는 화면 맨 아래(5-8)지만 휴대폰 아래 1/3이 잘리므로 보이는 아래쪽에 띄운다
function PhoneToast({ text }: { text?: string }) {
  return (
    <div
      className={`absolute inset-x-5 z-10 transition-opacity duration-300 ${text ? "opacity-100" : "opacity-0"}`}
      style={{ top: SHOWN_SCREEN_H - 24 - 48 }}
    >
      <Toast inline>{text ?? " "}</Toast>
    </div>
  );
}

// 누르는 순간 살짝 작아진다 (핵심 버튼 눌림 98%와 같은 느낌)
function Press({ refTo, on, children }: { refTo: RefObject<HTMLDivElement | null>; on?: boolean; children: ReactNode }) {
  return (
    <div ref={refTo} className={`transition-transform duration-150 ${on ? "scale-[0.97]" : "scale-100"}`}>
      {children}
    </div>
  );
}

// 바텀시트 모양 (design.md 5-14): 뒤를 text 40%로 덮고, 아래에서 올라온다. top = 시트 윗변 위치(실제 크기)
// 실제로는 핵심 버튼이 시트 맨 아래에 붙지만, 잘리지 않게 내용 바로 아래에 둔다
function FakeSheet({ open, top, title, children }: { open: boolean; top: number; title: string; children: ReactNode }) {
  return (
    <>
      <div className={`absolute inset-0 bg-(--c-text)/40 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} />
      <div
        className={`absolute inset-x-0 bottom-0 flex flex-col gap-4 rounded-t-[8px] bg-(--c-bg) px-5 pb-6 transition-transform duration-300 ease-out ${
          open ? "translate-y-0" : "translate-y-full"
        }`}
        style={{ top }}
      >
        <div className="flex flex-col items-center gap-2 pt-2">
          <span className="h-1 w-9 rounded-full bg-(--c-surfacePressed)" />
          <div className="flex w-full items-center justify-between">
            <Subtitle>{title}</Subtitle>
            <span className="text-(--c-muted)">
              <CloseIcon />
            </span>
          </div>
        </div>
        {children}
      </div>
    </>
  );
}

// 시간이 지났음을 알리는 화면 (예: 일주일 뒤): 화면 전체를 흰 바탕으로 덮고 가운데에 검정 띠를 잠깐 보여 준다
function TimeSkip({ show, children }: { show: boolean; children: ReactNode }) {
  return (
    <div
      className={`absolute inset-0 z-10 flex justify-center bg-(--c-bg) pt-[220px] transition-opacity duration-300 ${show ? "opacity-100" : "opacity-0"}`}
    >
      <span className="h-fit rounded-[6px] bg-(--c-text) px-4 py-2 text-[18px] font-semibold text-(--c-bg)">{children}</span>
    </div>
  );
}

function noop() {}

const GROUP_NAME = "화요일 저녁 독서 모임";
const CHECK_URL = "huddling-mvp-3week.vercel.app/c/tue-book";

// ══════════════════════════════════════════════════════
// ① 운영자: 모임 만들기 → 회차 만들기 → 링크 복사 → 토스트
// ══════════════════════════════════════════════════════
type LinkTarget = "rest" | "newGroup" | "name" | "createGroup" | "newSession" | "createSession" | "copy";
type LinkStep = {
  ms: number;
  screen: "list" | "group0" | "group1";
  sheet?: "group" | "session";
  typed?: number; // 모임 이름을 몇 글자까지 쳤는지
  target: LinkTarget;
  press?: boolean;
  toast?: string;
};

const LINK_TIMELINE: LinkStep[] = [
  { ms: 700, screen: "list", target: "rest" },
  { ms: 800, screen: "list", target: "newGroup" },
  { ms: 220, screen: "list", target: "newGroup", press: true },
  { ms: 700, screen: "list", sheet: "group", typed: 0, target: "name" },
  // 이름 입력: 한 번에 한 글자씩
  ...Array.from({ length: GROUP_NAME.length }, (_, i): LinkStep => ({
    ms: 90,
    screen: "list",
    sheet: "group",
    typed: i + 1,
    target: "name",
  })),
  { ms: 800, screen: "list", sheet: "group", typed: GROUP_NAME.length, target: "createGroup" },
  { ms: 220, screen: "list", sheet: "group", typed: GROUP_NAME.length, target: "createGroup", press: true },
  { ms: 1000, screen: "group0", target: "newSession", toast: "모임을 만들었어요" },
  { ms: 220, screen: "group0", target: "newSession", press: true },
  { ms: 900, screen: "group0", sheet: "session", target: "createSession" },
  { ms: 220, screen: "group0", sheet: "session", target: "createSession", press: true },
  { ms: 1000, screen: "group1", target: "copy", toast: "1회차를 만들었어요" },
  { ms: 220, screen: "group1", target: "copy", press: true },
  { ms: 2200, screen: "group1", target: "copy", toast: "링크를 복사했어요" },
];
const LINK_MS = LINK_TIMELINE.map((s) => s.ms);

export function PhoneLinkDemo({ label }: { label: string }) {
  const { ref, phase, reduced } = useDemoLoop(LINK_MS, LINK_TIMELINE.length - 1);
  const step = LINK_TIMELINE[phase];

  // 커서가 갈 곳들
  const newGroupRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const createGroupRef = useRef<HTMLDivElement>(null);
  const newSessionRef = useRef<HTMLDivElement>(null);
  const createSessionRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const targetRef =
    step.target === "newGroup" ? newGroupRef
    : step.target === "name" ? nameRef
    : step.target === "createGroup" ? createGroupRef
    : step.target === "newSession" ? newSessionRef
    : step.target === "createSession" ? createSessionRef
    : step.target === "copy" ? copyRef
    : null;
  const pressed = (t: LinkTarget) => step.press && step.target === t;

  return (
    <PhoneFrame
      label={label}
      area={ref}
      cursor={<DemoCursor area={ref} target={targetRef && { ref: targetRef }} pressing={!!step.press} hidden={reduced} />}
    >
      <Screens>
        <Layer show={step.screen === "list"}>
          <Title>내 정기 모임</Title>
          <LabeledSection
            label="모임 0개"
            action={
              <Press refTo={newGroupRef} on={pressed("newGroup")}>
                <SmallPrimaryButton icon={<PlusIcon />} onClick={noop}>
                  새 모임
                </SmallPrimaryButton>
              </Press>
            }
          >
            <Notice>진행 중인 모임이 없어요. 오른쪽 위 버튼으로 새 모임을 만들어 보세요</Notice>
          </LabeledSection>
        </Layer>
        <Layer show={step.screen !== "list"}>
          <div className="flex flex-col gap-1">
            <Muted>내 정기 모임</Muted>
            <Title>{GROUP_NAME}</Title>
          </div>
          <LabeledSection label="출석 링크 · 매주 같은 링크예요">
            <CopyField value={CHECK_URL}>
              <div
                ref={copyRef}
                className={`flex size-12 shrink-0 items-center justify-center rounded-[6px] transition-colors ${
                  pressed("copy") ? "bg-(--c-surfacePressed)" : "bg-(--c-surface)"
                }`}
              >
                <CopyIcon />
              </div>
            </CopyField>
          </LabeledSection>
          <LabeledSection
            label={`회차 ${step.screen === "group1" ? 1 : 0}개`}
            action={
              <Press refTo={newSessionRef} on={pressed("newSession")}>
                <SmallPrimaryButton icon={<PlusIcon />} onClick={noop}>
                  다음 회차
                </SmallPrimaryButton>
              </Press>
            }
          >
            {step.screen === "group1" ? (
              <SessionList
                sessions={[{ id: "1", number: 1, when: "12월 15일 (화) 20:30", window: "20:00~23:30", status: "upcoming" }]}
              />
            ) : (
              <Notice>아직 회차가 없어요. 오른쪽 위 버튼으로 첫 회차를 만들어 주세요.</Notice>
            )}
          </LabeledSection>
        </Layer>
      </Screens>

      {/* 새 모임 시트 */}
      <FakeSheet open={step.sheet === "group"} top={250} title="새 모임 만들기">
        <div ref={nameRef}>
          <Field id="demo-name" label="모임 이름">
            <TextInput id="demo-name" readOnly value={GROUP_NAME.slice(0, step.typed ?? 0)} placeholder="예: 화요일 저녁 독서 모임" />
          </Field>
        </div>
        <Press refTo={createGroupRef} on={pressed("createGroup")}>
          <PrimaryButton>모임 만들기</PrimaryButton>
        </Press>
      </FakeSheet>

      {/* 회차 시트 */}
      <FakeSheet open={step.sheet === "session"} top={170} title="1회차 만들기">
        <SubSection title="날짜">
          <Calendar value="2026-12-15" today="2026-12-14" onChange={noop} collapsed />
        </SubSection>
        <PickedSummary>12월 15일 (화) 20:30</PickedSummary>
        <Press refTo={createSessionRef} on={pressed("createSession")}>
          <PrimaryButton>1회차 만들기</PrimaryButton>
        </Press>
      </FakeSheet>

      <PhoneToast text={step.toast} />
    </PhoneFrame>
  );
}

// ══════════════════════════════════════════════════════
// ② 멤버: 처음 체크(이름·기수) → ✓ → 일주일 뒤 → 버튼만 눌러 체크 → ✓
// 실제 화면은 출석 체크 버튼이 화면 맨 아래지만, 잘리지 않게 내용 바로 아래에 둔다
// ══════════════════════════════════════════════════════
const MEMBER_NAME = "김민수";
type CheckTarget = "rest" | "name" | "chip" | "submit";
type CheckStep = {
  ms: number;
  screen: "first" | "firstDone" | "next" | "nextDone";
  typed?: number;
  chip?: boolean; // 2기를 골랐는지
  target: CheckTarget;
  press?: boolean;
  pending?: boolean;
  skip?: boolean; // "일주일 뒤" 띠
};

const CHECK_TIMELINE: CheckStep[] = [
  { ms: 700, screen: "first", typed: 0, target: "rest" },
  { ms: 700, screen: "first", typed: 0, target: "name" },
  ...Array.from({ length: MEMBER_NAME.length }, (_, i): CheckStep => ({
    ms: 160,
    screen: "first",
    typed: i + 1,
    target: "name",
  })),
  { ms: 700, screen: "first", typed: 3, target: "chip" },
  { ms: 220, screen: "first", typed: 3, chip: true, target: "chip", press: true },
  { ms: 700, screen: "first", typed: 3, chip: true, target: "submit" },
  { ms: 600, screen: "first", typed: 3, chip: true, target: "submit", press: true, pending: true },
  { ms: 1600, screen: "firstDone", target: "rest" },
  { ms: 1300, screen: "next", target: "rest", skip: true },
  { ms: 800, screen: "next", target: "submit" },
  { ms: 600, screen: "next", target: "submit", press: true, pending: true },
  { ms: 2200, screen: "nextDone", target: "rest" },
];
const CHECK_MS = CHECK_TIMELINE.map((s) => s.ms);

export function PhoneCheckDemo({ label }: { label: string }) {
  const { ref, phase, reduced } = useDemoLoop(CHECK_MS, CHECK_TIMELINE.length - 1);
  const step = CHECK_TIMELINE[phase];

  const nameRef = useRef<HTMLDivElement>(null);
  const chipsRef = useRef<HTMLDivElement>(null);
  const firstSubmitRef = useRef<HTMLDivElement>(null);
  const nextSubmitRef = useRef<HTMLDivElement>(null);
  const target: CursorTarget =
    step.target === "name" ? { ref: nameRef }
    : step.target === "chip" ? { ref: chipsRef, pick: ":scope > div > :nth-child(2)" }
    : step.target === "submit" ? { ref: step.screen === "first" ? firstSubmitRef : nextSubmitRef }
    : null;
  const done = step.screen === "firstDone" || step.screen === "nextDone";
  // 다음 화면으로 넘어가며 흐려지는 동안에도 입력한 값·처리 중 모습이 그대로 남게 한다
  const typed = step.screen === "first" ? (step.typed ?? 0) : MEMBER_NAME.length;
  const chip = step.screen === "first" ? !!step.chip : true;
  const firstPending = step.screen === "first" ? !!step.pending : true;
  const nextPending = step.screen === "next" ? !!step.pending : step.screen === "nextDone";

  return (
    <PhoneFrame
      label={label}
      area={ref}
      cursor={<DemoCursor area={ref} target={target} pressing={!!step.press} hidden={reduced || done} />}
    >
      <Screens>
        {/* 처음 온 멤버: 이름 + 기수 */}
        <Layer show={step.screen === "first"}>
          <PageHeader eyebrow={GROUP_NAME} title="3회차 출석 체크" />
          <div ref={nameRef}>
            <Field id="demo-member" label="이름" help="처음 한 번만 넣어요. 다음부터는 버튼만 누르면 돼요.">
              <TextInput id="demo-member" readOnly value={MEMBER_NAME.slice(0, typed)} placeholder="예: 김민수" />
            </Field>
          </div>
          <div ref={chipsRef} className="flex flex-col gap-2">
            <p className="text-[14px] font-semibold">기수</p>
            <ChipGroup items={["1기", "2기", "3기", "4기", "5기"]} selected={chip ? "2기" : ""} />
          </div>
          <Press refTo={firstSubmitRef} on={step.press && step.screen === "first" && step.target === "submit"}>
            <PrimaryButton disabled={firstPending}>
              {firstPending ? "체크하는 중…" : "출석 체크"}
            </PrimaryButton>
          </Press>
        </Layer>
        <Layer show={step.screen === "firstDone"}>
          <ResultHero title="출석 체크됐어요" description={`${GROUP_NAME} · 3회차`} />
        </Layer>

        {/* 다음 주: 기억된 이름으로 버튼만 */}
        <Layer show={step.screen === "next"}>
          <PageHeader eyebrow={GROUP_NAME} title="4회차 출석 체크" />
          <MemberCard name={MEMBER_NAME} description="지난번 이름으로 체크해요" />
          <div className="flex flex-col gap-2">
            <Press refTo={nextSubmitRef} on={step.press && step.screen === "next"}>
              <PrimaryButton disabled={nextPending}>
                {nextPending ? "체크하는 중…" : "출석 체크"}
              </PrimaryButton>
            </Press>
            <TextButton>제가 아니에요</TextButton>
          </div>
        </Layer>
        <Layer show={step.screen === "nextDone"}>
          <ResultHero title="출석 체크됐어요" description={`${GROUP_NAME} · 4회차`} />
        </Layer>
      </Screens>

      <TimeSkip show={!!step.skip}>일주일 뒤</TimeSkip>
    </PhoneFrame>
  );
}

// ══════════════════════════════════════════════════════
// ③ 운영자: 회차 정보 → "출석 현황" 칸 누름 → 숫자 요약 + 출석 표 → 완주 배지를 가리킴
// ══════════════════════════════════════════════════════
type StatusTarget = "rest" | "tab" | "badge";
type StatusStep = { ms: number; screen: "sessions" | "attendance"; target: StatusTarget; press?: boolean };

const STATUS_TIMELINE: StatusStep[] = [
  { ms: 800, screen: "sessions", target: "rest" },
  { ms: 800, screen: "sessions", target: "tab" },
  { ms: 220, screen: "sessions", target: "tab", press: true },
  { ms: 1200, screen: "attendance", target: "tab" },
  { ms: 2600, screen: "attendance", target: "badge" },
];
const STATUS_MS = STATUS_TIMELINE.map((s) => s.ms);

// 예시 기록 (가짜). 2회 이상 = 완주
const SAMPLE_ROWS: AttendanceRow[] = [
  { id: "a", name: "민수", cohort: 2, marks: [true, true, true], count: 3, completed: true },
  { id: "b", name: "지은", cohort: 1, marks: [true, false, true], count: 2, completed: true },
  { id: "c", name: "현우", cohort: 3, marks: [false, false, true], count: 1, completed: false },
];
const TABS = [
  { href: "#sessions", label: "회차 정보" },
  { href: "#attendance", label: "출석 현황" },
];

export function PhoneStatusDemo({ label }: { label: string }) {
  const { ref, phase, reduced } = useDemoLoop(STATUS_MS, STATUS_TIMELINE.length - 1);
  const step = STATUS_TIMELINE[phase];

  const tabsRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const target: CursorTarget =
    step.target === "tab" ? { ref: tabsRef, pick: 'a[href="#attendance"]' }
    : step.target === "badge" ? { ref: tableRef, pick: "tbody tr:nth-child(2) td:last-child span" }
    : null;
  const onAttendance = step.screen === "attendance";

  return (
    <PhoneFrame
      label={label}
      area={ref}
      cursor={<DemoCursor area={ref} target={target} pressing={!!step.press} hidden={reduced} />}
    >
      <div className="flex flex-col gap-6 px-5 pt-16">
        {/* 두 칸이 같은 머리를 쓴다 (실제 화면과 같음) */}
        <PageHeader back={{ href: "#", label: "내 정기 모임" }} title={GROUP_NAME} description="2회 이상 출석하면 완주" />
        <div ref={tabsRef}>
          <SegmentedControl label="모임 보기" items={TABS} current={onAttendance ? "#attendance" : "#sessions"} />
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)]">
          <Layer show={!onAttendance}>
            <LabeledSection label="회차 3개">
              <SessionList
                sessions={[
                  { id: "1", number: 1, when: "12월 1일 (화) 20:30", window: "20:00~23:30", status: "ended" },
                  { id: "2", number: 2, when: "12월 8일 (화) 20:30", window: "20:00~23:30", status: "ended" },
                  { id: "3", number: 3, when: "12월 15일 (화) 20:30", window: "20:00~23:30", status: "live" },
                ]}
              />
            </LabeledSection>
          </Layer>
          <Layer show={onAttendance}>
            <StatGrid columns={3}>
              <Stat label="완주" value={2} unit="명" />
              <Stat label="출석한 멤버" value={3} unit="명" />
              <Stat label="완주율" value={67} unit="%" />
            </StatGrid>
            <div ref={tableRef}>
              <AttendanceTable rows={SAMPLE_ROWS} sessions={[1, 2, 3].map((number) => ({ number }))} showCompletion />
            </div>
          </Layer>
        </div>
      </div>
    </PhoneFrame>
  );
}
