# Bộ luyện lớp 3

- `index.html` là trang chủ "Hôm nay học gì?" (6 thẻ môn, tiến độ, nhiệm vụ ngày). Thanh chọn môn dùng chung ở `assets/core.js` (`buildNavMarkup`).
- Trang IOE là `ioe.html`, logic nằm ở app.js và ngân hàng câu ở data.js.
- Toán là `toan.html`, Tiếng Việt là `tieng-viet.html`: cùng dùng `assets/hk1.js` + `assets/hk1.css`, khóa môn bằng `<body data-subject="toan|tv">`, chung khóa lưu `phong_hk1_exams_v1`. `luyen-de-hk1.html` chỉ còn là trang chuyển hướng cho link cũ.
- Công nghệ là cong-nghe.html (dùng khung của toan.html + assets/hk1.css, logic ở assets/cn.js, dữ liệu cong-nghe-data.js, lưu ở phong_hk1_exams_v1.cn, tự luận do bố mẹ bấm Đạt/Chưa đạt; kiểm bằng tests/verify_cn_v373.py).
- Tin học là `tin-hoc-hk1.html`; Bé tập lái (`b_t_p_l_i_luy_n_g_10_ng_n.html`) có nhật ký riêng.
- Chat 1-1 là `chat.html` (`assets/chat.js`, `assets/chat.css`, `assets/chat-config.js`, `assets/vendor/supabase.min.js`), kịch bản SQL & hướng dẫn trong `docs/supabase-chat-setup.sql` và `docs/CHAT_SETUP.md`. Phiên đăng nhập lưu riêng ở khóa `phong_lop3_chat_auth_v1` (KHÔNG xuất vào JSON backup `assets/mastery.js`); cài đặt bố mẹ và kèo gần nhất nằm trong `hub_v2_state`.
- Đấu Trường Đua Top Công Bằng V4.3.0: `assets/race-rules.js`, `assets/leaderboard.js`, `assets/leaderboard.css`, `docs/supabase-leaderboard-setup.sql`, kiểm thử `tests/verify_leaderboard_v43.py` (dùng lại phiên `phong_lop3_chat_auth_v1` và khóa Supabase trong `assets/chat-config.js`; tắt chat ở Khóa Phụ huynh sẽ ẩn toàn bộ phần Đua Top).
- Đổi phiên bản: chạy `node scripts/bump-version.mjs <version>` để đổi chuỗi phiên bản ở `sw.js` (`CACHE_NAME`) và mọi `?v=` trong các trang HTML cùng lúc; kiểm bằng `node scripts/bump-version.mjs --check`.
- Đọc CHANGELOG.md (nhật ký duy nhất; ghi thêm một dòng vào mục Tóm tắt sau mỗi lần nâng bản) và đối chiếu các tệp đang dùng trước khi sửa. Chạy các bộ kiểm thử: `verify_leaderboard_v43.py`, `verify_chat_v42.py`, `verify_ioe_v33.py`, `verify_tin_v36.py`, `verify_cn_v373.py` và `verify_v41.py`. Kiểm service worker trên HTTP cục bộ.
- Giữ khóa lưu tiến độ của các bản cũ. Chỉ thay thế nháp thi thử sau xác nhận hoặc dọn nháp của đúng lần nộp. Dùng hồ sơ trình duyệt thử riêng.
- Cô lập dữ liệu dùng chung trên GitHub Pages: Phong chỉ đọc/ghi 6 khóa `['hub_v2_state', 'ioe_grade3_practice_v1', 'ioe_grade3_mock_draft_v33', 'phong_hk1_exams_v1', 'be-tap-lai-v1', 'phong_lop3_srs_v1']` (`app: 'phong-lop3'`), tuyệt đối không chạm các khóa `mo_*` của Bé Mỡ; giữ `Mỡ/` trong `.gitignore`.

## Trạng thái

- Bổ sung `assets/mastery.js` quản lý Sổ lỗi sai SRS 1–3–7 ngày (`phong_lop3_srs_v1`, kế thừa `wrongKeys` và ưu tiên câu đến hạn trong **Ôn 5 phút**), Báo cáo Bố Mẹ 1 màn hình, và Xuất/Nhập JSON cô lập (`phong-lop3-backup-YYYY-MM-DD.json`).
- Cache và query các trang dùng `v4.3.0` (`sw.js` `CACHE_NAME = 'phong-lop3-v4.3.0'`), thư viện ngoài lưu cục bộ trong `assets/vendor/` chạy ngoại tuyến 100% (`supabase.co` luôn network-only).
- V4.3.0 bổ sung Đấu Trường Đua Top Công Bằng (`assets/race-rules.js`, `assets/leaderboard.js`, `assets/leaderboard.css`, `docs/supabase-leaderboard-setup.sql`): tách Xu đua (lần đầu 100%, làm lại 30%, lần 3+: 0%, trần 100 Xu/ngày UTC+7), xe chạy theo % mục tiêu tuần, đối kháng Đấu Bóng Ma (điểm -> thời gian), Boss Đồng đội tuần, 3 cúp tuần + cúp Boss, nút `📢 Khoe vào chat` (chống spam 60s), tab `🏆 Đua Top` trong `chat.html`, thẻ đường đua trang chủ, kiểm thử `tests/verify_leaderboard_v43.py`.
- V4.2.0 bổ sung Chat 1-1 kiểu Zalo mini (`chat.html`, `assets/chat.js`, `assets/chat.css`, `assets/chat-config.js`, `assets/vendor/supabase.min.js`) hỗ trợ nick `@lop3.local`, Sticker Chibi 3D, Câu nhanh, gửi/nhận kèo Đấu Bóng Ma, lọc từ thô tục, chống spam 3 giây, Khóa Phụ huynh (`chatEnabled`, `chatQuickOnly`) và kiểm thử `tests/verify_chat_v42.py`.
- V4.1.0 bổ sung `assets/sfx.js` (ZzFX + confetti), `assets/duel-card.js` (Đấu Bóng Ma `#duel=...` + Thẻ chiến tích Canvas 720×960), thu giọng đọc thành tiếng trên `tieng-viet.html`, mã chuyển máy LZString/QR trong `assets/mastery.js`, `scripts/bump-version.mjs` và `tests/verify_v41.py` (file CI GitHub Actions tạm chưa đẩy vì token thiếu quyền `workflow`).
- Thi thử lưu câu, lựa chọn, thứ tự đáp án và thời gian; có 25 câu thuộc đủ 16 dạng; mục Ôn 5 phút chọn tối đa 5 câu từ Săn lại câu sai (ưu tiên câu đến hạn SRS).
- Bé tập lái của Phong đã có Bài 16 Đi học vui sao. Chrome đã gõ hết khổ đầu ở chế độ có dấu và khôi phục trạng thái hoàn thành sau khi tải lại.
- V3.6 bổ sung Tin học HK1 và luyện tối đa 5 câu dạng sai nhiều nhất. Kiểm thử với tests/verify_tin_v36.py và tests/verify_ioe_v33.py. Giữ Mỡ tách riêng.

- V3.7 sắp xếp lại giao diện: trang chủ chọn môn, tách Toán/Tiếng Việt, thanh 5 môn, nút Bố mẹ gộp (mở đáp án, báo cáo, sao lưu, xóa bài), tên bé thu gọn thành chip, cột trái IOE chia nhóm Ôn tập / 16 dạng bài.
- V3.7.3 thêm Boss cho 16 dạng bài IOE (renderSectionBoss trong app.js), Tin học (tinBoss) và trang Công nghệ.
