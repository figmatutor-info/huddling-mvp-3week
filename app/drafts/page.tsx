// 시안 목록 (뒤로 가기가 돌아올 곳)
import Link from "next/link";

const DRAFTS = [
  { href: "/drafts/a", title: "출석 현황 A — 한 장짜리 표", desc: "한 줄에 한 사람, 칸은 회차. 여러 사람을 한눈에 비교해요." },
  { href: "/drafts/b", title: "출석 현황 B — 멤버 카드 목록", desc: "완주한 사람과 아직인 사람을 나눠서, 한 사람씩 카드로 봐요." },
  { href: "/drafts/groups/a", title: "내 모임 목록 A — 모임 카드", desc: "모임마다 카드 한 장. 만들기는 목록 아래에 있어요." },
  { href: "/drafts/groups/b", title: "내 모임 목록 B — 만들기 먼저, 한 장 목록", desc: "만들기를 위에 두고, 목록은 가는 선으로 나눈 한 장으로 봐요." },
  { href: "/drafts/login/a", title: "로그인 A — 가운데 카드", desc: "카드 하나에 이메일 칸과 버튼. 보내면 카드가 ✓ 결과로 바뀌어요." },
  { href: "/drafts/login/b", title: "로그인 B — 한 단계 + 아래 고정 버튼", desc: "큰 제목과 이메일 칸, 버튼은 화면 아래. 보내면 다음 할 일 2단계를 안내해요." },
  { href: "/drafts/group/a", title: "모임 화면 A — 할 일 카드", desc: "출석 링크 카드, 회차 카드(만들기 + 목록)로 나눠요." },
  { href: "/drafts/group/b", title: "모임 화면 B — 현황 먼저", desc: "요약 숫자 → 링크 한 줄 → 회차 표 → 맨 아래 다음 회차 만들기." },
  { href: "/drafts/check/a", title: "멤버 출석 체크 A — 가운데 카드", desc: "모임·회차 제목 아래 카드 한 장에 이름·기수·체크." },
  { href: "/drafts/check/b", title: "멤버 출석 체크 B — 티켓 + 아래 고정 버튼", desc: "큰 제목, 버튼은 화면 아래. 체크가 끝나면 티켓 카드로 바뀌어요." },
];

export default function DraftsIndex() {
  return (
    <main className="mx-auto flex w-full max-w-member flex-col gap-6 px-4 pt-8 pb-8">
      <h1 className="text-title font-bold">출석 현황 시안</h1>
      <ul className="flex flex-col gap-3">
        {DRAFTS.map((d) => (
          <li key={d.href}>
            <Link
              href={d.href}
              className="flex flex-col gap-1 rounded-lg border border-line bg-card p-5 outline-none active:bg-card-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
            >
              <span className="text-heading font-semibold">{d.title}</span>
              <span className="text-small text-text-muted">{d.desc}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
