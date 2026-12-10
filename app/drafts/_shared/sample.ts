// 시안용 예시 데이터 (DB를 읽지 않는다)
// supabase/examples/key_screens_seed.sql의 "화요일 저녁 독서 모임"과 같은 출석이다.
// [가정] 기수 선택이 동작하는 걸 보이려고 기수만 섞었다 (예시 SQL은 5명 모두 1기).
import {
  summarizeAttendance,
  type AttendanceRecord,
  type AttendanceSummary,
} from "@/lib/attendance-summary";

export const SAMPLE_GROUP = {
  name: "화요일 저녁 독서 모임",
  completionMin: 3 as number | null,
};

export const SESSION_NUMBERS = [1, 2, 3, 4];

const MEMBERS: { id: string; name: string; cohort: number | null; came: number[] }[] = [
  { id: "m1", name: "김민수", cohort: 1, came: [1, 2, 3, 4] },
  { id: "m2", name: "이지은", cohort: 1, came: [1, 2, 4] },
  { id: "m3", name: "정하늘", cohort: 2, came: [1, 2, 3] },
  { id: "m4", name: "박서준", cohort: 2, came: [1, 3] },
  { id: "m5", name: "최유나", cohort: 3, came: [2] },
  { id: "m6", name: "한도윤", cohort: null, came: [3, 4] },
];

export const COHORTS = [1, 2, 3, 4, 5];

// 주소의 ?cohort=2 를 읽는다. 1~5가 아니면 "전체"(null)
export function parseCohort(value: string | string[] | undefined): number | null {
  const n = Number(Array.isArray(value) ? value[0] : value);
  return COHORTS.includes(n) ? n : null;
}

// 고른 기수의 멤버만으로 요약과 표를 다시 계산한다 [가정: design.md 6-1-1]
// "기수 없음" 멤버는 "전체"에서만 보인다.
export function sampleSummary(cohort: number | null): AttendanceSummary {
  const records: AttendanceRecord[] = MEMBERS.filter(
    (m) => cohort === null || m.cohort === cohort,
  ).flatMap((m) =>
    m.came.map((sessionNumber) => ({
      memberId: m.id,
      memberName: m.name,
      memberCohort: m.cohort,
      sessionNumber,
    })),
  );
  return summarizeAttendance(records, SESSION_NUMBERS, SAMPLE_GROUP.completionMin);
}
