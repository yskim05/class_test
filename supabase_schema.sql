-- 탱크래프트(학급관리 프로그램) Supabase 테이블 스키마
-- Supabase Dashboard -> SQL Editor에 붙여넣고 Run 하세요.

create table if not exists classrooms (
  id text primary key,
  name text not null,
  code text unique not null,
  currency text not null default '탱',
  teacher_name text not null default '담임선생님',
  teacher_pin text not null default '0000',
  level_up_bonus integer not null default 50,
  proposal_reward integer not null default 50,
  show_leaderboard boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists students (
  id text primary key,
  classroom_id text not null references classrooms(id) on delete cascade,
  number integer not null,
  name text not null,
  pin text not null default '1234',
  balance integer not null default 0,
  xp integer not null default 0,
  job_role_id text,
  equipped_title_id text
);

create table if not exists job_roles (
  id text primary key,
  classroom_id text not null references classrooms(id) on delete cascade,
  name text not null,
  description text not null default '',
  salary integer not null default 100,
  pay_cycle text not null default '주급',
  capacity integer not null default 2
);

create table if not exists role_requests (
  id text primary key,
  classroom_id text not null references classrooms(id) on delete cascade,
  student_id text not null,
  role_id text not null,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists titles (
  id text primary key,
  classroom_id text not null references classrooms(id) on delete cascade,
  name text not null,
  description text not null default '',
  price integer not null default 200,
  rarity text not null default 'common',
  min_level integer not null default 1,
  icon text not null default '🏷️'
);

create table if not exists user_titles (
  id text primary key,
  classroom_id text not null references classrooms(id) on delete cascade,
  student_id text not null,
  title_id text not null,
  acquired_at timestamptz not null default now()
);

create table if not exists title_proposals (
  id text primary key,
  classroom_id text not null references classrooms(id) on delete cascade,
  student_id text not null,
  name text not null,
  description text not null default '',
  suggested_price integer not null default 200,
  status text not null default 'pending',
  reject_reason text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists coupons (
  id text primary key,
  classroom_id text not null references classrooms(id) on delete cascade,
  name text not null,
  description text not null default '',
  price integer not null default 300,
  stock integer,
  max_per_student integer,
  icon text not null default '🎟️'
);

create table if not exists user_coupons (
  id text primary key,
  classroom_id text not null references classrooms(id) on delete cascade,
  student_id text not null,
  coupon_id text not null,
  status text not null default 'unused',
  purchased_at timestamptz not null default now(),
  requested_at timestamptz,
  used_at timestamptz,
  note text not null default ''
);

create table if not exists transactions (
  id text primary key,
  classroom_id text not null references classrooms(id) on delete cascade,
  student_id text not null,
  type text not null,
  amount integer not null default 0,
  xp integer not null default 0,
  reason text not null default '',
  created_at timestamptz not null default now()
);

-- 간편 PIN 기반 교실 웹앱용 RLS 정책 (익명 키로 교실 데이터 읽기/쓰기 허용)
alter table classrooms enable row level security;
alter table students enable row level security;
alter table job_roles enable row level security;
alter table role_requests enable row level security;
alter table titles enable row level security;
alter table user_titles enable row level security;
alter table title_proposals enable row level security;
alter table coupons enable row level security;
alter table user_coupons enable row level security;
alter table transactions enable row level security;

create policy "allow_all_classrooms" on classrooms for all using (true) with check (true);
create policy "allow_all_students" on students for all using (true) with check (true);
create policy "allow_all_job_roles" on job_roles for all using (true) with check (true);
create policy "allow_all_role_requests" on role_requests for all using (true) with check (true);
create policy "allow_all_titles" on titles for all using (true) with check (true);
create policy "allow_all_user_titles" on user_titles for all using (true) with check (true);
create policy "allow_all_title_proposals" on title_proposals for all using (true) with check (true);
create policy "allow_all_coupons" on coupons for all using (true) with check (true);
create policy "allow_all_user_coupons" on user_coupons for all using (true) with check (true);
create policy "allow_all_transactions" on transactions for all using (true) with check (true);
