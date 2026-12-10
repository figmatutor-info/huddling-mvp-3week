import { Suspense } from "react";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { formatSeoulDateTime, getCheckWindow } from "@/lib/check-window";
import { MEMBER_DEVICE_COOKIE, hashDeviceToken } from "@/lib/member-device";
import { CheckPanel, type ReturningMember } from "./check-panel";
import { CheckCard, ClosedMessage, InvalidLinkMessage } from "./check-card";
import { DarkScreen, Notice } from "../../_ui/ui";

// 멤버가 여는 출석 체크 화면 (시안 A — 가운데 카드). 로그인이 필요 없다(D1).
export default function CheckPage({ params }: PageProps<"/c/[token]">) {
  return (
    <DarkScreen className="pt-8 pb-8">
      <Suspense fallback={<p className="text-small text-text-muted">불러오는 중…</p>}>
        {params.then(({ token }) => (
          <CheckContent token={token} />
        ))}
      </Suspense>
    </DarkScreen>
  );
}

type CheckPageInfo =
  | { status: "invalid" }
  | { status: "open"; group_name: string; session_number: number }
  | { status: "closed"; group_name: string; next_starts_at: string | null };

async function CheckContent({ token }: { token: string }) {
  // 멤버는 표를 직접 읽지 못한다. 링크값이 맞을 때 필요한 정보만 알려 주는 DB 함수를 부른다.
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_check_page", {
    p_token: token,
  });

  if (error) {
    return (
      <CheckCard>
        <Notice kind="error">화면을 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요</Notice>
      </CheckCard>
    );
  }

  const info = data as CheckPageInfo;

  if (info.status === "invalid") {
    return (
      <CheckCard>
        <InvalidLinkMessage />
      </CheckCard>
    );
  }

  if (info.status === "closed") {
    // 다음 체크는 다음 회차 시작 30분 전부터 열린다(D6)
    const nextOpensAt = info.next_starts_at
      ? getCheckWindow(new Date(info.next_starts_at)).opensAt
      : null;
    return (
      <CheckCard groupName={info.group_name} title="출석 체크">
        <ClosedMessage next={nextOpensAt ? formatSeoulDateTime(nextOpensAt) : null} />
      </CheckCard>
    );
  }

  return (
    <CheckPanel
      token={token}
      groupName={info.group_name}
      sessionLabel={`${info.session_number}회차`}
      returning={await findReturningMember(token)}
    />
  );
}

// S6: 이 브라우저가 기억하는 멤버(쿠키)가 이 모임에 있으면 이름과 "이미 체크했는지"를 가져온다.
// 쿠키는 이 모임의 링크 주소에서만 보내지고, DB도 이 모임 안에서만 멤버를 찾는다.
async function findReturningMember(
  token: string,
): Promise<ReturningMember | null> {
  const deviceToken = (await cookies()).get(MEMBER_DEVICE_COOKIE)?.value;
  if (!deviceToken) return null;

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_returning_member", {
    p_token: token,
    p_token_hash: hashDeviceToken(deviceToken),
  });
  if (error || !data) return null; // 못 찾으면 처음 온 멤버처럼 이름을 받는다

  const member = data as { member_name: string; already_checked: boolean };
  return {
    memberName: member.member_name,
    alreadyChecked: member.already_checked,
  };
}
