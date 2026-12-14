# Nhật Ký Nâng Cấp V3 — Game Hóa Đánh Boss + Cửa Hàng + PWA + Seedance 2.5 (`v3-gamification`)

> Nhánh làm việc: `v3-gamification` (tách từ `main`, chưa merge, chưa push)

---

## PHA 1 — Bộ Ảnh Nhân Vật, Boss 3D Pixar & Icon PWA (`assets/v3/img/`)

- **Trạng thái:** `DONE`
- **Tài nguyên đã tạo & nén (Pillow `LANCZOS` + WebP/PNG):**

| File | Kích thước | Dung lượng | Vai trò |
|---|---|---|---|
| `assets/v3/img/avatar-rookie.webp` | 256x256 | 9.8 KB | Avatar mặc định (0 Xu) |
| `assets/v3/img/avatar-hero.webp` | 256x256 | 10.4 KB | Siêu nhân nhí (50 Xu) |
| `assets/v3/img/avatar-astro.webp` | 256x256 | 15.3 KB | Phi hành gia nhí (100 Xu) |
| `assets/v3/img/avatar-dragon.webp` | 256x256 | 9.1 KB | Rồng con đi học (180 Xu) |
| `assets/v3/img/avatar-mecha.webp` | 256x256 | 12.6 KB | Chiến binh Robot (280 Xu) |
| `assets/v3/img/boss-dragon.webp` | 384x384 | 13.9 KB | Boss IOE: Rồng Từ Vựng |
| `assets/v3/img/boss-slime.webp` | 384x384 | 12.7 KB | Boss Toán: Quái Vật Mực Tím |
| `assets/v3/img/boss-robot.webp` | 384x384 | 11.3 KB | Boss Tiếng Việt: Robot Chính Tả |
| `assets/v3/img/icon-192.png` | 192x192 | 44.1 KB | Icon PWA 192x192 |
| `assets/v3/img/icon-512.png` | 512x512 | 289.6 KB | Icon PWA 512x512 |

---

## PHA 2 — Tạo 6 Video Hoạt Hình Seedance 2.5 Trên CapCut Web (`assets/v3/media/`)

- **Trạng thái:** `DONE` (6/6 `.mp4` tạo thành công trên CapCut Web Seedance 2.5, nén siêu nhẹ FFmpeg)
- **Chi tiết 6 video đã tạo, nén & bật `true` trong [`assets/v3/media/manifest-media.js`](assets/v3/media/manifest-media.js):**

| Clip | Nguồn gốc | Dung lượng gốc | Sau nén FFmpeg | Thông số nén |
|---|---|---|---|---|
| `assets/v3/media/boss-dragon-idle.mp4` | Image-to-Video (`boss-dragon.webp`, `1:1`) | 912.5 KB | 111.1 KB | `480px`, `24fps`, `-an`, `crf 28` |
| `assets/v3/media/boss-slime-idle.mp4` | Image-to-Video (`boss-slime.webp`, `1:1`) | 1,376.3 KB | 158.2 KB | `480px`, `24fps`, `-an`, `crf 28` |
| `assets/v3/media/boss-robot-idle.mp4` | Image-to-Video (`boss-robot.webp`, `1:1`) | 564.7 KB | 56.3 KB | `480px`, `24fps`, `-an`, `crf 28` |
| `assets/v3/media/boss-defeat.mp4` | Image-to-Video (`boss-dragon.webp`, `1:1`) | 2,256.4 KB | 488.3 KB | `540px`, `24fps`, `aac 64k`, `crf 27` |
| `assets/v3/media/victory-hero.mp4` | Image-to-Video (`avatar-hero.webp`, `1:1`) | 1,972.3 KB | 435.5 KB | `540px`, `24fps`, `aac 64k`, `crf 27` |
| `assets/v3/media/car-turbo.mp4` | Text-to-Video (`16:9`) | 2,142.0 KB | 283.2 KB | `540px`, `24fps`, `aac 64k`, `crf 27` |

- Tổng dung lượng 6 video sau nén: **1,532.6 KB (~1.5 MB)**; đã xóa sạch thư mục tạm `assets/v3/media/raw/`.
- Điểm tín dụng CapCut Web còn lại sau khi hoàn tất 6 clip: `6,926`.

---

## PHA 3 — Trục Game Hóa & Cửa Hàng Đổi Xu (`assets/core.js`, `assets/core.css`, `b_t_p_l_i_luy_n_g_10_ng_n.html`)

- **Trạng thái:** `DONE`
- **Các file đã nâng cấp:**
  - `assets/core.css` & `assets/core.js`:
    - Mở rộng `hub_v2_state` sang schema V3 tương thích ngược hoàn toàn (`lifetimeCoins`, `ownedCars`, `equippedCar`, `ownedAvatars`, `equippedAvatar`, `streak`, `daily`, `rewards`, `redeemHistory`, `unlockedHints`, `lastRankIndex`).
    - Thêm cụm Topbar V3 trên cả 3 trang: Avatar bo tròn phát sáng theo Hạng + huy hiệu `🔥 Streak` (bấm mở Modal **🎯 Nhiệm Vụ Hôm Nay & Danh Hiệu**) và nút **🛒 Cửa Hàng**.
    - Cài đặt 5 Danh hiệu (`0` Tân Binh → `1000` Trùm Cuối Vũ Trụ), 3 Nhiệm vụ ngày (`ioe_10`, `typing_1`, `hk1_1`), cơ chế bật lửa Streak từ `>= 2/3` nhiệm vụ, mở **Rương Vàng (+25 Xu)** + Popup Chiến Thắng toàn màn hình khi đạt `3/3` hoặc Thăng Hạng.
    - Cài đặt Modal **🛒 Cửa Hàng Đổi Xu** 3 tab: Gara 5 Siêu Xe SVG hướng phải (Đỏ / Cảnh Sát / F1 Tia Chớp / Xe Tăng Robot / Phi Thuyền Tên Lửa), 5 Avatar Pixar `.webp`, và Đổi Quà Ngoài Đời có **Khóa Phụ Huynh** (phép nhân `6-9 × 6-9`) + tùy chỉnh danh sách quà + lịch sử đổi.
  - `b_t_p_l_i_luy_n_g_10_ng_n.html`: gắn `manifest-media.js?v=3`, thay skin SVG xe trực tiếp trên đường đua theo `hub:car-changed`, ghi nhận nhiệm vụ `typing` khi xong bài, hiện hiệu ứng `COMBO` nổi không làm đổi chiều cao `768px`, thêm thẻ PWA `manifest.json`.

---

## PHA 4 & PHA 5 — Đấu Trường Boss + Nâng Cấp "Dễ Học Hơn" (`index.html`, `app.js`, `styles.css`, `luyen-de-hk1.html`)

- **Trạng thái:** `DONE`
- **Tính năng đã tích hợp:**
  - **Boss Arena HUD & Hạ gục Boss:**
    - `index.html` (`app.js`): Gắn Boss **🐉 Boss Rồng Từ Vựng** (`boss-dragon.webp` / `boss-dragon-idle.mp4`) + 5 trái tim + thanh máu HP động vào chế độ **⏱️ Thi thử 30 phút**; nộp đạt `>= 80%` kích hoạt popup **Hạ Gục Boss** (`boss-defeat`) + mưa pháo hoa.
    - `luyen-de-hk1.html`: Gắn Boss **🟣 Quái Vật Mực Tím** (Toán) và **🤖 Robot Chính Tả** (Tiếng Việt) ngay dưới header đề thi; nộp bài ghi nhận nhiệm vụ ngày `hk1`, trừ HP theo điểm, đạt `>= 8,0/10` kích hoạt **Hạ Gục Boss**.
    - Hiệu ứng **🔥 COMBO** nổi khi trả lời đúng liên tiếp ở IOE và gõ chính xác liên tiếp ở Bé Tập Lái.
  - **Dễ học hơn cho bé lớp 3:**
    - Nút **💡 Gợi ý (-5 Xu)** trên câu hỏi IOE (50/50 gạch 2 đáp án sai cho trắc nghiệm; hé lộ chữ cái đầu + số từ/ký tự cho điền từ/sắp xếp; lưu trạng thái mở miễn phí lại).
    - Nút **💡 Gợi ý (-5 Xu)** trên Toán & Tiếng Việt (hiển thị định hướng bước 1 từ `q.sampleAnswer`, tự che đáp số cuối bằng `...`, dùng được ngay không cần mở Khóa Phụ huynh).
    - Nút **🔊 Đọc đề** dùng `window.speechSynthesis` (`vi-VN`, tốc độ `0.85`), bấm lần nữa để tắt và tự dừng khi chuyển đề.
    - Tối ưu mobile/iPad: gắn `inputMode="decimal"` cho ô nhập số thuần môn Toán và đảm bảo `<canvas id="math-scratch-canvas">` giữ `touch-action: none`.

---

## PHA 6 — Đóng Gói PWA & Nghiệm Thu Playwright Toàn Diện

- **Trạng thái:** `DONE`
- **File PWA mới tạo:**
  - [`manifest.json`](manifest.json): cấu hình chuẩn GitHub Pages dùng đường dẫn tương đối (`start_url: "./index.html"`, `scope: "./"`, `display: "standalone"`, icon `192x192` & `512x512`).
  - [`sw.js`](sw.js): cache `phong-lop3-v3`, chiến lược **Network-First** cho HTML/JS/CSS/JSON và **Cache-First** cho `.webp`/`.png`/`.mp3`/`.mp4` (chỉ cache response `HTTP 200`, không cache `206 Partial Content`). Đăng ký tự động qua `HubV2.registerPWA()` trong `assets/core.js`.
  - Đã gắn `<link rel="manifest" href="manifest.json">` + meta iOS Web App + nâng query `?v=3` trên cả 3 trang HTML.
- **Kết quả kiểm thử Playwright thực tế (`pw_test_v3_all.py`, Desktop `1366x768` & Mobile `390x844`):**
  - `index.html`, `luyen-de-hk1.html`, `b_t_p_l_i_luy_n_g_10_ng_n.html`: cả desktop lẫn mobile `overflowX=False`, `Console errors: 0`, `HTTP >= 400: 0`.
  - `b_t_p_l_i_luy_n_g_10_ng_n.html` (`1366x768`): `scrollHeight <= 768`, `#hands-overlay` nguyên vẹn, mở khóa xe **Siêu Xe F1 Tia Chớp** (`120 Xu`) bật popup phát `car-turbo.mp4` (`readyState >= 2`) và đổi ngay SVG xe F1 trên đường đua.
  - Shop 3 tab + Khóa Phụ huynh: mở khóa **Siêu Nhân Nhí** (`50 Xu`) phát `victory-hero.mp4` (`readyState >= 2`) và đổi avatar góc trên; đổi quà ngoài đời bị chặn khi nhập sai phép nhân và trừ đúng `-100 Xu` khi nhập đúng.
  - Nhiệm vụ ngày & Danh hiệu: hiển thị đủ 3 nhiệm vụ + thanh tiến độ hạng.
  - IOE: nút `💡 Gợi ý (-5 Xu)` kích hoạt 50/50 gạch 2 đáp án sai; Thi thử 30 phút hiện **🐉 Boss Rồng Từ Vựng** phát `boss-dragon-idle.mp4` (`readyState >= 2`), nộp `22/25` kích hoạt popup **Hạ Gục Boss** phát `boss-defeat.mp4` (`readyState >= 2`) và đưa HP về `0%`.
  - Toán & Tiếng Việt HK1: hiện **🤖 Robot Chính Tả** (`boss-robot-idle.mp4`) và **🟣 Quái Vật Mực Tím** (`boss-slime-idle.mp4`, `readyState >= 2`), nút `🔊 Đọc đề`, nút `💡 Gợi ý (-5 Xu)` bước 1 che đáp số, `inputmode="decimal"`, canvas nháp giữ `touch-action: none`, nộp đạt `>= 8,0` kích hoạt **Hạ Gục Boss**.
  - PWA: `manifest.json` và `sw.js` + toàn bộ icon trả `HTTP 200`.
- **Dọn dẹp & Trạng thái Git:**
  - Không còn file `.py` test tạm hoặc thư mục `assets/v3/media/raw/` trong `D:\Phong`.
  - Toàn bộ thay đổi đang nằm an toàn trên nhánh `v3-gamification` (chưa merge vào `main`, chưa push lên GitHub để bạn kiểm duyệt trước).
