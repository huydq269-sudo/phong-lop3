# Bộ luyện lớp 3

- Trang IOE là index.html, logic nằm ở app.js và ngân hàng câu ở data.js. Đề Toán và Tiếng Việt nằm ở luyen-de-hk1.html. Bé tập lái có nhật ký riêng.
- Đọc V3_UPGRADE_LOG.md và đối chiếu các tệp đang dùng trước khi sửa. Dùng python -X utf8 tests/verify_ioe_v33.py để kiểm cả luồng IOE và hiển thị ba trang trong Chrome qua máy chủ cục bộ. Kiểm service worker trên HTTP cục bộ.
- Giữ khóa lưu tiến độ của các bản cũ. Chỉ thay thế nháp thi thử sau xác nhận hoặc dọn nháp của đúng lần nộp. Dùng hồ sơ trình duyệt thử riêng.
- Cô lập dữ liệu dùng chung trên GitHub Pages: Phong chỉ đọc/ghi 6 khóa `['hub_v2_state', 'ioe_grade3_practice_v1', 'ioe_grade3_mock_draft_v33', 'phong_hk1_exams_v1', 'be-tap-lai-v1', 'phong_lop3_srs_v1']` (`app: 'phong-lop3'`), tuyệt đối không chạm các khóa `mo_*` của Bé Mỡ; giữ `Mỡ/` trong `.gitignore`.

## Trạng thái

- Bổ sung `assets/mastery.js` quản lý Sổ lỗi sai SRS 1–3–7 ngày (`phong_lop3_srs_v1`, kế thừa `wrongKeys` và ưu tiên câu đến hạn trong **Ôn 5 phút**), Báo cáo Bố Mẹ 1 màn hình, và Xuất/Nhập JSON cô lập (`phong-lop3-backup-YYYY-MM-DD.json`).
- Cache và query của ba trang dùng `v3.5` (`sw.js` `CACHE_NAME = 'phong-lop3-v3.5'`).
- Thi thử lưu câu, lựa chọn, thứ tự đáp án và thời gian; có 25 câu thuộc đủ 16 dạng; mục Ôn 5 phút chọn tối đa 5 câu từ Săn lại câu sai (ưu tiên câu đến hạn SRS).
- Bé tập lái của Phong đã có Bài 16 Đi học vui sao. Chrome đã gõ hết khổ đầu ở chế độ có dấu và khôi phục trạng thái hoàn thành sau khi tải lại.
- V3.6 bổ sung Tin học HK1 và luyện tối đa 5 câu dạng sai nhiều nhất. Kiểm thử với tests/verify_tin_v36.py và tests/verify_ioe_v33.py. Giữ Mỡ tách riêng.
