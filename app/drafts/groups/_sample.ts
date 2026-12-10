// [내 모임 목록] 시안용 예시 데이터 (DB를 읽지 않는다)
// [가정] 회차 수·멤버 수·최근 회차는 지금 목록 화면에 없는 정보다. 시안에서 보여 줄지 고르려고 넣었다.

export type SampleGroup = {
  id: string;
  name: string;
  completionMin: number | null; // 비어 있으면 완주 기준 없음 (D3)
  sessionCount: number;
  memberCount: number; // 한 번이라도 출석한 사람 (D9)
  lastSession: string | null; // 가장 최근 회차 (한국 시간 표시용 글자)
};

export const SAMPLE_EMAIL = "organizer@example.com";

export const SAMPLE_GROUPS: SampleGroup[] = [
  {
    id: "g1",
    name: "화요일 저녁 독서 모임",
    completionMin: 3,
    sessionCount: 4,
    memberCount: 6,
    lastSession: "12월 1일 (화) 20:30",
  },
  {
    id: "g2",
    name: "12월 송년 번개",
    completionMin: null,
    sessionCount: 1,
    memberCount: 12,
    lastSession: "12월 5일 (토) 19:00",
  },
  {
    id: "g3",
    name: "목요일 아침 영어 스터디",
    completionMin: null,
    sessionCount: 0,
    memberCount: 0,
    lastSession: null,
  },
];

// ?state=empty → 모임이 하나도 없는 화면, ?state=error → 입력 오류 예시
export type DraftState = "normal" | "empty" | "error";
export function parseState(value: string | string[] | undefined): DraftState {
  const v = Array.isArray(value) ? value[0] : value;
  return v === "empty" || v === "error" ? v : "normal";
}

export function completionText(min: number | null) {
  return min ? `${min}회 이상 출석하면 완주` : "완주 기준 없음";
}
