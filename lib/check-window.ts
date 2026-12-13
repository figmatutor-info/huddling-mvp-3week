// 회차의 체크 시간 계산과 한국 시간 표시 (D6)
// 체크 시간은 저장하지 않고, 시작 시각으로 그때그때 계산한다.

export const CHECK_OPENS_BEFORE_MINUTES = 30; // 시작 30분 전부터
export const CHECK_CLOSES_AFTER_MINUTES = 180; // 시작 3시간 후까지

const MINUTE = 60 * 1000;
const TIME_ZONE = "Asia/Seoul";

export function getCheckWindow(startsAt: Date) {
  return {
    opensAt: new Date(startsAt.getTime() - CHECK_OPENS_BEFORE_MINUTES * MINUTE),
    closesAt: new Date(startsAt.getTime() + CHECK_CLOSES_AFTER_MINUTES * MINUTE),
  };
}

// 한국 시간 기준 날짜 칸 나누기
function seoulParts(date: Date) {
  const parts = new Intl.DateTimeFormat("ko-KR", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return {
    ymd: `${get("year")}-${get("month")}-${get("day")}`,
    month: get("month"),
    day: get("day"),
    time: `${get("hour")}:${get("minute")}`,
  };
}

// 예: "12월 9일 20:30"
export function formatSeoulDateTime(date: Date) {
  const p = seoulParts(date);
  return `${p.month}월 ${p.day}일 ${p.time}`;
}

// 예: "20:00~23:30", 자정을 넘으면 "21:30~다음 날 01:00"
export function formatCheckWindow(startsAt: Date) {
  const { opensAt, closesAt } = getCheckWindow(startsAt);
  const open = seoulParts(opensAt);
  const close = seoulParts(closesAt);
  const closeLabel =
    open.ymd === close.ymd ? close.time : `다음 날 ${close.time}`;
  return `${open.time}~${closeLabel}`;
}

// 입력값 모양의 한국 날짜·시각. 예: { date: "2026-12-09", time: "20:30" }
export function toSeoulInputs(date: Date) {
  const p = seoulParts(date);
  const [y, m, d] = p.ymd.split("-");
  return { date: `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`, time: p.time };
}

// 다음 회차의 처음 고른 값: 지난 회차 + 1주(같은 요일·시각). 그날이 이미 지났으면 다음 주로 넘긴다.
// 회차가 없으면 오늘 20:00.
export function suggestNextSession(lastStartsAt: Date | null, now: Date) {
  const today = toSeoulInputs(now).date;
  if (!lastStartsAt) return { date: today, time: "20:00", today };
  const WEEK = 7 * 24 * 60 * MINUTE;
  let next = new Date(lastStartsAt.getTime() + WEEK);
  while (toSeoulInputs(next).date < today) next = new Date(next.getTime() + WEEK);
  return { ...toSeoulInputs(next), today };
}
