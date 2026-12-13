"use client";

// 공용 부품 중 화면 안에서 상태를 갖거나 브라우저 기능을 쓰는 것 (design.md 5-14, 5-17)
// 이 파일은 브라우저에서 돈다. 상태가 없는 부품은 ui.tsx에 있다.

import { useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode, type Ref } from "react";
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, CloseIcon, IconButton, Reveal } from "./ui";

// ══════════════════════════════════════════════════════
// 바텀시트 (design.md 5-14)
// ══════════════════════════════════════════════════════

// 아래에서 올라오는 시트. <dialog>라서 Esc 키·바깥 누르기로 닫히고, 열려 있는 동안 뒤 화면은 누를 수 없다.
// 여닫기는 쓰는 쪽에서 ref로 한다: ref.current.showModal() / ref.current.close()
// 위에서부터 손잡이 → 제목 + 닫기(위에 고정) → 내용(children, 스크롤) → SheetFooter(아래에 고정)
export function BottomSheet({
  ref,
  id,
  title,
  onClose,
  children,
}: {
  ref: Ref<HTMLDialogElement>;
  id: string; // 제목과 시트를 잇는 이름 (화면 읽기용)
  title: string;
  onClose?: () => void; // 어떤 방법으로든 닫히면 불린다
  children: ReactNode;
}) {
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby={`${id}-title`}
      // 시트 바깥(어두운 바탕)을 누르면 닫는다
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      className="sheet fixed inset-x-0 top-auto bottom-0 m-0 mx-auto max-h-[92dvh] w-full max-w-[480px] overflow-y-auto rounded-t-[8px] bg-(--c-bg) p-0 text-(--c-text)"
    >
      <div className="flex flex-col gap-4 px-5 pb-6">
        {/* 손잡이 + 제목 + 닫기: 내용을 내려도 위에 붙어 있어서, 언제든 닫을 수 있다 */}
        <div className="sticky top-0 z-10 -mx-5 flex flex-col gap-2 border-b border-(--c-surface) bg-(--c-bg) px-5 pt-2 pb-2">
          <span aria-hidden className="mx-auto h-1 w-9 rounded-full bg-(--c-surfacePressed)" />
          <div className="flex items-center justify-between gap-3">
            <h2 id={`${id}-title`} className="text-[18px] font-semibold">
              {title}
            </h2>
            <form method="dialog">
              {/* method="dialog" 폼의 버튼은 누르면 시트를 닫는다 */}
              <IconButton label="닫기" type="submit" size="sm">
                <CloseIcon />
              </IconButton>
            </form>
          </div>
        </div>
        {children}
      </div>
    </dialog>
  );
}

// 시트 아래에 붙는 버튼 줄: 시트가 길어도 늘 보인다. BottomSheet 안 맨 끝에 둔다
export function SheetFooter({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-5 -mb-6 flex flex-col gap-2 border-t border-(--c-surface) bg-(--c-bg) px-5 pt-3 pb-[max(16px,env(safe-area-inset-bottom))]">
      {children}
    </div>
  );
}

// ══════════════════════════════════════════════════════
// 달력 (design.md 5-17)
// ══════════════════════════════════════════════════════

export const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
const pad = (n: number) => String(n).padStart(2, "0");
export const ymd = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;

// "2026-12-15" → "12월 15일 (화)"
export function formatDay(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  const weekday = WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${m}월 ${d}일 (${weekday})`;
}

// 한 달씩 넘겨 보고 날짜를 눌러 고른다. 날짜는 "YYYY-MM-DD" 글자로 주고받는다(시간대 영향 없음)
// collapsed: 고른 날이 들어 있는 2주만 남기고 접는다 (design.md 5-17)
//   - 고른 주가 그 달의 첫 주면: 그 주 + 다음 주
//   - 그 밖(가운데·마지막 주): 앞 주 + 그 주
//   접혀 있을 때는 달 넘기기 대신 "펼치기" 버튼이 나온다(onExpand)
export function Calendar({
  value,
  today,
  onChange,
  collapsed = false,
  onExpand,
}: {
  value: string;
  today: string;
  onChange: (date: string) => void;
  collapsed?: boolean;
  onExpand?: () => void;
}) {
  const [vy, vm] = value.split("-").map(Number);
  const [view, setView] = useState({ year: vy, month: vm }); // 지금 보이는 달 (month: 1~12)

  const lead = new Date(Date.UTC(view.year, view.month - 1, 1)).getUTCDay(); // 1일 앞 빈칸 수
  const days = new Date(Date.UTC(view.year, view.month, 0)).getUTCDate();
  const cells: (number | null)[] = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null); // 마지막 주 뒤 빈칸
  const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));

  // 접을 때 남길 2주
  const pickedWeek = weeks.findIndex((week) => week.some((d) => d !== null && ymd(view.year, view.month, d) === value));
  const shownWeeks =
    pickedWeek < 0 ? null : pickedWeek === 0 ? [0, 1] : [pickedWeek - 1, pickedWeek];
  // 고른 날이 지금 보이는 달에 없으면 접지 않는다
  const folded = collapsed && shownWeeks !== null;

  const move = (delta: number) => {
    const d = new Date(Date.UTC(view.year, view.month - 1 + delta, 1));
    setView({ year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 });
  };

  return (
    <div className="flex flex-col gap-1 rounded-[8px] bg-(--c-surface) p-2">
      <div className="flex items-center justify-between">
        {folded ? (
          <span className="size-9" aria-hidden />
        ) : (
          <MonthButton label="이전 달" onClick={() => move(-1)}>
            <ChevronLeftIcon />
          </MonthButton>
        )}
        <p className="text-[16px] font-semibold tabular-nums" aria-live="polite">
          {view.year}년 {view.month}월
        </p>
        {folded ? (
          <MonthButton label="달력 펼치기" onClick={() => onExpand?.()}>
            <ChevronDownIcon />
          </MonthButton>
        ) : (
          <MonthButton label="다음 달" onClick={() => move(1)}>
            <ChevronRightIcon />
          </MonthButton>
        )}
      </div>

      <div role="grid" aria-label={`${view.year}년 ${view.month}월`} className="flex flex-col text-center">
        <div role="row" className="grid grid-cols-7">
          {WEEKDAYS.map((w) => (
            <span key={w} role="columnheader" className="py-1 text-[12px] text-(--c-muted)">
              {w}
            </span>
          ))}
        </div>
        {weeks.map((week, w) => (
          // 접힐 주는 높이가 0으로 줄어든다
          <Reveal key={w} open={!folded || shownWeeks!.includes(w)}>
            <div role="row" className="grid grid-cols-7 pt-0.5">
              {week.map((d, i) =>
                d === null ? (
                  <span key={`e${i}`} />
                ) : (
                  <DayButton
                    key={d}
                    date={ymd(view.year, view.month, d)}
                    day={d}
                    selected={ymd(view.year, view.month, d) === value}
                    today={today}
                    onPick={onChange}
                  />
                ),
              )}
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

// 달력의 날짜 한 칸 36×36. 고른 날 = 검정 바탕(기수 칩과 같은 규칙), 오늘 = 굵게 + 선, 지난 날 = 흐리게
function DayButton({
  date,
  day,
  selected,
  today,
  onPick,
}: {
  date: string;
  day: number;
  selected: boolean;
  today: string;
  onPick: (date: string) => void;
}) {
  const isToday = date === today;
  const past = date < today; // 지난 날도 고를 수는 있다(늦게 기록하는 경우). 흐리게만 보인다 [가정]
  return (
    <button
      type="button"
      role="gridcell"
      aria-selected={selected}
      aria-label={`${formatDay(date)}${isToday ? ", 오늘" : ""}`}
      onClick={() => onPick(date)}
      className={`mx-auto flex size-9 items-center justify-center rounded-[6px] text-[16px] tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--c-text) ${
        selected
          ? "bg-(--c-text) font-bold text-(--c-bg)"
          : `hover:bg-(--c-surfacePressed) ${past ? "text-(--c-disabledText)" : ""} ${
              isToday ? "font-bold ring-1 ring-(--c-absent) ring-inset" : ""
            }`
      }`}
    >
      {day}
    </button>
  );
}

// 달 넘기기 버튼 40×40, 바탕 없음 (달력 카드 안이라 아이콘 버튼보다 가볍게)
function MonthButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex size-9 items-center justify-center rounded-[6px] transition-colors hover:bg-(--c-surfacePressed) focus-visible:outline-2 focus-visible:outline-(--c-text)"
    >
      {children}
    </button>
  );
}

// ══════════════════════════════════════════════════════
// 휠 (design.md 5-18)
// ══════════════════════════════════════════════════════

const ROW = 32; // 휠 한 줄 높이(px). 바텀시트가 스크롤 없이 들어가도록 낮게
const VISIBLE = 5; // 한 번에 보이는 줄 수 (가운데 줄이 고른 값)

// 위아래로 돌려서 하나를 고르는 휠. 손가락·마우스 휠로 굴리면 가운데 줄에 딱 멈춘다.
// 키보드: 칸에 초점을 두고 ↑ ↓ 키로 한 칸씩 움직인다. 화면 읽기 프로그램에는 "시 20" 처럼 읽힌다.
// 처음 그려질 때 고른 값 위치로 굴려 두므로, 바텀시트 안에서는 시트가 열린 뒤에 그려야 한다
export function WheelPicker({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  // 굴리는 동안 가운데에 온 줄 (손을 떼기 전에도 굵게 보여 주려고 따로 둔다)
  const [active, setActive] = useState(index);
  const target = useRef<number | null>(null);

  // 처음 그릴 때 고른 값이 가운데 오도록 굴려 둔다 (화면 위치 맞추기라 그리기 직전에 한다)
  useLayoutEffect(() => {
    if (ref.current) ref.current.scrollTop = index * ROW;
    // 처음 한 번만
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
    const i = Math.min(options.length - 1, Math.max(0, Math.round(el.scrollTop / ROW)));
    setActive(i);
    // 멈춘 뒤에 값으로 정한다 (굴리는 중에는 값을 바꾸지 않는다)
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      target.current = null;
      if (options[i].value !== value) onChange(options[i].value);
    }, 120);
  };

  // 키를 빠르게 여러 번 눌러도 칸 수만큼 움직이도록, 굴러가는 중이면 목표 줄부터 센다
  const step = (delta: number) => {
    const from = target.current ?? active;
    const next = Math.min(options.length - 1, Math.max(0, from + delta));
    target.current = next;
    ref.current?.scrollTo({ top: next * ROW, behavior: "smooth" });
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const moves: Record<string, number> = { ArrowUp: -1, ArrowDown: 1, PageUp: -5, PageDown: 5 };
    if (e.key in moves) {
      e.preventDefault();
      step(moves[e.key]);
    }
  };

  return (
    <div
      ref={ref}
      role="spinbutton"
      tabIndex={0}
      aria-label={label}
      aria-valuenow={Number(options[active]?.value)}
      aria-valuetext={options[active]?.label}
      onScroll={onScroll}
      onKeyDown={onKeyDown}
      className="wheel relative z-10 snap-y snap-mandatory overflow-y-scroll overscroll-contain rounded-[6px] focus-visible:outline-2 focus-visible:outline-(--c-text)"
      style={{ height: ROW * VISIBLE, paddingBlock: ROW * ((VISIBLE - 1) / 2) }}
    >
      {options.map((o, i) => (
        <div
          key={o.value}
          // 줄을 누르면 그 줄로 굴린다
          onClick={() => ref.current?.scrollTo({ top: i * ROW, behavior: "smooth" })}
          className={`flex snap-center items-center justify-center text-[16px] tabular-nums transition-colors select-none ${
            i === active ? "font-bold text-(--c-text)" : "text-(--c-muted)"
          }`}
          style={{ height: ROW }}
        >
          {o.label}
        </div>
      ))}
    </div>
  );
}

const pad2 = (n: number) => String(n).padStart(2, "0");
const HOUR_ITEMS = Array.from({ length: 24 }, (_, h) => ({ value: pad2(h), label: pad2(h) }));
const MINUTE_ITEMS = Array.from({ length: 60 }, (_, m) => ({ value: pad2(m), label: pad2(m) }));

// 시각 휠: 시(00~23) : 분(00~59). 가운데 회색 띠가 고른 줄이다
export function TimeWheel({
  hour,
  minute,
  onHourChange,
  onMinuteChange,
}: {
  hour: string;
  minute: string;
  onHourChange: (h: string) => void;
  onMinuteChange: (m: string) => void;
}) {
  return (
    <div className="relative isolate mx-auto grid w-full max-w-[280px] grid-cols-[1fr_auto_1fr] items-center">
      {/* 고른 줄 표시: 가운데 줄 뒤에 surface 띠 */}
      <span
        aria-hidden
        className="absolute inset-x-0 top-1/2 -translate-y-1/2 rounded-[6px] bg-(--c-surface)"
        style={{ height: ROW }}
      />
      <WheelPicker label="시" options={HOUR_ITEMS} value={hour} onChange={onHourChange} />
      <span aria-hidden className="relative z-10 px-2 text-[18px] font-bold">
        :
      </span>
      <WheelPicker label="분" options={MINUTE_ITEMS} value={minute} onChange={onMinuteChange} />
    </div>
  );
}
