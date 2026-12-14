// 공용 부품 (docs/design.md 5장 · 5-12 표).
// 실제 화면과 디자인 실험실(/drafts/lab)이 모두 이 파일의 부품을 쓴다.
// 색은 app/globals.css의 --c-* 변수를 클래스로 부른다. 화면 쪽에서 색·크기를 직접 적지 않는다.
// 이 파일에는 상태(useState 등)를 두지 않는다. 그래서 서버 화면과 브라우저 화면 양쪽에서 쓸 수 있다.

import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

// 자주 쓰는 모양 묶음
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--c-text)";
// 핵심 버튼 바탕 모양 (design.md 5-1): 높이 48, 주색 바탕, 검정 글자 16/600, 모서리 6
const PRIMARY = `h-12 w-full rounded-[6px] bg-(--c-primary) text-[16px] font-semibold text-(--c-onPrimary) transition-[background-color,scale] ${FOCUS}`;
// 보이는 높이 36, 누르는 범위 44 (칩·글자 버튼·뒤로 가기)
const HIT_44 = "relative after:absolute after:inset-x-0 after:-inset-y-1 after:content-['']";

// ══════════════════════════════════════════════════════
// 아이콘 — 모두 글자색(currentColor)을 따른다
// ══════════════════════════════════════════════════════

export function CheckIcon({ size, weight }: { size: number; weight: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CopyIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="9" y="9" width="11" height="11" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M5 15V6a2 2 0 0 1 2-2h9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function ChevronLeftIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ChevronRightIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

// ══════════════════════════════════════════════════════
// 글자
// ══════════════════════════════════════════════════════

// 화면 제목 24/700
export function Title({ children }: { children: ReactNode }) {
  return <h1 className="text-[24px] leading-[1.3] font-bold">{children}</h1>;
}

// 묶음 제목 18/600 (예: 다음 회차 만들기)
export function Subtitle({ children }: { children: ReactNode }) {
  return <h2 className="text-[18px] leading-[1.5] font-semibold">{children}</h2>;
}

// 작은 이름표 14/600 흐리게 (예: 출석 링크, 회차 4개)
export function Eyebrow({ as: Tag = "h2", children }: { as?: "h2" | "p"; children: ReactNode }) {
  return <Tag className="text-[14px] font-semibold text-(--c-muted)">{children}</Tag>;
}

// 보조 설명 14 흐리게
export function Muted({ children }: { children: ReactNode }) {
  return <p className="text-[14px] text-(--c-muted)">{children}</p>;
}

// 오류 글자 (design.md 5-4): danger 색 + 앞에 "!" (색을 못 보는 사람도 알게)
export function ErrorText({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="text-[14px] text-(--c-danger)">
      ! {children}
    </p>
  );
}

// ══════════════════════════════════════════════════════
// 묶음
// ══════════════════════════════════════════════════════

// 화면 틀: 가운데 480 폭, 좌우 20, 위에서 아래로 24 간격
// wide: PC(1024 이상)에서 폭 1120(container-wide)으로 넓히고, 위아래 여백·간격은 안쪽(SceneStack 등)이 맡는다 (랜딩)
export function Page({ children, fill, wide }: { children: ReactNode; fill?: boolean; wide?: boolean }) {
  return (
    <main
      className={`mx-auto flex w-full max-w-[480px] flex-col gap-6 px-5 pt-8 pb-12 ${fill ? "flex-1" : ""} ${wide ? "lg:max-w-wide lg:gap-0 lg:py-0" : ""}`}
    >
      {children}
    </main>
  );
}

// 화면 안 한 덩어리: 위에서 아래로 24 간격
export function Screen({ children, fill }: { children: ReactNode; fill?: boolean }) {
  return <div className={`flex flex-col gap-6 ${fill ? "flex-1" : ""}`}>{children}</div>;
}

// 화면 머리 (design.md 6-1): 뒤로 가기 → (작은 이름) → 제목 → 설명
export function PageHeader({
  back,
  eyebrow,
  title,
  description,
}: {
  back?: { href: string; label: string };
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <header className="flex flex-col gap-2">
      {back && <BackLink href={back.href}>{back.label}</BackLink>}
      <div className="flex flex-col gap-1">
        {eyebrow && <Muted>{eyebrow}</Muted>}
        <Title>{title}</Title>
        {description && <Muted>{description}</Muted>}
      </div>
    </header>
  );
}

// 이름표 + 내용 (작은 이름표 아래 8 간격). action: 이름표 오른쪽 끝에 둘 작은 버튼
export function LabeledSection({ label, action, children }: { label: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      {action ? (
        <div className="flex min-h-9 items-center justify-between gap-3">
          <Eyebrow>{label}</Eyebrow>
          {action}
        </div>
      ) : (
        <Eyebrow>{label}</Eyebrow>
      )}
      {children}
    </section>
  );
}

// 작은 제목 묶음 14/600: 시트·폼 안의 한 덩어리 (예: 날짜, 시작 시각). note: 제목 오른쪽 짧은 안내
export function SubSection({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-[14px] font-semibold">{title}</h3>
        {note && <p className="text-[12px] text-(--c-muted)">{note}</p>}
      </div>
      {children}
    </section>
  );
}

// 제목 있는 입력 묶음 (예: 다음 회차 만들기): 제목 아래 12 간격
export function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <Subtitle>{title}</Subtitle>
      {children}
    </section>
  );
}

// 카드 (design.md 5-3): 바탕 surface, 모서리 8, 안 여백 16, 테두리 없음
export function Card({ as: Tag = "div", className = "", children }: { as?: "div" | "ol"; className?: string; children: ReactNode }) {
  return <Tag className={`rounded-[8px] bg-(--c-surface) p-4 ${className}`}>{children}</Tag>;
}

// 안내 상자: 빈 화면(info)과 화면 전체 오류(error)
export function Notice({ tone = "info", children }: { tone?: "info" | "error"; children: ReactNode }) {
  return (
    <p
      role={tone === "error" ? "alert" : undefined}
      className={`rounded-[8px] p-4 text-[14px] ${
        tone === "error" ? "bg-(--c-dangerSoft) text-(--c-danger)" : "bg-(--c-surface) text-(--c-muted)"
      }`}
    >
      {children}
    </p>
  );
}

// 화면 아래에 떠 있는 버튼 줄: 내려도 늘 보인다 (랜딩의 시작하기). PC(1024 이상)에서는 숨기고 PcActions를 쓴다. 위에 surface 1px 선으로 나눈다 (바텀시트 아래쪽과 같은 규칙)
export function StickyActions({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-5 mt-auto -mb-12 flex flex-col gap-2 lg:hidden border-t border-(--c-surface) bg-(--c-bg) px-5 pt-3 pb-[max(16px,env(safe-area-inset-bottom))]">
      {children}
    </div>
  );
}

// 장면 하나: 누가(뱃지) → 제목 18 → 설명 → 미리보기 (랜딩에서 누가 어떻게 쓰는지 보여 줄 때)
// description: 문장마다 한 줄 (배열 한 칸 = 한 줄)
// PC(1024 이상): 두 칸. 왼쪽 글(세로 가운데) · 오른쪽 미리보기, 사이 64(space-column). 제목 32(scene-title) · 설명 18(lead)
// textRight: PC에서 글 칸을 오른쪽, 미리보기를 왼쪽에 둔다 (운영자 장면, 2026-12-14 사용자 말). 휴대폰 순서와 읽는 순서는 그대로
export function Scene({
  who,
  title,
  description,
  textRight,
  children,
}: {
  who: Role;
  title: string;
  description: string[];
  textRight?: boolean;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3 lg:grid lg:grid-cols-2 lg:items-center lg:gap-column">
      <div className={`flex flex-col items-start gap-2 lg:gap-4 ${textRight ? "lg:order-last" : ""}`}>
        <RoleBadge role={who} />
        <div className="flex flex-col gap-1 lg:gap-3">
          <h2 className="text-[18px] leading-[1.5] font-semibold lg:text-scene-title lg:font-bold">{title}</h2>
          <p className="text-[14px] text-(--c-muted) lg:text-lead">
            {description.map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
          </p>
        </div>
      </div>
      {children}
    </section>
  );
}

// 장면 묶음 (랜딩): 장면 사이 80, 섹션 위아래도 80 (2026-12-14 사용자 말로 48 → 80)
// 화면 틀(Page)이 위 32·아래 간격 24를 이미 주므로, 여기서 위 48·아래 56을 더해 둘 다 80으로 맞춘다
// PC(1024 이상): 장면 사이·위아래 모두 120(space-scene). 이때 Page(wide)는 위아래 여백을 주지 않는다
export function SceneStack({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-20 pt-12 pb-14 lg:gap-scene lg:py-scene">{children}</div>;
}

// 히어로 띠 (랜딩 맨 위): 화면 끝에서 끝까지 주색 그라디언트 바탕(globals.css .hero-gradient)으로 아래 내용과 나눈다. 안쪽 폭은 화면 틀(Page)과 같다
// 안의 글은 모두 가운데 정렬. PC(1024 이상): 폭 1120, 위아래 120(space-hero). 위 56·아래 44 (2026-12-14 사용자 말로 40·32의 1.4배, 아래는 44.8을 4 단위로 맞춤)
export function HeroBand({ children }: { children: ReactNode }) {
  return (
    <header className="hero-gradient w-full">
      <div className="mx-auto flex w-full max-w-[480px] flex-col items-center gap-2 px-5 pt-14 pb-11 text-center lg:max-w-wide lg:gap-3 lg:py-hero">{children}</div>
    </header>
  );
}

// 화면 아래쪽에 붙는 버튼 묶음 (핵심 버튼 + 글자 버튼)
export function BottomActions({ children }: { children: ReactNode }) {
  return <div className="mt-auto flex flex-col gap-2">{children}</div>;
}

// ══════════════════════════════════════════════════════
// 누르는 것
// ══════════════════════════════════════════════════════

// 핵심 버튼 (design.md 5-1): 화면에 하나. 주색 바탕 + 검정 글자
export function PrimaryButton({
  type = "button",
  disabled,
  children,
}: {
  type?: "button" | "submit";
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`${PRIMARY} enabled:active:scale-[0.98] enabled:active:bg-(--c-primaryPressed) disabled:bg-(--c-disabledBg) disabled:text-(--c-disabledText)`}
    >
      {children}
    </button>
  );
}

// 랜딩 첫 화면의 "누구를 위한 건지" 한 줄: 휴대폰 14, PC(1024 이상) 20(lead) 흐리게
export function HeroEyebrow({ children }: { children: ReactNode }) {
  return <p className="text-[14px] text-(--c-muted) lg:text-lead">{children}</p>;
}

// 랜딩 첫 화면 제목: 휴대폰은 화면 제목(24)과 같고, PC(1024 이상)는 48(display)
export function HeroTitle({ children }: { children: ReactNode }) {
  return <h1 className="text-[24px] leading-[1.3] font-bold lg:text-display">{children}</h1>;
}

// PC(1024 이상)에서만 보이는 버튼 자리: 가운데, 폭 240(container-cta). 휴대폰에서는 StickyActions가 대신한다
// className으로 위아래 여백만 더한다
export function PcActions({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`hidden w-full justify-center lg:flex ${className}`}><div className="w-full max-w-cta">{children}</div></div>;
}

// 핵심 버튼 모양의 링크 (design.md 5-1): 다른 화면으로 넘어갈 때 쓴다 (예: 랜딩의 시작하기)
// 모양·눌림은 PrimaryButton과 같다. 화면에 하나만 둔다
export function PrimaryLink({ href, children }: { href: ComponentProps<typeof Link>["href"]; children: ReactNode }) {
  return (
    <Link href={href} className={`${PRIMARY} flex items-center justify-center active:scale-[0.98] active:bg-(--c-primaryPressed)`}>
      {children}
    </Link>
  );
}

export function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

// 작은 핵심 버튼 (design.md 5-1 작은 크기): 목록 이름표 오른쪽에 두는 "만들기" 버튼
// 보이는 높이 32, 누르는 범위 44(위아래로 6씩 넓힘). 주색 바탕이라 화면의 핵심 버튼 하나로 센다
export function SmallPrimaryButton({
  onClick,
  icon,
  children,
  ...aria
}: {
  onClick?: () => void;
  icon?: ReactNode;
  children: ReactNode;
  "aria-haspopup"?: "dialog";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      {...aria}
      className={`relative inline-flex h-8 shrink-0 items-center gap-0.5 rounded-[6px] bg-(--c-primary) pr-2.5 pl-2 text-[14px] font-semibold after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-[''] text-(--c-onPrimary) transition-[background-color,scale] active:scale-[0.97] active:bg-(--c-primaryPressed) ${FOCUS}`}
    >
      {icon}
      {children}
    </button>
  );
}

// 아이콘 버튼 (design.md 5-2): 48×48, 바탕 surface. 화면 읽기용 이름을 꼭 붙인다
// size="sm": 보이는 크기 36, 바탕 없음(마우스를 올려도 없음), 누르는 범위 44 (예: 바텀시트 닫기). 올리면 아이콘만 진해진다
export function IconButton({
  label,
  onClick,
  type = "button",
  size = "md",
  children,
}: {
  label: string;
  onClick?: () => void;
  type?: "button" | "submit";
  size?: "md" | "sm";
  children: ReactNode;
}) {
  const look =
    size === "sm"
      ? `${HIT_44} size-9 -mr-2 text-(--c-muted) hover:text-(--c-text) active:scale-90`
      : "size-12 bg-(--c-surface) hover:bg-(--c-surfacePressed)";
  return (
    <button
      type={type}
      aria-label={label}
      onClick={onClick}
      className={`flex shrink-0 items-center justify-center rounded-[6px] transition-colors ${look} ${FOCUS}`}
    >
      {children}
    </button>
  );
}

// 글자 버튼과 뒤로 가기의 공통 모양: 밑줄 없음, 흐린 글자, 마우스 올리면 surface 바탕
const GHOST = `${HIT_44} inline-flex h-9 items-center rounded-[6px] text-[14px] font-medium text-(--c-muted) transition-colors hover:bg-(--c-surface) hover:text-(--c-text) active:bg-(--c-surfacePressed) ${FOCUS}`;

// 뒤로 가기 링크 (design.md 5-9). 화살표가 제목 왼쪽 끝과 맞도록 왼쪽으로 8px 당긴다
export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={`${GHOST} -ml-2 gap-1 self-start pr-3 pl-0.5`}>
      <ChevronLeftIcon />
      {children}
    </Link>
  );
}

// 글자 버튼 (design.md 5-10): 제가 아니에요, 다른 이메일로 받기, 로그아웃
export function TextButton({
  type = "button",
  align = "center",
  children,
}: {
  type?: "button" | "submit";
  align?: "center" | "end";
  children: ReactNode;
}) {
  return (
    <button type={type} className={`${GHOST} shrink-0 px-3 ${align === "center" ? "self-center" : "-mr-3"}`}>
      {children}
    </button>
  );
}

// 글자 링크: 글자 버튼과 모양이 같고, 다른 주소로 간다 (예: 다른 이메일로 받기)
// 일부러 <a>를 써서 화면을 새로 연다. 입력하던 상태가 모두 처음으로 돌아간다
export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className={`${GHOST} shrink-0 self-center px-3`}>
      {children}
    </a>
  );
}

// 누르는 카드 (design.md 5-11): 카드 전체가 링크. 오른쪽 › 아이콘
export function LinkCard({ href, title, description }: { href: string; title: string; description?: string }) {
  return (
    <Link
      href={href}
      className={`flex min-h-12 items-center justify-between gap-3 rounded-[8px] bg-(--c-surface) px-4 py-3 transition-colors hover:bg-(--c-surfacePressed) ${FOCUS}`}
    >
      <span className="flex min-w-0 flex-col gap-1">
        <span className="truncate text-[16px] font-semibold">{title}</span>
        {description && <span className="text-[14px] text-(--c-muted) tabular-nums">{description}</span>}
      </span>
      <span className="shrink-0 text-(--c-muted)">
        <ChevronRightIcon />
      </span>
    </Link>
  );
}

// 세그먼트 컨트롤 (design.md 5-13): 한 화면 안의 두 보기를 오간다 (예: 회차 정보 | 출석 현황)
// 칸마다 주소가 따로 있어서, 링크를 보내거나 새로 고쳐도 같은 보기가 열린다
// 바탕 surface 줄 안에서 고른 칸만 흰 바탕 + 굵은 글자. 그림자 대신 옅은 선 1px로 칸을 띄운다
export function SegmentedControl({
  label,
  items,
  current,
}: {
  label: string;
  items: { href: string; label: string }[];
  current: string; // 지금 보는 칸의 href
}) {
  return (
    <nav aria-label={label} className="grid auto-cols-fr grid-flow-col gap-1 rounded-[8px] bg-(--c-surface) p-1">
      {items.map((item) => {
        const on = item.href === current;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={on ? "page" : undefined}
            // 같은 모임 안에서 칸만 바꾸므로 스크롤 위치를 맨 위로 올리지 않는다
            scroll={false}
            className={`flex h-10 items-center justify-center rounded-[6px] text-[14px] transition-colors ${FOCUS} ${
              on
                ? "bg-(--c-bg) font-bold text-(--c-text) ring-1 ring-(--c-surfacePressed)"
                : "font-medium text-(--c-muted) hover:text-(--c-text)"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

const CHIP = `${HIT_44} inline-flex h-9 items-center rounded-[6px] px-3.5 text-[14px] transition-colors`;
// 격자에 넣는 칩: 칸 폭을 꽉 채우므로 좌우 여백이 없다
const CHIP_GRID = `${HIT_44} inline-flex h-9 items-center rounded-[6px] text-[14px] transition-colors`;
const CHIP_OFF = "bg-(--c-surface) font-medium hover:bg-(--c-surfacePressed)";
const CHIP_ON = "bg-(--c-text) font-bold text-(--c-bg)";

// 기수 칩 (design.md 5-5): 보이는 높이 36, 누르는 범위 44. 선택됨 = 검정 바탕 흰 글자
export function Chip({ selected, children }: { selected: boolean; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={selected} className={`${CHIP} ${FOCUS} ${selected ? CHIP_ON : CHIP_OFF}`}>
      {children}
    </button>
  );
}

// 칩 고르기 (design.md 5-5 칩 모양): 여러 칩 중 하나를 누르는 묶음. 예: 시작 시각의 시·분
// columns를 주면 칸을 같은 폭으로 나눈 격자, 없으면 한 줄로 흘러간다
// 누르는 동작(onChange)이 있으므로 "use client" 파일에서만 쓴다
export function ChipPicker({
  label,
  options,
  value,
  onChange,
  columns,
}: {
  label: string; // 화면 읽기용 이름 (예: "시")
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  columns?: 4 | 6;
}) {
  const grid = columns ? `grid gap-2 ${columns === 6 ? "grid-cols-6" : "grid-cols-4"}` : "flex flex-wrap gap-2";
  return (
    <div role="radiogroup" aria-label={label} className={grid}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={`${columns ? CHIP_GRID : CHIP} ${FOCUS} justify-center whitespace-nowrap tabular-nums ${on ? CHIP_ON : CHIP_OFF}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

// 칩 한 줄 (누르면 바뀌는 칩 — 실험실 표시용)
export function ChipGroup({ items, selected }: { items: string[]; selected: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <Chip key={item} selected={item === selected}>
          {item}
        </Chip>
      ))}
    </div>
  );
}

// 폼에서 하나를 고르는 칩 (예: 기수 1기~5기). 속은 라디오 버튼이라 폼으로 값이 간다
export function ChoiceChips({
  name,
  legend,
  options,
  defaultValue,
  error,
}: {
  name: string;
  legend: string;
  options: { value: string; label: string }[];
  defaultValue?: string;
  error?: string;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-[14px] font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.value}
            className={`${CHIP} cursor-pointer ${CHIP_OFF} has-checked:bg-(--c-text) has-checked:font-bold has-checked:text-(--c-bg) has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--c-text)`}
          >
            <input type="radio" name={name} value={o.value} defaultChecked={defaultValue === o.value} className="sr-only" />
            {o.label}
          </label>
        ))}
      </div>
      {error && <ErrorText>{error}</ErrorText>}
    </fieldset>
  );
}

// ══════════════════════════════════════════════════════
// 입력
// ══════════════════════════════════════════════════════

// 입력칸 (design.md 5-4): 1px absent 선 → 입력 중 2px text 선 → 오류 2px danger 선
// 선 굵기가 바뀌어도 글자가 움직이지 않게, 늘어나는 1px은 안쪽 그림자(ring)로 그린다
export function TextInput({
  invalid,
  width = "full",
  ...props
}: Omit<ComponentProps<"input">, "className"> & { invalid?: boolean; width?: "full" | "short" }) {
  return (
    <input
      {...props}
      aria-invalid={invalid || undefined}
      className={`h-12 min-w-0 rounded-[6px] border bg-(--c-bg) px-4 text-[16px] tabular-nums outline-none placeholder:text-(--c-muted) ${
        width === "full" ? "w-full" : "w-20"
      } ${
        invalid
          ? "border-(--c-danger) ring-1 ring-(--c-danger) ring-inset"
          : "border-(--c-absent) focus:border-(--c-text) focus:ring-1 focus:ring-(--c-text) focus:ring-inset"
      }`}
    />
  );
}

// 입력 묶음: 이름표 → 입력칸 → (도움말 또는 오류)
export function Field({
  id,
  label,
  help,
  error,
  children,
}: {
  id: string;
  label: string;
  help?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label htmlFor={id} className="text-[14px] font-semibold">
        {label}
      </label>
      {children}
      {error ? <ErrorText>{error}</ErrorText> : help && <Muted>{help}</Muted>}
    </div>
  );
}

// 링크 한 줄 + 오른쪽 버튼 (복사 버튼은 쓰는 쪽에서 넣는다)
export function CopyField({ value, children }: { value: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <p data-testid="check-url" className="flex h-12 min-w-0 flex-1 items-center rounded-[6px] bg-(--c-surface) px-4 text-[14px]">
        <span className="truncate">{value}</span>
      </p>
      {children}
    </div>
  );
}

// ══════════════════════════════════════════════════════
// 보여 주기
// ══════════════════════════════════════════════════════

// 출석 칸 (design.md 5-6): 출석 = 검정 동그라미 안 흰 ✓, 결석 = 선만 있는 동그라미
export function Mark({ on }: { on: boolean }) {
  return (
    <span
      role="img"
      aria-label={on ? "출석" : "결석"}
      className={`flex size-5 items-center justify-center rounded-full ${
        on ? "bg-(--c-text) text-(--c-bg)" : "border-[1.5px] border-(--c-absent)"
      }`}
    >
      {on && <CheckIcon size={12} weight={3} />}
    </span>
  );
}

// 완주 배지 (design.md 5-7): 주색 바탕 + 검정 글자. 완주에만 쓴다
export function Badge() {
  return (
    <span className="inline-flex h-6 items-center rounded-[6px] bg-(--c-primary) px-2 text-[12px] font-bold text-(--c-onPrimary)">
      완주
    </span>
  );
}

// 숫자 요약 카드 (design.md 6-2): 작은 이름표 위, 큰 숫자 아래. 숫자에 주색 없음
// <dl> 안에 넣어서 쓴다 (StatGrid)
export function Stat({ label, value, unit, note }: { label: string; value: number | null; unit: string; note?: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-[8px] bg-(--c-surface) p-4">
      <dt className="text-[14px] text-(--c-muted)">{label}</dt>
      <dd className="tabular-nums">
        <span className="text-[36px] leading-[1.2] font-bold">{value ?? "—"}</span>
        <span className="ml-0.5 text-[16px] text-(--c-muted)">{unit}</span>
      </dd>
      {note && <dd className="mt-1 text-[14px] text-(--c-muted)">{note}</dd>}
    </div>
  );
}

// 숫자 요약 카드 줄
export function StatGrid({ columns, children }: { columns: 1 | 2 | 3; children: ReactNode }) {
  const cols = { 1: "grid-cols-1", 2: "grid-cols-2", 3: "grid-cols-3" }[columns];
  return <dl className={`grid gap-3 ${cols}`}>{children}</dl>;
}

export type AttendanceRow = {
  id: string;
  name: string;
  cohort: number | null;
  marks: boolean[];
  count: number;
  completed: boolean;
};

// 출석 표 (design.md 6-3): 카드 하나에 담고 줄 사이는 흰 선. 한 줄 = 한 멤버, 칸 = 회차
// 회차가 많아 폭을 넘으면 표만 옆으로 밀고, 이름 칸은 왼쪽에 고정한다
export function AttendanceTable({
  rows,
  sessions,
  showCompletion,
}: {
  rows: AttendanceRow[];
  sessions: { number: number; hint?: string }[];
  showCompletion: boolean;
}) {
  return (
    <div className="overflow-x-auto rounded-[8px] bg-(--c-surface)">
      <table className="w-full border-collapse whitespace-nowrap tabular-nums">
        <thead>
          <tr className="h-12 text-[14px] text-(--c-muted)">
            <th scope="col" className="sticky left-0 bg-(--c-surface) pl-4 text-left font-normal">
              이름
            </th>
            {sessions.map((s) => (
              <th key={s.number} scope="col" title={s.hint} className="w-9 min-w-9 text-center font-normal">
                {s.number}회
              </th>
            ))}
            <th scope="col" className="w-12 text-center font-normal">횟수</th>
            {showCompletion && (
              <th scope="col" className="w-16 pr-4 text-right font-normal">
                <span className="sr-only">완주</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((m) => (
            <tr key={m.id} className="h-12 border-t border-(--c-bg) text-[16px]">
              <th scope="row" className="sticky left-0 bg-(--c-surface) pr-3 pl-4 text-left font-medium">
                {m.name}{" "}
                <span className="text-[14px] font-normal text-(--c-muted)">
                  {m.cohort ? `${m.cohort}기` : "기수 없음"}
                </span>
              </th>
              {m.marks.map((on, i) => (
                <td key={i}>
                  <span className="flex justify-center">
                    <Mark on={on} />
                  </span>
                </td>
              ))}
              <td className="text-center font-semibold">{m.count}</td>
              {showCompletion && <td className="pr-4 text-right">{m.completed && <Badge />}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export type SessionStatus = "upcoming" | "today" | "live" | "ended";
export type SessionItem = { id: string; number: number; when: string; window: string; status?: SessionStatus };

// 회차 상태 뱃지 (design.md 5-16)
// 예정 = 날짜가 남은 회차, 오늘 = 오늘 있는데 아직 체크 시간 전, 진행 = 지금 체크 시간 안, 종료 = 체크 시간이 지남
// 주색 바탕은 완주 뱃지에만 쓰므로 여기에는 쓰지 않는다 (진행의 점만 주색)
const SESSION_BADGE: Record<SessionStatus, { label: string; className: string }> = {
  upcoming: { label: "예정", className: "bg-(--c-bg) text-(--c-muted)" },
  today: { label: "오늘", className: "bg-(--c-bg) text-(--c-text) ring-1 ring-(--c-text) ring-inset" },
  live: { label: "진행", className: "bg-(--c-text) text-(--c-bg)" },
  ended: { label: "종료", className: "bg-(--c-surfacePressed) text-(--c-muted)" },
};

// 뱃지 모양 (design.md 5-7·5-16): 높이 24, 좌우 8, 글자 12/700, 모서리 6
const BADGE_SHAPE = "inline-flex h-6 shrink-0 items-center gap-1 rounded-[6px] px-2 text-[12px] font-bold";

export function SessionBadge({ status }: { status: SessionStatus }) {
  const { label, className } = SESSION_BADGE[status];
  return (
    <span className={`${BADGE_SHAPE} ${className}`}>
      {/* 진행 중은 주색 점 하나로 '지금'을 한 번 더 알린다 */}
      {status === "live" && <span aria-hidden className="size-1.5 rounded-full bg-(--c-primary)" />}
      {label}
    </span>
  );
}

// 누가 쓰는지 뱃지 (랜딩 장면): 회차 상태 뱃지와 같은 모양·색 규칙을 빌려 쓴다
// 운영자 = 검정 바탕 흰 글자, 멤버 = 흰 바탕 검정 글자 + text 1px 선. 주색은 쓰지 않는다
export type Role = "운영자" | "멤버";
const ROLE_BADGE: Record<Role, string> = {
  운영자: "bg-(--c-text) text-(--c-bg)",
  멤버: "bg-(--c-bg) text-(--c-text) ring-1 ring-(--c-text) ring-inset",
};

export function RoleBadge({ role }: { role: Role }) {
  return <span className={`${BADGE_SHAPE} ${ROLE_BADGE[role]}`}>{role}</span>;
}

// 회차 목록: 카드 하나, 줄 사이 흰 선
export function SessionList({ sessions }: { sessions: SessionItem[] }) {
  return (
    <ul className="rounded-[8px] bg-(--c-surface)">
      {sessions.map((x) => (
        <li
          key={x.id}
          className="flex items-center justify-between gap-3 px-4 py-3 tabular-nums not-first:border-t not-first:border-(--c-bg)"
        >
          <span className="flex min-w-0 flex-col">
            <span className="text-[16px] whitespace-nowrap">
              <span className="font-semibold">{x.number}회차</span>
              <span className="ml-2">{x.when}</span>
            </span>
            <span className="text-[14px] text-(--c-muted)">체크 시간 {x.window}</span>
          </span>
          {x.status && <SessionBadge status={x.status} />}
        </li>
      ))}
    </ul>
  );
}

// 큰 ✓ 결과 (design.md 5-8 [가정]): 할 일이 끝났음을 화면 가운데 크게 보여 준다
export function ResultHero({ title, description }: { title: string; description?: string }) {
  return (
    <div role="status" className="flex flex-1 flex-col items-center justify-center gap-4 py-12 text-center">
      <span aria-hidden className="flex size-16 items-center justify-center rounded-full bg-(--c-text) text-(--c-bg)">
        <CheckIcon size={32} weight={2.5} />
      </span>
      <div className="flex flex-col gap-1">
        <p className="text-[24px] leading-[1.3] font-bold">{title}</p>
        {description && <Muted>{description}</Muted>}
      </div>
    </div>
  );
}

// 순서 안내 카드: 1. 2. 번호 붙은 짧은 안내
export function Steps({ items }: { items: ReactNode[] }) {
  return (
    <Card as="ol" className="flex flex-col gap-2 text-[14px]">
      {items.map((item, i) => (
        <li key={i}>
          <span className="font-semibold">{i + 1}.</span> {item}
        </li>
      ))}
    </Card>
  );
}

// 내 계정 줄: 이메일 + 오른쪽 동작(로그아웃 버튼)
export function AccountBar({ email, action }: { email: string; action: ReactNode }) {
  return (
    <footer className="flex items-center justify-between gap-3 border-t border-(--c-surface) pt-4 text-[14px] text-(--c-muted)">
      <span className="min-w-0 truncate">{email}</span>
      {action}
    </footer>
  );
}

// 결과 알림 (design.md 5-8): 화면 아래 검정 띠, 앞에 ✓. 3초 뒤 사라진다 (globals.css의 toast-out)
// stay: 사라지지 않게 한다 (실험실에서 계속 보여 줄 때)
// inline: 화면 아래에 띄우지 않고 그 자리에 둔다 (랜딩 미리보기 안). 저절로 사라지지 않는다
export function Toast({ stay, inline, children }: { stay?: boolean; inline?: boolean; children: ReactNode }) {
  const place = inline
    ? "w-full"
    : "fixed inset-x-0 bottom-6 z-10 mx-auto w-[calc(100%-40px)] max-w-[440px]";
  const motion =
    stay || inline ? "" : "animate-[toast-out_3.3s_ease_forwards] motion-reduce:animate-[toast-out_3.3s_step-end_forwards]";
  return (
    <div
      role="status"
      className={`${place} flex h-12 items-center gap-2 rounded-[8px] bg-(--c-text) px-4 text-[14px] font-medium text-(--c-bg) ${motion}`}
    >
      <CheckIcon size={16} weight={2.5} />
      {children}
    </div>
  );
}

// 오류 알림 (design.md 5-8 오류판): 토스트와 같은 자리(화면 아래)에 옅은 빨강 상자.
// 오류는 읽을 시간이 필요하므로 저절로 사라지지 않는다
export function ErrorToast({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-6 z-10 mx-auto w-[calc(100%-40px)] max-w-[440px] rounded-[8px] bg-(--c-dangerSoft) p-4">
      <ErrorText>{children}</ErrorText>
    </div>
  );
}

// 멤버 카드: 누구로 체크하는지 보여 준다 (예: 김민수 님 / 지난번 이름으로 체크해요)
export function MemberCard({ name, description }: { name: string; description?: string }) {
  return (
    <Card className="flex flex-col gap-1">
      <p className="text-[18px] font-semibold">{name} 님</p>
      {description && <p className="text-[14px] text-(--c-muted)">{description}</p>}
    </Card>
  );
}

// 입력칸 + 뒤 단위 글자 한 줄 (예: [3] 회 이상 출석하면 완주)
export function InputWithUnit({ unit, children }: { unit: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      {children}
      <span className="text-[16px]">{unit}</span>
    </div>
  );
}

// 고른 값 한 줄 요약 16/600 가운데 (예: 12월 15일 (화) 20:30). 바뀌면 화면 읽기 프로그램이 읽어 준다
export function PickedSummary({ children }: { children: ReactNode }) {
  return (
    <p className="text-center text-[16px] font-semibold tabular-nums" aria-live="polite">
      {children}
    </p>
  );
}

// 접히고 펼쳐지는 칸 (design.md 5-19): 높이가 0 ↔ 원래 높이로 부드럽게 바뀐다.
// 접혀 있는 동안은 누르거나 키보드로 갈 수 없다(inert). 움직임 줄이기 설정이면 바로 바뀐다
export function Reveal({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div
      inert={!open}
      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
      }`}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

export function ChevronDownIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M5 9l7 7 7-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// 불러오는 중 글자
export function Loading() {
  return <p className="text-[14px] text-(--c-muted)">불러오는 중…</p>;
}
