// 디자인 실험실: docs/design.md를 정하면서 고른 값을 그려 보는 곳
// 1~9번 답을 모두 반영했다. 값은 docs/design.md의 토큰과 같다.
// 화면은 모두 아래 "부품"을 조립해서 만든다. 화면 안에 모양(색·크기)을 직접 적지 않는다. (2026-12-14)

// ── 고른 값 ──────────────────────────────────────────
// 1. 여백 보통 (카드 안 16 · 요소 사이 12 · 화면 좌우 20)
// 2. 묶는 방법: 카드 바탕(면), 테두리 없음
// 3. 모서리 약간 둥글게 (버튼·입력칸·칩 6 / 카드 8)
// 4. 제목 24 / 본문 16
// 5. 숫자만 크게 (숫자 36 굵게 + 단위 16 흐리게)
// 6. 주색: 핵심 버튼, 완주 배지 (선택된 칩·출석 칸은 검정 바탕 — 2026-12-11 바꿈)
// 7. 보조 버튼: 아이콘
// 칩 높이 36 (누르는 범위는 44) — 2026-12-11 바꿈
// 8. 출석 칸: 체크 표시 (출석 = 검정 동그라미 안 흰 ✓ / 결석 = 선 동그라미) — 2026-12-11 바꿈
// 9. 결과 알림: 아래 토스트

import type { ReactNode } from "react";
import {
  AccountBar,
  AttendanceTable,
  Badge,
  BackLink,
  BottomActions,
  ChipGroup,
  ChoiceChips,
  CopyField,
  CopyIcon,
  Eyebrow,
  Field,
  FormSection,
  IconButton,
  InputWithUnit,
  LabeledSection,
  LinkCard,
  MemberCard,
  Muted,
  PageHeader,
  PrimaryButton,
  ResultHero,
  Screen,
  SessionList,
  Stat,
  StatGrid,
  Steps,
  Subtitle,
  TextButton,
  TextInput,
  Toast,
  type AttendanceRow,
  type SessionItem,
} from "@/app/_components/ui";

// 부품은 모두 app/_components/ui.tsx에 있다 (실제 화면과 같은 부품). 여기에는 실험실 전용 틀만 둔다.
// 색 값은 app/globals.css의 --c-* 변수다.

// ══════════════════════════════════════════════════════
// 페이지
// ══════════════════════════════════════════════════════

export default function LabPage() {
  return (
    <div className="relative flex min-h-full flex-1 flex-col">
      <main className="mx-auto flex w-full max-w-[480px] flex-col gap-6 px-5 pt-8 pb-28">
        {/* ── 화면: 출석 현황 (S8) ── */}
        <AttendanceScreen />

        {/* ── 화면: 멤버 출석 체크 (S5·S6) — 상태 세 가지 ── */}
        <Divider />
        <CheckScreens />

        {/* ── 화면: 모임 화면 (S2·S4) ── */}
        <Divider />
        <GroupScreen />

        {/* ── 화면: 내 모임 목록 (S2) ── */}
        <Divider />
        <GroupListScreen />

        {/* ── 화면: 로그인 (S1) — 상태 세 가지 ── */}
        <Divider />
        <LoginScreens />

        <Divider />
        <PartsCatalog />
      </main>

      {/* 결과 알림: 3초 뒤 사라짐 — 실험실에서는 계속 보여 준다 */}
      <Toast stay>링크를 복사했어요</Toast>
    </div>
  );
}

// ══════════════════════════════════════════════════════
// 실험실 전용 틀
// ══════════════════════════════════════════════════════

// 화면과 화면 사이 굵은 구분 띠
function Divider() {
  return <hr className="-mx-5 h-2 border-0 bg-(--c-surface)" />;
}

// 상태 하나를 휴대폰 화면 높이로 보여 주는 틀
function Frame({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <Eyebrow as="p">{label}</Eyebrow>
      <div className="flex min-h-[440px] flex-col gap-6">{children}</div>
    </section>
  );
}

// ══════════════════════════════════════════════════════
// 화면 — 부품을 조립만 한다
// ══════════════════════════════════════════════════════

// ── 출석 현황 (S8) ── 순서: 뒤로 가기 → 제목 → 기수 칩 → 숫자 요약 → 출석 표 (design.md 6-1)
const SESSIONS = [1, 2, 3, 4];
const COMPLETION_MIN = 3; // 3회 이상 출석하면 완주
type LabMember = { name: string; cohort: number | null; marks: boolean[] };
const MEMBERS: LabMember[] = [
  { name: "김민수", cohort: 1, marks: [true, true, true, true] },
  { name: "이서연", cohort: 2, marks: [true, true, false, true] },
  { name: "박지훈", cohort: 1, marks: [true, false, true, true] },
  { name: "최유나", cohort: 3, marks: [false, true, true, false] },
  { name: "정하늘", cohort: 2, marks: [true, false, false, false] },
  { name: "한도윤", cohort: null, marks: [false, false, true, false] },
];

// 실제 화면은 lib/attendance-summary.ts가 계산한다. 실험실은 같은 모양으로 직접 만든다
function toRows(members: LabMember[]): AttendanceRow[] {
  return members
    .map((m) => {
      const count = m.marks.filter(Boolean).length;
      return { id: m.name, ...m, count, completed: count >= COMPLETION_MIN };
    })
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "ko"));
}
const LAB_SESSIONS = SESSIONS.map((number) => ({ number }));

function AttendanceScreen() {
  const rows = toRows(MEMBERS);
  const done = rows.filter((r) => r.completed).length;
  const rate = Math.round((done / rows.length) * 100);

  return (
    <Screen>
      <PageHeader
        back={{ href: "#", label: "화요일 저녁 독서 모임" }}
        title="출석 현황"
        description={`${COMPLETION_MIN}회 이상 출석하면 완주`}
      />
      <nav aria-label="기수 선택">
        <ChipGroup items={["전체", "1기", "2기", "3기", "4기", "5기"]} selected="전체" />
      </nav>
      <StatGrid columns={3}>
        <Stat label="완주" value={done} unit="명" />
        <Stat label="출석한 멤버" value={MEMBERS.length} unit="명" />
        <Stat label="완주율" value={rate} unit="%" />
      </StatGrid>
      <AttendanceTable rows={rows} sessions={LAB_SESSIONS} showCompletion />
    </Screen>
  );
}

// ── 멤버 출석 체크 (S5·S6) ── 핵심 버튼 하나로 끝난다. 다른 사람 정보는 보이지 않는다(D11)
function CheckHeader() {
  return <PageHeader eyebrow="화요일 저녁 독서 모임" title="5회차 출석 체크" />;
}

function CheckScreens() {
  return (
    <div className="flex flex-col gap-12">
      {/* 1. 처음 온 멤버: 이름 + 기수 */}
      <Frame label="① 처음 온 멤버">
        <CheckHeader />
        <Field id="lab-name" label="이름" help="처음 한 번만 넣어요. 다음부터는 버튼만 누르면 돼요.">
          <TextInput id="lab-name" placeholder="예: 김민수" />
        </Field>
        <ChoiceChips
          name="lab-cohort"
          legend="기수"
          options={[1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: `${n}기` }))}
          defaultValue="2"
        />
        <BottomActions>
          <PrimaryButton>출석 체크</PrimaryButton>
        </BottomActions>
      </Frame>

      {/* 2. 다시 온 멤버: 버튼 하나 */}
      <Frame label="② 다시 온 멤버 (같은 브라우저)">
        <CheckHeader />
        <MemberCard name="김민수" description="2기 · 지난번 이름으로 체크해요" />
        <BottomActions>
          <PrimaryButton>출석 체크</PrimaryButton>
          <TextButton>제가 아니에요</TextButton>
        </BottomActions>
      </Frame>

      {/* 3. 체크 완료: 큰 ✓ (토스트 대신) */}
      <Frame label="③ 체크 완료">
        <ResultHero title="출석 체크됐어요" description="화요일 저녁 독서 모임 · 5회차" />
      </Frame>
    </div>
  );
}

// ── 모임 화면 (S2·S4) ── 순서: 뒤로 가기 → 제목 → 출석 현황 가기 → 출석 링크 → 회차 목록 → 다음 회차 만들기
const GROUP_SESSIONS: SessionItem[] = [
  { id: "1", number: 1, when: "11월 17일 (화) 20:30", window: "20:00~23:30", status: "ended" },
  { id: "2", number: 2, when: "11월 24일 (화) 20:30", window: "20:00~23:30", status: "ended" },
  { id: "3", number: 3, when: "12월 1일 (화) 20:30", window: "20:00~23:30", status: "ended" },
  { id: "4", number: 4, when: "12월 8일 (화) 20:30", window: "20:00~23:30", status: "live" },
  { id: "5", number: 5, when: "12월 15일 (화) 20:30", window: "20:00~23:30", status: "today" },
  { id: "6", number: 6, when: "12월 22일 (화) 20:30", window: "20:00~23:30", status: "upcoming" },
];

function GroupScreen() {
  return (
    <Screen>
      <PageHeader
        back={{ href: "#", label: "내 정기 모임" }}
        title="화요일 저녁 독서 모임"
        description="3회 이상 출석하면 완주 · 멤버 6명"
      />
      <LinkCard href="#" title="출석 현황 보기" />
      <LabeledSection label="출석 링크 · 매주 같은 링크예요">
        <CopyField value="https://moim.vercel.app/c/3f9a2c81d7e4b6a0">
          <IconButton label="출석 링크 복사">
            <CopyIcon />
          </IconButton>
        </CopyField>
      </LabeledSection>
      <LabeledSection label={`회차 ${GROUP_SESSIONS.length}개`}>
        <SessionList sessions={GROUP_SESSIONS} />
      </LabeledSection>

      {/* 다음 회차 만들기: 화면의 핵심 버튼 하나 */}
      <FormSection title="다음 회차 만들기">
        <div className="grid grid-cols-2 gap-3">
          <Field id="lab-date" label="날짜">
            <TextInput id="lab-date" type="date" defaultValue="2026-12-15" />
          </Field>
          <Field id="lab-time" label="시작 시각">
            <TextInput id="lab-time" type="time" defaultValue="20:30" />
          </Field>
        </div>
        <Muted>한국 시간 기준 · 시작 30분 전부터 3시간 뒤까지 체크할 수 있어요</Muted>
        <PrimaryButton>5회차 만들기</PrimaryButton>
      </FormSection>
    </Screen>
  );
}

// ── 내 모임 목록 (S2) ── 순서: 제목 → 모임 카드 목록 → 새 모임 만들기(핵심 버튼) → 내 계정
const MY_GROUPS = [
  { name: "화요일 저녁 독서 모임", min: 3, sessions: 4, members: 6 },
  { name: "목요일 아침 영어 스터디", min: null, sessions: 0, members: 0 },
];

function GroupListScreen() {
  return (
    <Screen>
      <PageHeader title="내 정기 모임" description={`모임 ${MY_GROUPS.length}개`} />
      <ul className="flex flex-col gap-3">
        {MY_GROUPS.map((g) => (
          <li key={g.name}>
            <LinkCard
              href="#"
              title={g.name}
              description={`${g.min ? `${g.min}회 이상 완주` : "완주 기준 없음"} · 회차 ${g.sessions} · 멤버 ${g.members}`}
            />
          </li>
        ))}
      </ul>

      {/* 새 모임 만들기: 화면의 핵심 버튼 하나 */}
      <FormSection title="새 모임 만들기">
        <Field id="lab-group-name" label="모임 이름">
          <TextInput id="lab-group-name" placeholder="예: 화요일 저녁 독서 모임" />
        </Field>
        <Field id="lab-min" label="완주 기준 (선택)" help="비워 두면 완주를 따지지 않아요">
          <InputWithUnit unit="회 이상 출석하면 완주">
            <TextInput id="lab-min" type="number" inputMode="numeric" placeholder="3" width="short" />
          </InputWithUnit>
        </Field>
        <PrimaryButton>모임 만들기</PrimaryButton>
      </FormSection>

      <AccountBar email="organizer@example.com" action={<TextButton align="end">로그아웃</TextButton>} />
    </Screen>
  );
}

// ── 로그인 (S1) ──
function LoginHeader() {
  return <PageHeader title="운영자 로그인" description="비밀번호 없이, 메일로 온 링크를 누르면 로그인돼요" />;
}

function EmailField({ error }: { error?: string }) {
  const id = error ? "lab-email-err" : "lab-email";
  return (
    <Field id={id} label="이메일" error={error}>
      <TextInput id={id} inputMode="email" placeholder="you@example.com" defaultValue={error ? "organizer@" : undefined} invalid={!!error} />
    </Field>
  );
}

function LoginScreens() {
  return (
    <div className="flex flex-col gap-12">
      <Frame label="① 기본">
        <LoginHeader />
        <EmailField />
        <BottomActions>
          <PrimaryButton>로그인 링크 받기</PrimaryButton>
        </BottomActions>
      </Frame>

      <Frame label="② 이메일 형식 오류">
        <LoginHeader />
        <EmailField error="이메일 형식이 맞지 않아요" />
        <BottomActions>
          <PrimaryButton>로그인 링크 받기</PrimaryButton>
        </BottomActions>
      </Frame>

      {/* 메일 보냄: 다음 할 일이 '메일함 열기'라서 토스트 대신 결과로 보여 준다 [가정] */}
      <Frame label="③ 메일 보냄">
        <ResultHero title="메일을 보냈어요" description="organizer@example.com" />
        <Steps
          items={[
            <>메일함에서 &ldquo;로그인 링크&rdquo; 메일을 열어요</>,
            <>이 브라우저에서 링크를 누르면 로그인돼요</>,
          ]}
        />
        <TextButton>다른 이메일로 받기</TextButton>
      </Frame>
    </div>
  );
}

// ── 부품 모음 ── 화면에서 쓰는 부품을 하나씩 늘어놓는다
function PartsCatalog() {
  return (
    <>
      <header className="flex flex-col gap-1">
        <Muted>디자인 실험실 · 부품 모음 (1~9번 모두 반영)</Muted>
        <Subtitle>부품</Subtitle>
      </header>

      <LabeledSection label="버튼">
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <PrimaryButton>출석 체크</PrimaryButton>
          </div>
          <IconButton label="출석 링크 복사">
            <CopyIcon />
          </IconButton>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <BackLink href="#">뒤로 가기</BackLink>
          <TextButton>글자 버튼</TextButton>
        </div>
      </LabeledSection>

      <LabeledSection label="누르는 카드">
        <LinkCard href="#" title="출석 현황 보기" />
      </LabeledSection>

      <LabeledSection label="카드">
        <StatGrid columns={1}>
          <Stat label="출석한 멤버" value={24} unit="명" note="3회 이상 출석하면 완주" />
        </StatGrid>
      </LabeledSection>

      <LabeledSection label="표 한 줄">
        <AttendanceTable
          rows={toRows([{ name: "김민수", cohort: 1, marks: [true, true, false, true] }])}
          sessions={LAB_SESSIONS}
          showCompletion
        />
      </LabeledSection>

      <LabeledSection label="기수 칩">
        <ChipGroup items={["1기", "2기", "3기", "4기", "5기"]} selected="1기" />
      </LabeledSection>

      <LabeledSection label="입력칸">
        <Field id="lab-part-input" label="기본">
          <TextInput id="lab-part-input" placeholder="예: 김민수" />
        </Field>
        <Field id="lab-part-input-err" label="오류" error="이름을 넣어 주세요">
          <TextInput id="lab-part-input-err" invalid />
        </Field>
      </LabeledSection>

      <LabeledSection label="배지">
        <div className="flex items-center gap-2">
          <Badge />
        </div>
      </LabeledSection>
    </>
  );
}
