// 멤버 출석 체크 화면 틀 (시안 A — 가운데 카드 하나)
// 위에 모임 이름과 제목, 아래 카드 한 장. 상태가 바뀌어도 카드 자리는 그대로다.
import { Notice } from "../../_ui/ui";

export function CheckCard({
  groupName,
  title,
  children,
}: {
  groupName?: string; // 없는 링크처럼 모임을 모르면 머리를 빼고 카드만 보인다
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6">
      {groupName && title && (
        <header className="flex flex-col gap-1 text-center">
          <p className="text-small text-text-muted">{groupName}</p>
          <h1 className="text-title font-bold">{title}</h1>
        </header>
      )}
      <section className="flex flex-col gap-5 rounded-lg bg-card p-5">
        {children}
      </section>
    </div>
  );
}

// 체크 시간이 아닐 때 카드 안 내용
export function ClosedMessage({ next }: { next?: string | null }) {
  return (
    <div className="flex flex-col gap-2 py-4 text-center">
      <p className="text-heading font-semibold">지금은 체크 시간이 아니에요</p>
      {next !== undefined && (
        <p className="text-small text-text-muted">
          {next ? `다음 체크는 ${next}부터예요` : "예정된 회차가 없어요"}
        </p>
      )}
    </div>
  );
}

// 없는 링크일 때 카드 안 내용
export function InvalidLinkMessage() {
  return (
    <>
      <Notice kind="error">없는 출석 링크예요</Notice>
      <p className="text-small text-text-muted">
        운영자에게 받은 링크가 맞는지 다시 확인해 주세요.
      </p>
    </>
  );
}
