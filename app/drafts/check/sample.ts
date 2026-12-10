// 멤버 출석 체크 시안용 예시 데이터와 상태 (S5·S6). DB를 읽지 않는다.

export const CHECK_STATES = [
  { key: "new", label: "처음 체크" },
  { key: "returning", label: "다시 온 멤버" },
  { key: "done", label: "체크됨" },
  { key: "already", label: "이미 체크함" },
  { key: "no-cohort", label: "기수 안 고름" },
  { key: "duplicate", label: "같은 이름" },
  { key: "closed", label: "체크 시간 아님" },
  { key: "invalid", label: "없는 링크" },
] as const;

export type CheckDraftState = (typeof CHECK_STATES)[number]["key"];

export const SAMPLE_CHECK = {
  groupName: "화요일 저녁 독서 모임",
  sessionLabel: "5회차",
  sessionTime: "12월 8일 (화) 20:30",
  nextOpens: "12월 15일 (화) 20:00",
  memberName: "김민수",
  memberCohort: 1,
};

export const DUPLICATE_MESSAGE =
  "같은 기수에 이미 있는 이름이에요. 구별할 수 있게 다른 이름을 넣어 주세요 (예: 김민수(디자인))";
