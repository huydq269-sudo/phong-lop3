# Nhật Ký Nâng Cấp V2 (`v2-upgrade`)

> Dự án: Bộ 3 web học tập Lớp 3 (`index.html`, `luyen-de-hk1.html`, `b_t_p_l_i_luy_n_g_10_ng_n.html`)  
> Nguyên tắc: Toàn bộ mã nâng cấp nằm trong `v2-upgrade/`, trỏ media qua `../assets/...`, giữ nguyên thư mục gốc và key `localStorage` cũ.

---

## PHA 1 — Trục liên thông chung (`core.js` & `core.css`)

- **Thời gian & Trạng thái:** 2026-12-14 — `DONE`
- **Danh sách file đã tạo mới / chỉnh sửa:**
  - Tạo mới `v2-upgrade/.gitignore`: bỏ qua `*.bak`, `Thumbs.db`, `Desktop.ini`, `.DS_Store`, `*.tmp`.
  - Tạo mới `v2-upgrade/assets/core.css`: style cho thanh điều hướng liên thông 3 môn (`.hub-nav`, `.hub-chip`), badge Ví Xu (`#hub-coin-badge`), nút sao lưu/khôi phục gộp (`.hub-backup-actions`), responsive gọn trên mobile.
  - Tạo mới `v2-upgrade/assets/core.js`: module `window.HubV2` quản lý `hub_v2_state` (`coins`, `awardedKeys`, `weakWords`, `weakKeys`, `studentName`, `studentClass`), đồng bộ 2 chiều với `ioe_grade3_practice_v1` và `phong_hk1_exams_v1`, hỗ trợ Xuất/Nhập JSON gộp 3 môn (`be-tap-lai-v1`, `phong_hk1_exams_v1`, `ioe_grade3_practice_v1`, `hub_v2_state`), toast thông báo và `fireConfetti()`.
  - Tạo bản sao & cập nhật trong `v2-upgrade/`:
    - `v2-upgrade/data.js`, `v2-upgrade/exams-data.js`, `v2-upgrade/app.js`: đổi toàn bộ đường dẫn media sang `../assets/...` (không copy đúp `assets/`), thêm đồng bộ profile & hook `HubV2` vào `app.js`.
    - `v2-upgrade/index.html`, `v2-upgrade/styles.css`: nhúng `assets/core.css?v=2`, `assets/core.js?v=2`, thêm `?v=2` cho `styles.css`, `data.js`, `app.js`.
    - `v2-upgrade/luyen-de-hk1.html`: nhúng `assets/core.css?v=2`, `assets/core.js?v=2`, `exams-data.js?v=2`, đổi đường dẫn audio TV sang `../assets/audio/tv/...`, gắn thanh liên thông 3 môn (`mountNavBar`), đồng bộ `studentName`/`studentClass`, sửa responsive mobile `390x844` (`.inline-dots`, `.content-area`, `.exam-footer-nav`, `.tts-bar`).
    - `v2-upgrade/b_t_p_l_i_luy_n_g_10_ng_n.html`: nhúng `assets/core.css?v=2`, `assets/core.js?v=2`, đổi ảnh sang `../assets/typing/...`, gắn `HubV2.mountNavBar` chế độ `inline`.
- **Thư viện CDN đã nhúng:**
  - Google Fonts (`Be Vietnam Pro`, `Baloo 2`, `JetBrains Mono`, `Nunito`) kế thừa từ bản gốc; **chưa nhúng CDN mới** ở Pha 1 (các module lõi chạy offline 100%).
- **Kết quả test thực tế (Local HTTP Server tại gốc repo + Playwright):**
  - `1366x768`:
    - `index.html`: hiển thị đủ 3 nút chuyển môn, badge `🪙 0 Xu`, `overflowX=False`, xuất JSON gộp `lop3-v2-hub` thành công.
    - `luyen-de-hk1.html`: tự đồng bộ `Nguyễn Hà My` / `3C` từ trang IOE, audio & hình ảnh tải `HTTP 200`, `overflowX=False`.
    - `b_t_p_l_i_luy_n_g_10_ng_n.html`: vừa khít 1 màn hình desktop (`scrollHeight: 768`, `innerHeight: 768`), bảo toàn `#hands-overlay` (`26` phần tử SVG), `overflowX=False`.
  - Mobile `390x844`: cả 3 trang đạt `overflowX=False`.
  - Console errors: `0` | HTTP `>= 400`: `0`.
- **Phần cần chủ dự án cấu hình thêm:** Không có.

---

## PHA 2 — Nâng cấp Toán & Tiếng Việt (`v2-upgrade/luyen-de-hk1.html`)

- **Thời gian & Trạng thái:** 2026-12-14 — `DONE`
- **Danh sách file đã tạo mới / chỉnh sửa:**
  - Chỉnh sửa `v2-upgrade/luyen-de-hk1.html`:
    - Thêm tính năng **Chấm chính tả soi từng từ (`🔍 Soi lỗi chính tả`)** ngay dưới ô `dictation`: ưu tiên `Diff.diffArrays` tách theo từ giữ nguyên dấu tiếng Việt, kèm hàm `simpleWordDiff` chạy fallback khi offline/lỗi CDN; tô xanh từ đúng (`.diff-ok`), gạch đỏ từ mẫu thiếu/nhầm (`.diff-del`), cam từ gõ thừa (`.diff-ins`), đếm số lỗi và đẩy tự động các từ viết sai/thiếu vào `HubV2.addWeakWord(..., 'tv-dictation')`.
    - Thêm **Bảng nháp vẽ tay môn Toán (`#math-scratch-fab` / `#math-scratch-drawer`)**: chỉ hiện khi ở tab Toán và tự ẩn khi sang Tiếng Việt hoặc khi In (`@media print`), hỗ trợ chuột + cảm ứng (Pointer Events), chọn mực Đen/Đỏ, Xóa sạch, Đóng.
    - Nâng cấp `submitCurrentExam`: thưởng `+10 🪙` khi nộp đề và thưởng thêm `+20 🪙` + pháo hoa `HubV2.fireConfetti()` khi phần tự chấm đạt từ `8.0/10` điểm trở lên.
- **Thư viện CDN đã nhúng:**
  - `diff` v7.0.0: `https://cdn.jsdelivr.net/npm/diff@7.0.0/dist/diff.min.js` — **Có fallback offline** (`simpleWordDiff` dựa trên LCS nội bộ khi `window.Diff` vắng mặt).
  - `canvas-confetti` v1.9.3: `https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js` — **Có fallback an toàn** (bọc `try/catch` trong `HubV2.fireConfetti()`, bỏ qua êm khi offline).
- **Kết quả test thực tế (Playwright `pw_test_phase2.py`, server tại gốc repo):**
  - Chính tả Đề 1 TV: soi lỗi nhận diện chính xác từ đúng/thiếu/gõ sai (`diffArrays` + test ép `window.Diff = null` cho `simpleWordDiff`), đẩy vào `hub_v2_state.weakWords` (`source: 'tv-dictation'`).
  - Bảng nháp Toán: nút `📝 Mở nháp` ẩn ở tab TV, hiện ở tab Toán, vẽ nét mực đỏ lên Canvas + Xóa sạch + Đóng hoạt động bình thường.
  - Nộp Đề 1 Toán (`10/10` câu trắc nghiệm & tính toán -> `10,0 / 10 điểm`): cập nhật badge `🪙 30 Xu` và kích hoạt pháo hoa (`confetti=1`).
  - Responsive: `1366x768` và `390x844` đều đạt `overflowX=False`; Console errors: `0`; HTTP `>= 400`: `0`.
- **Phần cần chủ dự án cấu hình thêm:** Không có.

---

## PHA 3 — Nâng cấp Tập gõ 10 ngón (`v2-upgrade/b_t_p_l_i_luy_n_g_10_ng_n.html`)

- **Thời gian & Trạng thái:** 2026-12-14 — `DONE`
- **Danh sách file đã tạo mới / chỉnh sửa:**
  - Chỉnh sửa `v2-upgrade/b_t_p_l_i_luy_n_g_10_ng_n.html`:
    - Bảo toàn 100% khung `#hands-overlay`, bộ gõ Telex (`makeTelexLine`), xe chạy tiến độ, schema `be-tap-lai-v1` và bố cục khít 1 màn hình desktop (`1366x768`, `scrollHeight=768`).
    - Thêm `dynamicSession` + `currentGame()` cho phép tạo bài luyện động không ghi đè tiến độ bài chuẩn: đọc `HubV2.getWeakWords()` để ghim bài **"🔥 Gõ lại từ vừa sai"** lên đầu modal `#lesson-list` (tự bật chế độ gõ Telex nếu có từ tiếng Việt có dấu, hoặc không dấu nếu toàn từ tiếng Anh IOE).
    - Nâng cấp `recordWrong`: ghi nhận từng phím hay gõ sai vào `HubV2.recordWeakKey(expected)`; hiển thị bảng **"📊 Top 5 phím hay gõ nhầm"** ngay trong modal chọn bài kèm nút **"🎯 Luyện 5 phím này"** sinh bài tập tổ hợp 5 phím đó.
    - Nâng cấp `playSuccessSound`: dùng Web Audio API kết hợp âm trầm ấm + tiếng click lọc dải bandpass mô phỏng phím cơ êm tai (vẫn tuân theo nút tắt âm).
    - Trong `acceptSteps` khi hoàn thành bài: bắn pháo hoa `HubV2.fireConfetti()` và cộng `+20 🪙` (bài chuẩn) hoặc `+10 🪙` (bài luyện từ yếu/phím yếu).
- **Thư viện CDN đã nhúng:**
  - `canvas-confetti` v1.9.3: `https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js` — **Có fallback an toàn** (bọc `try/catch` trong `HubV2.fireConfetti()`).
- **Kết quả test thực tế (Playwright `pw_test_phase3.py`, server tại gốc repo):**
  - `1366x768`: `scrollHeight=768`, `innerHeight=768`, `overflowX=False`, `#hands-overlay` nguyên vẹn (`36` node SVG).
  - Sau khi gõ sai 3 lần ở phím `F`, modal Chọn bài hiển thị `🔥 Gõ lại từ vừa sai` ở vị trí đầu tiên và mục `Top 5 phím hay gõ nhầm: F (3)` cùng nút `🎯 Luyện 5 phím này`.
  - Hoàn thành bài luyện Telex từ yếu: mở `#finish-panel`, cập nhật badge `🪙 10 Xu`, kích hoạt pháo hoa (`confetti=1`).
  - Khởi chạy bài `🎯 Luyện 5 phím này` thành công; kiểm tra Mobile `390x844` đạt `overflowX=False`; Console errors: `0`; HTTP `>= 400`: `0`.
- **Phần cần chủ dự án cấu hình thêm:** Không có.

---

## PHA 4 — Nâng cấp IOE (`v2-upgrade/index.html`, `app.js`, `styles.css`, `config.js`)

- **Thời gian & Trạng thái:** 2026-12-14 — `DONE`
- **Danh sách file đã tạo mới / chỉnh sửa:**
  - Tạo mới `v2-upgrade/config.js`: khai báo `window.APP_CONFIG = { TELEGRAM_WEBHOOK_URL: "" }` (không hardcode token) và hàm `window.sendReport(payload)` gửi JSON qua `POST` trong `try/catch`, tự động bỏ qua êm (`{ skipped: true }`) khi URL trống.
  - Chỉnh sửa `v2-upgrade/index.html`: nhúng CDN `canvas-confetti@1.9.3` và `config.js?v=2` trước `app.js?v=2`.
  - Chỉnh sửa `v2-upgrade/styles.css`: bổ sung style cho nút ghim `.nav-item-hunt`, `.nav-item-mock`, `.mock-banner`, `.mock-timer-pill`, `.mock-context` và `.hunt-card-actions`.
  - Chỉnh sửa `v2-upgrade/app.js`:
    - Lưu thêm `wrongKeys` trong `ioe_grade3_practice_v1` (tương thích ngược).
    - Nâng cấp `gradeAndSyncSections`: câu đúng cộng `+2 🪙` (`HubV2.addCoins`) và tự xóa khỏi `wrongKeys`; câu làm sai ghi vào `state.wrongKeys` và trích xuất từ vựng tiếng Anh vào `HubV2.addWeakWord(..., 'ioe')`.
    - Ghim mục **"🔥 Săn lại câu sai (N)"** ở đầu `#section-nav` (tái sử dụng `renderStandaloneQuestionCard` cho cả 16 dạng bài, sửa đúng tự gạch khỏi danh sách và cộng Xu).
    - Ghim mục **"⏱️ Thi thử 30 phút"** ngay bên dưới (chọn ngẫu nhiên 25 câu độc lập không ghi đè `state.answers`, đếm ngược `30:00`, nộp bài / hết giờ tự chấm, thưởng `+15 🪙` + `+25 🪙` và bắn pháo hoa nếu đạt `>= 80%`, đồng thời gọi `window.sendReport(...)`).
- **Thư viện CDN đã nhúng:**
  - `canvas-confetti` v1.9.3: `https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js` — **Có fallback an toàn** (bọc `try/catch` trong `HubV2.fireConfetti()`).
- **Kết quả test thực tế (Playwright `pw_test_phase4_e2e.py`, server tại gốc repo):**
  - `config.js`: `TELEGRAM_WEBHOOK_URL === ""`, `sendReport()` trả `{ skipped: true }` sạch sẽ.
  - Làm sai Câu 1 & đúng Câu 2 (Dạng 1) -> `Săn lại câu sai` hiện `1`, `weakWords` nhận từ nguồn `'ioe'`, Xu lên `2`.
  - Vào `🔥 Săn lại câu sai`, sửa đúng Câu 1 -> đếm về `0`, hiện thẻ chúc mừng, Xu lên `4`.
  - Vào `⏱️ Thi thử 30 phút`: nạp đủ `25` câu, đồng hồ đếm ngược chạy (`30:00 -> 29:59`), nộp `22/25` (`88%`) -> thưởng `+40 🪙` (tổng `44 Xu`), bắn pháo hoa (`confetti=1`).
- **Phần cần chủ dự án cấu hình thêm:**
  - Nếu muốn nhận báo cáo điểm thi thử IOE về Telegram/Webhook, điền URL Webhook (Cloudflare Worker / Bot proxy) vào biến `TELEGRAM_WEBHOOK_URL` trong [`v2-upgrade/config.js`](./config.js).

---

## BẢNG TỔNG KẾT NGHIỆM THU CUỐI

| Trang (`v2-upgrade/`) | Desktop (`1366x768`) | Mobile (`390x844`) | Console Errors | HTTP `>= 400` | Trạng thái nổi bật |
|---|---|---|---|---|---|
| `index.html` (IOE Lớp 3) | Đạt (`overflowX=False`) | Đạt (`overflowX=False`) | `0` | `0` | Đồng bộ profile, `44 Xu`, Săn câu sai, Thi thử 30p, `config.js` |
| `luyen-de-hk1.html` (Toán & TV) | Đạt (`overflowX=False`) | Đạt (`overflowX=False`) | `0` | `0` | Soi lỗi chính tả `diffArrays` + fallback, Nháp Toán Canvas, Pháo hoa `>=8.0` |
| `b_t_p_l_i_luy_n_g_10_ng_n.html` (Gõ 10 ngón) | Đạt (`768<=768`, `overflowX=False`) | Đạt (`overflowX=False`) | `0` | `0` | `#hands-overlay` nguyên vẹn, Bài từ yếu, Top 5 phím yếu, Phím cơ WebAudio |

- **Kiểm tra Git an toàn thư mục gốc:** `git -C "D:\Phong" status -sb` chỉ báo `?? v2-upgrade/` — **không sửa/xóa bất kỳ file nào ngoài `v2-upgrade/`**.

### Hướng dẫn 1 lệnh đẩy lên GitHub Pages / Cloudflare Pages
Sau khi kiểm tra hài lòng, chạy lệnh sau tại `D:\Phong` để đẩy bản `v2-upgrade/` lên GitHub Pages (`https://huydq269-sudo.github.io/phong-lop3/v2-upgrade/`) hoặc đồng thời trigger Cloudflare Pages nếu repo đã liên kết:

```powershell
git -C "D:\Phong" add v2-upgrade; git -C "D:\Phong" commit -m "Add V2 connected learning hub inside v2-upgrade"; git -C "D:\Phong" push origin main
```

---

## ĐƯA BẢN V2 RA THƯ MỤC GỐC (`D:\Phong\`) — 2026-12-14

- Đã sao lưu toàn bộ 7 file V1 gốc vào `backups/v1-root-backup/` (bị `.gitignore` bỏ qua, không đẩy lên Git).
- Đã đồng bộ `index.html`, `styles.css`, `app.js`, `luyen-de-hk1.html`, `b_t_p_l_i_luy_n_g_10_ng_n.html`, `config.js`, `assets/core.js`, `assets/core.css` ra thư mục gốc `D:\Phong\`, chuẩn hóa toàn bộ đường dẫn `../assets/` thành `assets/` và tăng query cache-busting lên `?v=3`.
- Vẫn giữ nguyên thư mục `v2-upgrade/` để link `/v2-upgrade/` tiếp tục hoạt động song song.
