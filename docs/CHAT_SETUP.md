# Hướng dẫn bật Chat 1-1 (V4.2.0)

Chat dùng **Supabase** miễn phí (đăng nhập, lưu tin nhắn, nhận tin ngay). Làm một lần, khoảng 10 phút. Khi chưa làm, trang `chat.html` chỉ báo "Chưa kết nối máy chủ chat"; 6 môn học vẫn chạy bình thường, kể cả khi mất mạng.

## 1. Tạo project Supabase riêng

1. Vào https://supabase.com → **Start your project** → đăng nhập bằng GitHub.
2. **New project**: đặt tên `phong-chat`, Region **Southeast Asia (Singapore)**, đặt mật khẩu database (lưu riêng, không gửi ai). Chờ khoảng 1 phút.
3. Dùng project mới riêng cho chat, không dùng chung database khác.

## 2. Tắt tự đăng ký và xác nhận email

1. **Authentication → Sign In / Providers → Email**: tắt **Confirm email**, bấm Save.
2. **Authentication → Sign In / Providers** (mục User Signups): tắt **Allow new users to sign up**. Từ giờ chỉ bố mẹ tạo được tài khoản.

## 3. Chạy kịch bản tạo bảng

1. **SQL Editor → New query**, mở tệp `docs/supabase-chat-setup.sql`, dán toàn bộ vào, bấm **Run**. Thấy "Success" là xong.

## 4. Tạo 2 tài khoản đầu tiên

1. **Authentication → Users → Add user → Create new user**:
   - Email `phong@lop3.local`, mật khẩu 6 chữ số (ví dụ `246810`), tích **Auto Confirm User**.
   - Email `<tenban>@lop3.local` (ví dụ `ban1@lop3.local`), mật khẩu 6 chữ số khác.
   - Tên nick chỉ dùng chữ thường không dấu, số, dấu chấm hoặc gạch (`phong`, `ban1`, `minh.an`).
2. Mở **SQL Editor → New query**, dán đoạn dưới (sửa tên bạn cho đúng) rồi **Run**:

```sql
select public.chat_admin_add_profile('phong@lop3.local', 'phong', 'Phong', 'avatar-rookie', 'kid');
select public.chat_admin_add_profile('ban1@lop3.local',  'ban1',  'Bạn 1', 'avatar-hero',   'kid');
select public.chat_admin_direct_room('phong', 'ban1');
```

3. Gửi Zalo riêng cho bố mẹ bạn kia: **tên nick** (`ban1`) và **mật khẩu 6 số**. Bé đăng nhập tại trang **💬 Chat** chỉ bằng tên nick + mật khẩu, không cần gõ `@lop3.local`.

Ảnh đại diện có thể chọn: `avatar-rookie`, `avatar-hero`, `avatar-astro`, `avatar-dragon`, `avatar-mecha`.

### Thêm bạn thứ 3, nhóm chat, tài khoản bố mẹ

Tạo user mới ở bước 4.1 rồi chạy:

```sql
-- Bạn thứ 3 chat riêng với Phong
select public.chat_admin_add_profile('ban2@lop3.local', 'ban2', 'Bạn 2', 'avatar-astro', 'kid');
select public.chat_admin_direct_room('phong', 'ban2');

-- Nhóm cả 3 bạn
select public.chat_admin_group_room('Nhóm 3A2', array['phong', 'ban1', 'ban2']);

-- Tài khoản bố mẹ: được xóa tin nhắn trong mọi phòng
select public.chat_admin_add_profile('mephong@lop3.local', 'mephong', 'Mẹ Phong', 'avatar-astro', 'parent');
select public.chat_admin_direct_room('mephong', 'phong');
```

Khóa một bạn: **Authentication → Users** → chọn user → **Ban user** (hoặc Delete user để xóa hẳn cả tin nhắn).

## 5. Điền khóa vào web

1. **Project Settings → API** (hoặc **Data API**), copy:
   - **Project URL** (dạng `https://xxxx.supabase.co`)
   - **anon public** key (chuỗi dài bắt đầu bằng `eyJ...`, có thể ghi là *publishable*)
2. Mở `assets/chat-config.js`, điền vào 2 dòng:

```js
SUPABASE_URL: 'https://xxxx.supabase.co',
SUPABASE_ANON_KEY: 'eyJ...',
```

3. Đẩy lên GitHub như thường lệ. Hai giá trị này được phép công khai; dữ liệu được bảo vệ bằng RLS trên máy chủ.
4. **Không bao giờ** dán `service_role` key hoặc mật khẩu database vào web.

## Bố mẹ quản lý trong trang chat

Bấm **👪 Bố mẹ** trong trang chat, trả lời phép nhân để mở:

- **Bật / Tắt chat**: tắt thì bé thấy "Đang giờ ôn thi — Bố mẹ tạm khóa chat".
- **Chỉ cho nhắn Câu nhanh & Sticker**: khóa ô gõ chữ tự do.
- **Hiện nút xóa tin**: xóa tin của chính tài khoản đang đăng nhập. Muốn xóa tin của bạn kia thì dùng tài khoản bố mẹ (`role = 'parent'`) hoặc xóa trong **Table Editor → chat_messages**.

## Giới hạn để ở mức miễn phí

- Mỗi tin tối đa 200 ký tự (máy chủ chặn ở 240), mỗi bé 3 giây một tin (máy chủ chặn dưới 2 giây).
- Mỗi phòng chỉ giữ 200 tin mới nhất, tin cũ hơn tự xóa.
- Phiên đăng nhập lưu trên máy ở khóa `phong_lop3_chat_auth_v1`, không nằm trong file sao lưu `.json` hay mã chuyển máy.
- Supabase gói Free tạm dừng project sau 7 ngày không ai dùng; vào Dashboard bấm **Restore** là chạy lại.
