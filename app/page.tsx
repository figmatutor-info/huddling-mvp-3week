import {
  HeroBand,
  HeroEyebrow,
  HeroTitle,
  SceneStack,
  Page,
  PcActions,
  PrimaryLink,
  Scene,
  StickyActions,
} from "@/app/_components/ui";
import { Logo } from "@/app/_components/logo";
import {
  PhoneCheckDemo,
  PhoneLinkDemo,
  PhoneStatusDemo,
} from "./landing-demos";

// 랜딩 화면: 처음 들어온 사람에게 무슨 서비스인지 알려 준다.
// 로그인하지 않아도 보인다(proxy.ts는 /groups만 막는다). 개인정보는 받지 않는다.
// 문장은 docs/04_prd.md의 문제·타겟·핵심 흐름(모임 만들기 → 출석 체크 → 출석 현황)에서 가져왔다.
// 끌리게: 운영자·멤버가 각자 쓰는 장면 3개를, 실제 화면 부품으로 만든 미리보기로 보여 준다.
// 미리보기 안에서는 마우스 커서가 움직이며 쓰는 흐름이 저절로 반복된다 (landing-demos.tsx).

export default function LandingPage() {
  return (
    <>
      {/* 맨 위 히어로: 배경 띠로 아래 장면들과 나눈다 */}
      <HeroBand>
        {/* PC에서는 로고 36·소개 20으로 키워 48 제목과 비율을 맞춘다 (design.md 6-5) */}
        <Logo className="lg:mb-2 lg:h-logo-lg lg:w-auto" />
        <HeroEyebrow>온라인 정기 모임 운영자를 위한 출석 체크</HeroEyebrow>
        {/* 한 줄에 다 안 들어가면 쉼표 뒤에서 줄을 바꾼다 (덩어리째 다음 줄로) */}
        <HeroTitle>
          <span className="inline-block">링크만 공유하면,</span>{" "}
          <span className="inline-block">출석부가 알아서 채워져요</span>
        </HeroTitle>
        {/* PC에서만: 첫 화면에 시작하기 (휴대폰은 아래 고정 버튼) */}
        <PcActions className="mt-6">
          <PrimaryLink href="/groups">시작하기</PrimaryLink>
        </PcActions>
      </HeroBand>

      <Page fill wide>
        <SceneStack>
          <Scene
            who="운영자"
            textRight
            title="모임 만들고, 링크 하나만 공유하세요"
            description={["모임을 만들면 출석 링크가 바로 생겨요.", "단톡방에 한 번 공유하면 매주 같은 링크로 체크해요."]}
          >
            <PhoneLinkDemo label="운영자 휴대폰 · 모임 만들기부터 링크 복사까지" />
          </Scene>

          <Scene
            who="멤버"
            title="눌러서 체크하면 끝"
            description={["앱 설치·로그인 없이 링크로 체크해요.", "처음 한 번만 이름을 남기면 다음 주부터는 버튼만 눌러요."]}
          >
            <PhoneCheckDemo label="멤버 휴대폰 · 단톡방에서 출석 링크를 연 화면" />
          </Scene>

          <Scene
            who="운영자"
            textRight
            title="완주자가 바로 보여요"
            description={["출석 현황 칸만 누르면 돼요.", "직접 세지 않아도 완주한 멤버에게 배지가 붙어 있어요."]}
          >
            <PhoneStatusDemo label="운영자 휴대폰 · 출석 현황" />
          </Scene>
        </SceneStack>

        {/* 휴대폰에서만(PC는 숨김): 내려도 늘 보인다. 로그인했으면 내 모임으로, 안 했으면 proxy.ts가 로그인 화면으로 보낸다 */}
        <StickyActions>
          <PrimaryLink href="/groups">시작하기</PrimaryLink>
        </StickyActions>
      </Page>
    </>
  );
}
