-- ============================================================
-- Orbit 预订邮箱表 —— 在 Supabase 控制台 SQL Editor 里整段运行一次即可
--
-- 安全模型：
--   1. 匿名访客只能向 waitlist 表“写入” email / locale / source / model 四列
--   2. 没有任何 select / update / delete 权限，所以任何人都读不到邮箱列表
--   3. 邮箱唯一且统一小写，重复提交返回冲突（页面提示“已预订过”）
--   4. 只暴露一个返回总人数的函数 waitlist_count()，供页面显示“已有 N 人预订”
-- ============================================================

create table if not exists public.waitlist (
  id         bigint generated always as identity primary key,
  email      text not null,
  model      text,
  locale     text default 'zh',
  source     text default 'landing',
  created_at timestamptz not null default now(),
  constraint waitlist_email_format
    check (email ~* '^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$'),
  constraint waitlist_email_unique unique (email),
  constraint waitlist_model_valid
    check (model is null or model in ('CR450AF-J', 'CR450AF-J (S)', 'CR450AF (S)', 'CR450AF'))
);

-- 表已存在时（早于本次新增“预订型号”字段）补列、补约束
alter table public.waitlist add column if not exists model text;
alter table public.waitlist drop constraint if exists waitlist_model_valid;
alter table public.waitlist add constraint waitlist_model_valid
  check (model is null or model in ('CR450AF-J', 'CR450AF-J (S)', 'CR450AF (S)', 'CR450AF'));

comment on table public.waitlist is '产品预订邮箱列表，仅站长在 Supabase 控制台可见';

-- 写入前统一去掉首尾空格并转小写
create or replace function public.waitlist_normalize_email()
returns trigger
language plpgsql
as $$
begin
  new.email := lower(trim(new.email));
  return new;
end;
$$;

drop trigger if exists trg_waitlist_normalize on public.waitlist;
create trigger trg_waitlist_normalize
  before insert on public.waitlist
  for each row execute function public.waitlist_normalize_email();

-- 开启行级安全（RLS）：没有匹配策略的操作一律拒绝
alter table public.waitlist enable row level security;

drop policy if exists "anon can join waitlist" on public.waitlist;
create policy "anon can join waitlist"
  on public.waitlist
  for insert
  to anon, authenticated
  with check (true);

-- 收紧表级权限：匿名身份只有 insert 四列的权限，
-- 没有 select / update / delete —— 所以任何人都读不到邮箱列表。
revoke all on table public.waitlist from public, anon, authenticated;
grant insert (email, locale, source, model) on table public.waitlist to anon, authenticated;

-- 只返回预订总人数的函数（不暴露任何邮箱），供页面展示“已有 N 人预订”
create or replace function public.waitlist_count()
returns bigint
language sql
stable
security definer
set search_path = public
as $$
  select count(*) from public.waitlist;
$$;

revoke all on function public.waitlist_count() from public;
grant execute on function public.waitlist_count() to anon, authenticated;
