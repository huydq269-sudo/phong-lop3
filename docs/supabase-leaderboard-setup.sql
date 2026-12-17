-- =====================================================================
-- Phong Lớp 3 · Đấu Trường Đua Top Công Bằng (V4.3.0)
-- Chạy MỘT LẦN trong Supabase Dashboard → SQL Editor → New query → Run.
-- An toàn khi chạy lại nhiều lần (idempotent). Yêu cầu đã chạy supabase-chat-setup.sql.
-- =====================================================================

-- ---------- 1. BẢNG THỐNG KÊ NGƯỜI CHƠI ----------
create table if not exists public.chat_player_stats (
  user_id          uuid primary key references public.chat_profiles (id) on delete cascade,
  week_key         text not null check (week_key ~ '^\d{4}-W\d{2}$'),
  weekly_race_coins int not null default 0 check (weekly_race_coins >= 0),
  weekly_exams     int not null default 0 check (weekly_exams >= 0),
  weekly_goal      int not null default 5 check (weekly_goal between 1 and 50),
  weekly_best_score numeric(4,1) not null default 0 check (weekly_best_score >= 0 and weekly_best_score <= 10),
  lifetime_coins   int not null default 0 check (lifetime_coins >= 0),
  streak           int not null default 0 check (streak >= 0),
  bosses_defeated  int not null default 0 check (bosses_defeated >= 0),
  team_boss_damage int not null default 0 check (team_boss_damage >= 0),
  equipped_car     text not null default 'car-red' check (equipped_car ~ '^[a-z0-9-]{1,40}$'),
  equipped_avatar  text not null default 'avatar-rookie' check (equipped_avatar ~ '^[a-z0-9-]{1,40}$'),
  updated_at       timestamptz not null default now()
);

-- ---------- 2. BẢNG KẾT QUẢ ĐẤU BÓNG MA ----------
create table if not exists public.chat_duel_results (
  id                bigint generated always as identity primary key,
  room_id           uuid not null references public.chat_rooms (id) on delete cascade,
  duel_key          text not null check (char_length(duel_key) between 1 and 120),
  challenger_id     uuid not null references public.chat_profiles (id) on delete cascade,
  opponent_id       uuid not null references public.chat_profiles (id) on delete cascade,
  subject           text not null check (subject in ('ioe', 'toan', 'tv', 'tin', 'cn')),
  exam_label        text not null check (char_length(exam_label) between 1 and 60),
  challenger_score  numeric(5,1) not null check (challenger_score >= 0),
  opponent_score    numeric(5,1) not null check (opponent_score >= 0),
  challenger_time_s int not null default 0 check (challenger_time_s >= 0),
  opponent_time_s   int not null default 0 check (opponent_time_s >= 0),
  winner_id         uuid references public.chat_profiles (id) on delete set null,
  created_at        timestamptz not null default now(),
  unique (room_id, duel_key)
);
create index if not exists chat_duel_results_room_idx on public.chat_duel_results (room_id, created_at desc);

-- ---------- 3. BẢNG CÚP TUẦN ----------
create table if not exists public.chat_weekly_awards (
  id         bigint generated always as identity primary key,
  room_id    uuid not null references public.chat_rooms (id) on delete cascade,
  week_key   text not null check (week_key ~ '^\d{4}-W\d{2}$'),
  award      text not null check (award in ('most_coins', 'longest_streak', 'best_score', 'team_boss')),
  user_id    uuid references public.chat_profiles (id) on delete set null,
  meta       jsonb not null default '{}'::jsonb check (pg_column_size(meta) <= 1024),
  created_at timestamptz not null default now(),
  unique (room_id, week_key, award)
);
create index if not exists chat_weekly_awards_room_idx on public.chat_weekly_awards (room_id, week_key desc);

-- ---------- 4. CẬP NHẬT LOẠI TIN NHẮN HỢP LỆ TRONG chat_messages ----------
do $$
declare
  v_con text;
begin
  for v_con in
    select c.conname
    from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and t.relname = 'chat_messages'
      and c.contype = 'c'
      and pg_get_constraintdef(c.oid) ilike '%msg_type%'
  loop
    execute format('alter table public.chat_messages drop constraint if exists %I', v_con);
  end loop;
  alter table public.chat_messages
    add constraint chat_messages_msg_type_check
    check (msg_type in ('text', 'sticker', 'duel', 'duel_result', 'brag', 'award'));
end $$;

create or replace function public.chat_before_insert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.created_at := now();
  if new.msg_type in ('duel_result', 'award') then
    return new;
  end if;
  if exists (
    select 1 from public.chat_messages m
    where m.sender_id = new.sender_id
      and m.created_at > now() - interval '2 seconds'
  ) then
    raise exception 'Gửi chậm lại chút nhé (chống spam)';
  end if;
  return new;
end $$;
revoke all on function public.chat_before_insert() from public, anon, authenticated;

-- ---------- 5. QUYỀN BẢNG & ROW LEVEL SECURITY ----------
revoke all on table public.chat_player_stats, public.chat_duel_results, public.chat_weekly_awards from public, anon, authenticated;
grant select, insert, update on table public.chat_player_stats to authenticated;
grant select, insert on table public.chat_duel_results to authenticated;
grant select, insert on table public.chat_weekly_awards to authenticated;

alter table public.chat_player_stats  enable row level security;
alter table public.chat_duel_results  enable row level security;
alter table public.chat_weekly_awards enable row level security;

drop policy if exists chat_stats_select on public.chat_player_stats;
create policy chat_stats_select on public.chat_player_stats
  for select to authenticated
  using (user_id = auth.uid() or public.chat_shares_room(user_id));

drop policy if exists chat_stats_insert on public.chat_player_stats;
create policy chat_stats_insert on public.chat_player_stats
  for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists chat_stats_update on public.chat_player_stats;
create policy chat_stats_update on public.chat_player_stats
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists chat_duel_results_select on public.chat_duel_results;
create policy chat_duel_results_select on public.chat_duel_results
  for select to authenticated
  using (public.chat_is_member(room_id));

drop policy if exists chat_duel_results_insert on public.chat_duel_results;
create policy chat_duel_results_insert on public.chat_duel_results
  for insert to authenticated
  with check (opponent_id = auth.uid() and public.chat_is_member(room_id));

drop policy if exists chat_weekly_awards_select on public.chat_weekly_awards;
create policy chat_weekly_awards_select on public.chat_weekly_awards
  for select to authenticated
  using (public.chat_is_member(room_id));

drop policy if exists chat_weekly_awards_insert on public.chat_weekly_awards;
create policy chat_weekly_awards_insert on public.chat_weekly_awards
  for insert to authenticated
  with check (public.chat_is_member(room_id));

-- ---------- 6. REALTIME ----------
do $$
begin
  begin
    alter publication supabase_realtime add table public.chat_player_stats;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.chat_duel_results;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.chat_weekly_awards;
  exception when duplicate_object then null;
  end;
end $$;
