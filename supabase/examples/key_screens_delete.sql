-- 키스크린 확인용 예시 데이터 한 번에 지우기
-- Supabase SQL Editor에서 실행한다. key_screens_seed.sql로 넣은 것만 지운다.
--
-- 예시 모임 2개를 고정된 ID로 지우면, 그 모임에 딸린 것이 함께 지워진다(on delete cascade):
--   운영자 등록(group_operators) · 회차(sessions) · 멤버(members) · 출석(attendances) · 멤버 기기 표시(member_devices)
-- 내 계정과 내가 앱에서 직접 만든 다른 모임은 지우지 않는다.
-- 예시 모임에서 직접 체크해 본 출석도 같은 모임이라 함께 지워진다.

delete from public.groups
where id in (
  'e5a1d000-0000-4000-8000-000000000001',  -- 화요일 저녁 독서 모임 (채워진 모임)
  'e5a1d000-0000-4000-8000-000000000002'   -- 목요일 아침 영어 스터디 (빈 모임)
);

-- 지운 결과 확인: 0이 나오면 예시 데이터가 남아 있지 않다
select count(*) as 남은_예시_모임
from public.groups
where id in ('e5a1d000-0000-4000-8000-000000000001', 'e5a1d000-0000-4000-8000-000000000002');
