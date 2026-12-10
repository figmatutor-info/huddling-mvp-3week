// 로그인 시안의 상태 (S1)
export const LOGIN_STATES = [
  { key: "idle", label: "기본" },
  { key: "invalid", label: "이메일 형식 오류" },
  { key: "expired", label: "링크 만료" },
  { key: "sent", label: "메일 보냄" },
] as const;

export type LoginDraftState = (typeof LOGIN_STATES)[number]["key"];

export const SAMPLE_LOGIN_EMAIL = "organizer@example.com";
