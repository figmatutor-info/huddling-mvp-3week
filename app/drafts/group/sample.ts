// 모임 화면 시안용 예시 데이터와 상태 (S2·S4). DB를 읽지 않는다.

export const GROUP_STATES = [
  { key: "normal", label: "기본" },
  { key: "no-sessions", label: "회차 없음" },
  { key: "copied", label: "복사함" },
  { key: "form-error", label: "회차 날짜 빠짐" },
  { key: "not-allowed", label: "볼 수 없는 모임" },
] as const;

export type GroupDraftState = (typeof GROUP_STATES)[number]["key"];

export const SAMPLE_GROUP_DETAIL = {
  name: "화요일 저녁 독서 모임",
  completionMin: 3 as number | null,
  // [가정] 배포 주소는 예시. 실제로는 NEXT_PUBLIC_SITE_URL 또는 접속한 주소
  checkUrl: "https://example.vercel.app/c/3f9a2c7e51b84d06a1e9c3b27f4d8a6e",
  memberCount: 6,
};

// 체크 시간: 시작 30분 전 ~ 시작 3시간 후 (D6)
export const SAMPLE_SESSIONS = [
  { number: 1, date: "11월 10일 (화)", time: "20:30", window: "20:00 ~ 23:30" },
  { number: 2, date: "11월 17일 (화)", time: "20:30", window: "20:00 ~ 23:30" },
  { number: 3, date: "11월 24일 (화)", time: "20:30", window: "20:00 ~ 23:30" },
  { number: 4, date: "12월 1일 (화)", time: "20:30", window: "20:00 ~ 23:30" },
];
