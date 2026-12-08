import localFont from "next/font/local";
import Link from "next/link";

// 랜딩 화면: 처음 들어온 사람에게 무슨 서비스인지 알려 주고 시작하기로 보낸다.
// - 로그인하지 않아도 보인다 (proxy.ts는 /groups만 막는다).
// - 입력칸이 없어서 이메일 같은 개인정보를 받지 않는다.
// - docs/design.md의 토큰(app/globals.css @theme)과 주 버튼 규칙(4-1)만 쓴다.

// SUIT Variable은 이 화면에서만 불러온다. 다른 화면은 아직 디자인을 입히기 전이다.
const suit = localFont({
  src: "./fonts/SUIT-Variable.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-suit-variable",
});

export default function LandingPage() {
  return (
    <div
      className={`${suit.variable} flex flex-1 flex-col break-keep bg-bg font-suit text-text`}
    >
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-12 px-4 py-12">
        <div className="flex flex-col gap-3">
          <h1 className="text-display">모임 출석</h1>
          <p className="text-title">
            멤버가 링크로 직접 출석을 체크하면, 완주 여부까지 바로 보여 주는
            출석 서비스예요.
          </p>
          <p className="text-body text-text-muted">
            멤버가 있는 정기 모임 운영자를 위해 만들었어요. 매주 출석을 옮겨
            적고 월말에 다시 세는 일을 덜어 드려요.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {/* 주 버튼 (design.md 4-1): 화면에 하나만 둔다 */}
          <Link
            href="/groups"
            className="flex h-14 w-full items-center justify-center rounded-md bg-primary text-body-lg text-on-primary active:bg-primary-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            시작하기
          </Link>
          <p className="text-center text-caption text-text-muted">
            운영자만 로그인해요. 멤버는 받은 출석 링크로 바로 체크해요.
          </p>
        </div>
      </main>
    </div>
  );
}
