-- =====================================================================
-- Phong Lớp 3 · Chat 1-1 kiểu Zalo mini (V4.2.0)
-- Chạy MỘT LẦN trong Supabase Dashboard → SQL Editor → New query → Run.
-- Chạy lại nhiều lần vẫn an toàn (idempotent).
-- Bảo mật: RLS bật trên cả 4 bảng; người lạ / anon không đọc ghi được gì.
-- =====================================================================

-- ---------- 1. BẢNG ----------
create table if not exists public.chat_profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  username      text not null unique check (username ~ '^[a-z0-9._-]{2,24}$'),
  display_name  text not null check (char_length(display_name) between 1 and 40),
  avatar_id     text not null default 'avatar-rookie' check (avatar_id ~ '^[a-z0-9-]{1,40}$'),
  role          text not null default 'kid' check (role in ('kid', 'parent')),
  created_at    timestamptz not null default now()
);

create table if not exists public.chat_rooms (
  id          uuid primary key default gen_random_uuid(),
  type        text not null default 'direct' check (type in ('direct', 'group')),
  title       text check (title is null or char_length(title) <= 60),
  created_at  timestamptz not null default now()
);

create table if not exists public.chat_room_members (
  room_id       uuid not null references public.chat_rooms (id) on delete cascade,
  user_id       uuid not null references public.chat_profiles (id) on delete cascade,
  last_read_at  timestamptz not null default now(),
  primary key (room_id, user_id)
);
create index if not exists chat_room_members_user_idx on public.chat_room_members (user_id);

create table if not exists public.chat_messages (
  id          bigint generated always as identity primary key,
  room_id     uuid not null references public.chat_rooms (id) on delete cascade,
  sender_id   uuid not null references public.chat_profiles (id) on delete cascade,
  msg_type    text not null default 'text' check (msg_type in ('text', 'sticker', 'duel')),
  content     text not null check (char_length(content) between 1 and 240),
  meta        jsonb not null default '{}'::jsonb check (pg_column_size(meta) <= 2048),
  created_at  timestamptz not null default now()
);
create index if not exists chat_messages_room_idx on public.chat_messages (room_id, id desc);

-- ---------- 2. HÀM KIỂM TRA QUYỀN (security definer để tránh RLS đệ quy) ----------
create or replace function public.chat_is_member(p_room uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.chat_room_members m
    where m.room_id = p_room and m.user_id = auth.uid()
  );
$$;

create or replace function public.chat_is_parent()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.chat_profiles p
    where p.id = auth.uid() and p.role = 'parent'
  );
$$;

create or replace function public.chat_shares_room(p_user uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1
    from public.chat_room_members a
    join public.chat_room_members b on a.room_id = b.room_id
    where a.user_id = auth.uid() and b.user_id = p_user
  );
$$;

revoke all on function public.chat_is_member(uuid) from public, anon;
revoke all on function public.chat_is_parent() from public, anon;
revoke all on function public.chat_shares_room(uuid) from public, anon;
grant execute on function public.chat_is_member(uuid) to authenticated;
grant execute on function public.chat_is_parent() to authenticated;
grant execute on function public.chat_shares_room(uuid) to authenticated;

-- ---------- 3. QUYỀN BẢNG (chặn anon, chỉ mở đúng cột cần) ----------
revoke all on table public.chat_profiles, public.chat_rooms, public.chat_room_members, public.chat_messages from anon;
revoke all on table public.chat_profiles, public.chat_rooms, public.chat_room_members, public.chat_messages from authenticated;

grant select on table public.chat_profiles to authenticated;
grant update (avatar_id) on table public.chat_profiles to authenticated;
grant select on table public.chat_rooms to authenticated;
grant select on table public.chat_room_members to authenticated;
grant update (last_read_at) on table public.chat_room_members to authenticated;
grant select, insert, delete on table public.chat_messages to authenticated;

-- ---------- 4. ROW LEVEL SECURITY ----------
alter table public.chat_profiles     enable row level security;
alter table public.chat_rooms        enable row level security;
alter table public.chat_room_members enable row level security;
alter table public.chat_messages     enable row level security;

drop policy if exists chat_profiles_select on public.chat_profiles;
create policy chat_profiles_select on public.chat_profiles
  for select to authenticated
  using (id = auth.uid() or public.chat_shares_room(id));

drop policy if exists chat_profiles_update_self on public.chat_profiles;
create policy chat_profiles_update_self on public.chat_profiles
  for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists chat_rooms_select on public.chat_rooms;
create policy chat_rooms_select on public.chat_rooms
  for select to authenticated
  using (public.chat_is_member(id));

drop policy if exists chat_members_select on public.chat_room_members;
create policy chat_members_select on public.chat_room_members
  for select to authenticated
  using (public.chat_is_member(room_id));

drop policy if exists chat_members_update_self on public.chat_room_members;
create policy chat_members_update_self on public.chat_room_members
  for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists chat_messages_select on public.chat_messages;
create policy chat_messages_select on public.chat_messages
  for select to authenticated
  using (public.chat_is_member(room_id));

drop policy if exists chat_messages_insert on public.chat_messages;
create policy chat_messages_insert on public.chat_messages
  for insert to authenticated
  with check (sender_id = auth.uid() and public.chat_is_member(room_id));

drop policy if exists chat_messages_delete on public.chat_messages;
create policy chat_messages_delete on public.chat_messages
  for delete to authenticated
  using (sender_id = auth.uid() or public.chat_is_parent());

-- ---------- 5. TRIGGER: giờ gửi do máy chủ đặt + chống spam 2 giây ----------
create or replace function public.chat_before_insert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.created_at := now();
  if exists (
    select 1 from public.chat_messages m
    where m.sender_id = new.sender_id
      and m.created_at > now() - interval '2 seconds'
  ) then
    raise exception 'Gửi chậm lại chút nhé (chống spam)';
  end if;
  return new;
end $$;

drop trigger if exists chat_before_insert_trg on public.chat_messages;
create trigger chat_before_insert_trg
  before insert on public.chat_messages
  for each row execute function public.chat_before_insert();

-- ---------- 6. TRIGGER: mỗi phòng chỉ giữ 200 tin mới nhất (vừa gói Free) ----------
create or replace function public.chat_trim_room()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_cut bigint;
begin
  select m.id into v_cut
  from public.chat_messages m
  where m.room_id = new.room_id
  order by m.id desc
  offset 199 limit 1;
  if v_cut is not null then
    delete from public.chat_messages m
    where m.room_id = new.room_id and m.id < v_cut;
  end if;
  return null;
end $$;

drop trigger if exists chat_trim_room_trg on public.chat_messages;
create trigger chat_trim_room_trg
  after insert on public.chat_messages
  for each row execute function public.chat_trim_room();

revoke all on function public.chat_before_insert() from public, anon, authenticated;
revoke all on function public.chat_trim_room() from public, anon, authenticated;

-- ---------- 7. RPC: đếm tin chưa đọc theo phòng (dùng cho chấm đỏ) ----------
create or replace function public.chat_unread_counts()
returns table (room_id uuid, unread integer)
language sql stable security invoker set search_path = public as $$
  select m.room_id, count(msg.id)::int as unread
  from public.chat_room_members m
  left join public.chat_messages msg
    on msg.room_id = m.room_id
   and msg.created_at > m.last_read_at
   and msg.sender_id <> auth.uid()
  where m.user_id = auth.uid()
  group by m.room_id;
$$;
revoke all on function public.chat_unread_counts() from public, anon;
grant execute on function public.chat_unread_counts() to authenticated;

-- Đánh dấu đã đọc bằng giờ máy chủ (tránh lệch đồng hồ máy bé)
create or replace function public.chat_mark_read(p_room uuid)
returns void language sql volatile security invoker set search_path = public as $$
  update public.chat_room_members
     set last_read_at = now()
   where room_id = p_room and user_id = auth.uid();
$$;
revoke all on function public.chat_mark_read(uuid) from public, anon;
grant execute on function public.chat_mark_read(uuid) to authenticated;

-- ---------- 8. REALTIME ----------
do $$
begin
  begin
    alter publication supabase_realtime add table public.chat_messages;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.chat_room_members;
  exception when duplicate_object then null;
  end;
end $$;

-- ---------- 9. HÀM QUẢN TRỊ (chỉ chạy được trong SQL Editor, web không gọi được) ----------
create or replace function public.chat_admin_add_profile(
  p_email text, p_username text, p_display text,
  p_avatar text default 'avatar-rookie', p_role text default 'kid'
) returns uuid language plpgsql security definer set search_path = public, auth as $$
declare
  v_id uuid;
begin
  select u.id into v_id from auth.users u where lower(u.email) = lower(trim(p_email));
  if v_id is null then
    raise exception 'Chưa có tài khoản % trong Authentication → Users', p_email;
  end if;
  insert into public.chat_profiles (id, username, display_name, avatar_id, role)
  values (v_id, lower(trim(p_username)), trim(p_display), coalesce(p_avatar, 'avatar-rookie'), coalesce(p_role, 'kid'))
  on conflict (id) do update
    set username = excluded.username,
        display_name = excluded.display_name,
        avatar_id = excluded.avatar_id,
        role = excluded.role;
  return v_id;
end $$;

create or replace function public.chat_admin_direct_room(p_user_a text, p_user_b text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_a uuid; v_b uuid; v_room uuid;
begin
  select id into v_a from public.chat_profiles where username = lower(trim(p_user_a));
  select id into v_b from public.chat_profiles where username = lower(trim(p_user_b));
  if v_a is null or v_b is null then
    raise exception 'Không tìm thấy nick % hoặc %', p_user_a, p_user_b;
  end if;
  select r.id into v_room
  from public.chat_rooms r
  where r.type = 'direct'
    and exists (select 1 from public.chat_room_members m where m.room_id = r.id and m.user_id = v_a)
    and exists (select 1 from public.chat_room_members m where m.room_id = r.id and m.user_id = v_b)
  limit 1;
  if v_room is not null then
    return v_room;
  end if;
  insert into public.chat_rooms (type) values ('direct') returning id into v_room;
  insert into public.chat_room_members (room_id, user_id) values (v_room, v_a), (v_room, v_b);
  return v_room;
end $$;

create or replace function public.chat_admin_group_room(p_title text, p_usernames text[])
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_room uuid;
begin
  insert into public.chat_rooms (type, title) values ('group', p_title) returning id into v_room;
  insert into public.chat_room_members (room_id, user_id)
  select v_room, p.id from public.chat_profiles p
  where p.username = any (select lower(trim(x)) from unnest(p_usernames) as x)
  on conflict do nothing;
  return v_room;
end $$;

create or replace function public.chat_admin_add_member(p_room uuid, p_username text)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into public.chat_room_members (room_id, user_id)
  select p_room, p.id from public.chat_profiles p where p.username = lower(trim(p_username))
  on conflict do nothing;
end $$;

revoke all on function public.chat_admin_add_profile(text, text, text, text, text) from public, anon, authenticated;
revoke all on function public.chat_admin_direct_room(text, text) from public, anon, authenticated;
revoke all on function public.chat_admin_group_room(text, text[]) from public, anon, authenticated;
revoke all on function public.chat_admin_add_member(uuid, text) from public, anon, authenticated;

-- =====================================================================
-- BƯỚC SAU (chạy riêng sau khi đã tạo 2 user trong Authentication → Users):
-- Bỏ dấu "--" ở đầu 3 dòng dưới, sửa tên bạn rồi Run.
-- =====================================================================
-- select public.chat_admin_add_profile('phong@lop3.local', 'phong', 'Phong', 'avatar-rookie', 'kid');
-- select public.chat_admin_add_profile('ban1@lop3.local',  'ban1',  'Bạn 1', 'avatar-hero',   'kid');
-- select public.chat_admin_direct_room('phong', 'ban1');
--
-- Thêm bạn thứ 3 (sau khi tạo user ban2@lop3.local):
-- select public.chat_admin_add_profile('ban2@lop3.local', 'ban2', 'Bạn 2', 'avatar-astro', 'kid');
-- select public.chat_admin_direct_room('phong', 'ban2');
--
-- Tạo nhóm chat cả 3 bạn:
-- select public.chat_admin_group_room('Nhóm 3A2', array['phong', 'ban1', 'ban2']);
--
-- Tài khoản bố mẹ (được xóa tin trong mọi phòng):
-- select public.chat_admin_add_profile('mephong@lop3.local', 'mephong', 'Mẹ Phong', 'avatar-astro', 'parent');
