import type { Metadata } from "next";
import "./globals.css";

// 글꼴: SUIT Variable 하나만 쓴다 (docs/design.md 3-1).
// 글꼴 제작자가 공개한 CDN 주소에서 불러온다. 파일을 저장소에 넣지 않아도 된다.
const SUIT_STYLESHEET =
  "https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@2/fonts/variable/woff2/SUIT-Variable.css";

export const metadata: Metadata = {
  title: "모임 출석",
  description: "정기 모임 셀프 출석·완주 판정",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        {/* React 19: precedence를 주면 <head>로 옮겨지고 한 번만 불러온다 */}
        <link rel="stylesheet" href={SUIT_STYLESHEET} precedence="default" />
        {children}
      </body>
    </html>
  );
}
