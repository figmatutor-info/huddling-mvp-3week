// 출석 현황 시안 전용 레이아웃 (/drafts/a, /drafts/b)
// 지금 화면(/groups...)에는 영향을 주지 않는다. SUIT 글꼴도 이 아래 주소에서만 불러온다.
export default function DraftsLayout({ children }: LayoutProps<"/drafts">) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-bg font-suit text-body text-text">
      {/* React 19: <link precedence>는 <head>로 옮겨져 한 번만 들어간다 */}
      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@2/fonts/variable/woff2/SUIT-Variable.css"
        precedence="default"
      />
      {children}
    </div>
  );
}
