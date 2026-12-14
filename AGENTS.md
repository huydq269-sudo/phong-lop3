# Bộ luyện lớp 3

- Trang IOE là index.html, logic nằm ở app.js và ngân hàng câu ở data.js. Đề Toán và Tiếng Việt nằm ở luyen-de-hk1.html. Bé tập lái có nhật ký riêng.
- Đọc V3_UPGRADE_LOG.md và đối chiếu các tệp đang dùng trước khi sửa. Dùng python -X utf8 tests/verify_ioe_v33.py để kiểm cả luồng IOE và hiển thị ba trang trong Chrome qua máy chủ cục bộ. Kiểm service worker trên HTTP cục bộ.
- Giữ khóa lưu tiến độ của các bản cũ. Chỉ thay thế nháp thi thử sau xác nhận hoặc dọn nháp của đúng lần nộp. Dùng hồ sơ trình duyệt thử riêng.

## Trạng thái

- V3.3 đã chạy cục bộ. Thi thử lưu câu, lựa chọn, thứ tự đáp án và thời gian. Hồ sơ chính của bé được tách khỏi hồ sơ kiểm thử.
- Đề thi thử có 25 câu thuộc đủ 16 dạng, gồm hai nhóm đọc hiểu đủ 5 câu và hai câu cùng nhóm hình. Điểm bài đã nộp dùng tổng số câu và giữ nguyên khi luyện câu còn trống.
- Mục Ôn 5 phút lấy tối đa năm câu từ Săn lại câu sai. Dạng trắc nghiệm đầu tiên có lý do riêng từng câu, các dạng còn lại dùng lời giải hoặc gợi ý theo dạng.
- Đã thử 50 đề, chấm 1/20 câu, nộp 1/25 câu, đóng/mở tab, chuyển nháp giữa tab, và ôn năm câu. Kiểm cache v3.3 bằng Chrome qua localhost. Công việc ở máy cục bộ.
