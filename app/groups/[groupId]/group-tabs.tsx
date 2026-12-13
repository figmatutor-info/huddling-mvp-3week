import { SegmentedControl } from "@/app/_components/ui";

// 정기 모임 상세의 두 보기: 회차 정보(/groups/ID) | 출석 현황(/groups/ID/attendance)
export function GroupTabs({ groupId, current }: { groupId: string; current: "sessions" | "attendance" }) {
  const sessions = `/groups/${groupId}`;
  const attendance = `/groups/${groupId}/attendance`;
  return (
    <SegmentedControl
      label="모임 보기"
      items={[
        { href: sessions, label: "회차 정보" },
        { href: attendance, label: "출석 현황" },
      ]}
      current={current === "sessions" ? sessions : attendance}
    />
  );
}
