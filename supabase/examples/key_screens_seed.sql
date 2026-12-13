-- 키스크린 확인용 예시 데이터 넣기
-- Supabase SQL Editor에서 실행한다. 지울 때는 같은 폴더의 key_screens_delete.sql을 실행한다.
--
-- 넣는 것 (decisions D3·D9·D12, slices S2·S4·S5·S8 기준)
--   1) 데이터가 채워진 모임 "화요일 저녁 독서 모임" (완주 기준 3회 이상)
--      - 회차 4개: 1~4회차, 2026-11-10 ~ 12-01 매주 화요일 20:30 (모두 지난 회차라 체크 링크는 "체크 시간 아님")
--      - 멤버 6명: 1기 2명 · 2기 2명 · 3기 1명 · 기수 없음 1명. 모임에는 기수가 없고 기수는 멤버 정보다(D3·D12)
--      - 출석: 완주 3명(4회·3회·3회) + 못 한 3명(2회·1회·1회) → 완주 3명 / 출석한 멤버 6명 · 완주율 50%
--   2) 아무것도 없는 모임 "목요일 아침 영어 스터디" (완주 기준 없음, 회차·멤버·출석 없음)
--   두 모임 모두 아래 이메일 계정이 운영자다.
--
-- 지금 DB 구조를 바꾸지 않는다. 표에 줄만 넣는다.
-- 두 번 실행하면 "이미 있어요" 오류로 멈추고 아무것도 넣지 않는다.

do $$
declare
  -- ▼ 여기만 고친다: 운영자로 로그인하는 내 이메일 (로그인 링크를 한 번이라도 받은 이메일)
  v_email   text := '내-이메일@example.com';
  -- ▲

  v_user_id uuid;
  -- 나중에 한 번에 지울 수 있게 고정된 ID를 쓴다 (key_screens_delete.sql과 같은 값)
  v_full    uuid := 'e5a1d000-0000-4000-8000-000000000001';  -- 채워진 모임
  v_empty   uuid := 'e5a1d000-0000-4000-8000-000000000002';  -- 빈 모임
begin
  select id into v_user_id from auth.users where lower(email) = lower(btrim(v_email));
  if v_user_id is null then
    raise exception '이 이메일의 계정이 없어요: %. 맨 위 v_email을 내 운영자 이메일로 바꿔 주세요.', v_email;
  end if;

  if exists (select 1 from public.groups where id in (v_full, v_empty)) then
    raise exception '예시 데이터가 이미 있어요. 다시 넣으려면 key_screens_delete.sql을 먼저 실행해 주세요.';
  end if;

  -- 1) 정기 모임 2개 + 운영자 등록 (출석 링크값은 앱과 같은 방식의 64자리 무작위 값)
  insert into public.groups (id, name, completion_min, check_token, created_by, created_at) values
    (v_full,  '화요일 저녁 독서 모임',   3,
     replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', ''),
     v_user_id, '2026-11-03 10:00+09'),
    (v_empty, '목요일 아침 영어 스터디', null,
     replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', ''),
     v_user_id, '2026-12-08 10:00+09');

  insert into public.group_operators (group_id, user_id) values
    (v_full, v_user_id),
    (v_empty, v_user_id);

  -- 2) 회차 4개 (채워진 모임만)
  insert into public.sessions (id, group_id, number, starts_at, created_by, created_at) values
    ('e5a1d000-0000-4000-8001-000000000001', v_full, 1, '2026-11-10 20:30+09', v_user_id, '2026-11-09 12:00+09'),
    ('e5a1d000-0000-4000-8001-000000000002', v_full, 2, '2026-11-17 20:30+09', v_user_id, '2026-11-16 12:00+09'),
    ('e5a1d000-0000-4000-8001-000000000003', v_full, 3, '2026-11-24 20:30+09', v_user_id, '2026-11-23 12:00+09'),
    ('e5a1d000-0000-4000-8001-000000000004', v_full, 4, '2026-12-01 20:30+09', v_user_id, '2026-11-30 12:00+09');

  -- 3) 멤버 6명, 기수가 섞여 있다. 한도윤은 기수가 없다(기수를 받기 전에 체크한 멤버) (처음 체크한 회차 시각을 만든 시각으로)
  insert into public.members (id, group_id, name, cohort_number, created_at) values
    ('e5a1d000-0000-4000-8002-000000000001', v_full, '김민수', 1,    '2026-11-10 20:31+09'),
    ('e5a1d000-0000-4000-8002-000000000002', v_full, '이지은', 1,    '2026-11-10 20:33+09'),
    ('e5a1d000-0000-4000-8002-000000000003', v_full, '박서준', 2,    '2026-11-10 20:40+09'),
    ('e5a1d000-0000-4000-8002-000000000004', v_full, '최유나', 3,    '2026-11-17 20:35+09'),
    ('e5a1d000-0000-4000-8002-000000000005', v_full, '정하늘', 2,    '2026-11-10 20:52+09'),
    ('e5a1d000-0000-4000-8002-000000000006', v_full, '한도윤', null, '2026-11-24 20:36+09');

  -- 4) 출석 (모두 본인 체크 'self'). ○ = 출석
  --            1회차 2회차 3회차 4회차  합계
  --   김민수     ○     ○     ○     ○    4회  완주
  --   이지은     ○     ○           ○    3회  완주 (기준과 딱 같음)
  --   정하늘     ○     ○     ○          3회  완주
  --   박서준     ○           ○          2회  못 함
  --   최유나           ○                1회  못 함
  --   한도윤                 ○          1회  못 함 (기수 없음)
  insert into public.attendances (session_id, member_id, source, created_at)
  select s.id, m.id, 'self', s.starts_at + make_interval(mins => a.min_after)
  from (values
    ('김민수', 1, 1), ('김민수', 2, 2), ('김민수', 3, 1), ('김민수', 4, 3),
    ('이지은', 1, 3), ('이지은', 2, 5),                   ('이지은', 4, 4),
    ('정하늘', 1, 22), ('정하늘', 2, 8), ('정하늘', 3, 15),
    ('박서준', 1, 10),                   ('박서준', 3, 30),
                       ('최유나', 2, 5),
                                         ('한도윤', 3, 6)
  ) as a(name, session_no, min_after)
  join public.members  m on m.group_id = v_full and m.name = a.name  -- 예시 멤버는 이름이 모두 다르다
  join public.sessions s on s.group_id = v_full and s.number = a.session_no;

  raise notice '예시 데이터를 넣었어요 (운영자: %)', v_email;
end;
$$;

-- 넣은 결과 확인: 모임별 회차·멤버·출석 수와 완주한 사람 수
select g.name                                                       as 모임,
       coalesce(g.completion_min::text || '회 이상', '완주 기준 없음') as 완주기준,
       (select count(*) from public.sessions s where s.group_id = g.id) as 회차,
       (select count(*) from public.members m where m.group_id = g.id)  as 멤버,
       (select count(*) from public.attendances a
          join public.sessions s on s.id = a.session_id
         where s.group_id = g.id)                                   as 출석,
       (select count(*) from (
          select a.member_id from public.attendances a
            join public.sessions s on s.id = a.session_id
           where s.group_id = g.id
           group by a.member_id
          having count(*) >= g.completion_min) x)                   as 완주
from public.groups g
where g.id in ('e5a1d000-0000-4000-8000-000000000001', 'e5a1d000-0000-4000-8000-000000000002')
order by g.created_at;
