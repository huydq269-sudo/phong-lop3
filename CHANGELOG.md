# Nhật ký thay đổi — Bộ luyện lớp 3

File này gộp HISTORY.md và V3_UPGRADE_LOG.md cũ (từ V3.7.3). Bản mới ghi ở mục "Tóm tắt", chi tiết các pha V3 ở dưới.

## Tóm tắt các phiên bản

- V3.5 đã kiểm thử cục bộ (`node --check`, `tests/verify_ioe_v33.py`, Playwright Desktop/Mobile, test cô lập chéo `mo_*`, Service Worker offline `phong-lop3-v3.5`).
- V3.7.0 (16/12/2026): trang chủ `index.html` chọn môn; IOE chuyển sang `ioe.html`; tách `toan.html` và `tieng-viet.html` (dùng chung `assets/hk1.js`, `assets/hk1.css`), `luyen-de-hk1.html` thành trang chuyển hướng; thanh chọn 5 môn trên mọi trang (thêm Tin học); gộp Tiện ích + Bố mẹ + Xóa bài vào một menu 👪 Bố mẹ; họ tên thu gọn thành chip. Đã chạy `tests/verify_ioe_v33.py` (6 trang, desktop + mobile) và `tests/verify_tin_v36.py`.
- V3.7.1 (16/12/2026): Tin học thêm Đề 4 (20 câu theo đề ôn PDF, câu 2 sửa đáp án A thành "Mang vở vẽ và hộp màu" cho khớp thông báo) và Đề 5, Đề 6 luyện thêm 20 câu; trang chủ chào chung "Chào bạn!" và dùng avatar đang chọn; sửa menu Sao lưu ở thanh trên bị hiện sẵn trên trang Tin học/Gõ 10 ngón.
- V3.7.2 (16/12/2026): cửa sổ Nhiệm vụ hôm nay có nút Làm luôn cạnh từng nhiệm vụ (IOE, Gõ 10 ngón, Toán / Tiếng Việt); đang ở đúng trang thì nút chỉ đóng cửa sổ.
- V3.7.3 (16/12/2026): 16 dạng bài IOE có Rồng Từ Vựng (đúng từ 80% thì hạ gục); Tin học có Boss Robot Lỗi Máy (từ 8 điểm) và nhãn 💻 TIN HỌC; thêm môn Công nghệ (cong-nghe.html + cong-nghe-data.js: 2 đề ôn HK1 Kết nối tri thức, 7 trắc nghiệm máy chấm + 3 tự luận bố mẹ chấm Đạt/Chưa đạt, Kiến thức cần nhớ, Boss Quái Chập Điện; lưu ở phong_hk1_exams_v1.cn); logo lớp 3A2 làm nền mờ các trang (trừ Gõ 10 ngón); gộp HISTORY.md và V3_UPGRADE_LOG.md thành CHANGELOG.md. Kiểm thử thêm tests/verify_cn_v373.py.
- V3.7.4 (16/12/2026): trang Công nghệ dùng đúng khung của Toán/Tiếng Việt (thanh trên có nhãn môn, đồng hồ 35 phút, tiến độ "x / 2 đề", menu 👪 Bố mẹ đủ mục; cột trái là bản đồ: Kiến thức cần nhớ + 2 đề có sao; nội dung đề bên phải, nút Đề trước/Đề tiếp theo). Logic ở assets/cn.js, dữ liệu cũ giữ nguyên.
- V3.7.5 (16/12/2026): Công nghệ thêm Đề 3–6 luyện thêm (cùng dạng 7 trắc nghiệm + 3 tự luận, theo 5 bài HK1 Kết nối tri thức).
- V3.7.6 (16/12/2026): Công nghệ đảo vị trí đáp án để đáp án đúng rải đều A, B, C, D (bài đã làm vẫn giữ đúng).
- V4.0.0 (16/12/2026): Bộ đồ họa Chibi 3D V4 trong `assets/v4/` (5 Quái 3 trạng thái khỏe/bị đánh/gục 512×512 PNG nền trong suốt + clip gục MP4 ≤ 1 MB tải khi cần `preload="none"`, 6 Icon môn học 256×256 PNG, 5 Huy hiệu danh hiệu 256×256 PNG, 4 sơ đồ bộ phận Công nghệ có chú thích tiếng Việt gắn vào Kiến thức cần nhớ); giữ lời chào chung "Chào bạn!" và clip Phong chào/khen/gáy; đồng bộ cache ngoại tuyến `phong-lop3-v4.0.0`.
- V4.1.0 (16/12/2026): Hoàn thiện bản nâng cấp "Game Juice + Ghost Duel + QR Sync + Auto-Guard": gom toàn bộ thư viện JS vào `assets/vendor/` chạy ngoại tuyến 100%; thêm công cụ `scripts/bump-version.mjs`; bổ sung hiệu ứng âm thanh ZzFX + pháo hoa `assets/sfx.js` (nút loa topbar, lưu `sfxEnabled` trong `hub_v2_state`); Đấu Bóng Ma `#duel=...` và Thẻ chiến tích PNG 720×960 (`assets/duel-card.js`) trên 5 môn thi; thu giọng `MediaRecorder` trong mục I. Đọc thành tiếng (`tieng-viet.html`); mã chuyển máy LZString + QR có điều kiện trong `assets/mastery.js` giữ cô lập `mo_*`; bộ kiểm `tests/verify_v41.py` và cache ngoại tuyến `phong-lop3-v4.1.0`.
- V4.2.0 (17/12/2026): Thêm Chat 1-1 kiểu Zalo mini (`chat.html`, `assets/chat.js`, `assets/chat.css`, `assets/chat-config.js`, `assets/vendor/supabase.min.js` + `docs/supabase-chat-setup.sql`, `docs/CHAT_SETUP.md`) với đăng nhập nick `@lop3.local` (lưu riêng ở `phong_lop3_chat_auth_v1`, không xuất vào backup), Sticker Chibi 3D, Câu nhanh, gửi/nhận kèo Đấu Bóng Ma 1 chạm, lọc từ thô tục, chống spam 3 giây, Khóa Phụ huynh, nút 💬 Chat trên nav & trang chủ (giữ Gõ 10 ngón `<= 768px`), cache ngoại tuyến `phong-lop3-v4.2.0` (`supabase.co` network-only) và kiểm thử `tests/verify_chat_v42.py`.
- V4.3.0 (17/12/2026): Bổ sung Đấu Trường Đua Top Công Bằng (`assets/race-rules.js`, `assets/leaderboard.js`, `assets/leaderboard.css`, `docs/supabase-leaderboard-setup.sql`): luật Xu đua công bằng (100% lần đầu, 30% làm lại, 0% lần 3+, trần `100 Xu/ngày` UTC+7), xe 3D chạy theo `%` mục tiêu tuần (tùy chỉnh trong menu Bố mẹ), đường đua thu gọn trên `index.html`, tab `💬 Tin nhắn` / `🏆 Đua Top` trên `chat.html` (4 khối: Đường đua, Boss Đồng đội, Đối kháng Đấu Bóng Ma, Tủ cúp tuần), nút `📢 Khoe vào chat` (cooldown 60s), tự động hạ cấp khi ngoại tuyến/chưa chạy SQL, ẩn toàn bộ phần đua top khi Khóa Phụ huynh tắt chat, cache `phong-lop3-v4.3.0`, kiểm thử `tests/verify_leaderboard_v43.py` + `docs/demo-v43.webm`.
- V4.4.0 (18/12/2026): Nâng cấp giọng đọc tự nhiên `Gemini 3.8 TTS` giọng `Sulafat` (`48 kbps` mono) cho đủ **30/30 phiếu "I. Đọc thành tiếng"** Tiếng Việt (`ra-01`–`ra-25` bằng `gemini-3.8-flash-tts`, `ra-26`–`ra-30` bằng `gemini-3.8-flash-lite-tts`, tổng `6,46 MB` / `1.127s`) trong `assets/audio/read-aloud/<id>-<hash>.mp3` + `manifest.json` (giữ nguyên 224 file `assets/audio/tv/` và 20 file `assets/audio/ioe/`); trình phát dùng chung 1 `HTMLAudioElement` (`assets/audio-player.js`, `preservesPitch = true` ở `0.85x`, tự lùi mượt về `speechSynthesis`, không tự phát khi mở trang); `sw.js` tách cache `phong-lop3-audio-v1` (giới hạn `300` file / `60 MB`) tự cắt `206 Range` từ bản `200` khi phát ngoại tuyến; công cụ dev `scripts/generate-tts.mjs` và kiểm thử `tests/verify_tts_p1.py`.

---

## Chi tiết V3 (Pha 1 đến V3.6.3) — Nhật Ký Nâng Cấp V3

> Nhánh làm việc: `v3-gamification` (đã merge vào `main` và push lên GitHub, commit `2aa09bc`)

---

### PHA 1 — Bộ Ảnh Nhân Vật, Boss 3D Pixar & Icon PWA (`assets/v3/img/`)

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

### PHA 2 — Tạo 6 Video Hoạt Hình Seedance 2.5 Trên CapCut Web (`assets/v3/media/`)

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

### PHA 3 — Trục Game Hóa & Cửa Hàng Đổi Xu (`assets/core.js`, `assets/core.css`, `b_t_p_l_i_luy_n_g_10_ng_n.html`)

- **Trạng thái:** `DONE`
- **Các file đã nâng cấp:**
  - `assets/core.css` & `assets/core.js`:
    - Mở rộng `hub_v2_state` sang schema V3 tương thích ngược hoàn toàn (`lifetimeCoins`, `ownedCars`, `equippedCar`, `ownedAvatars`, `equippedAvatar`, `streak`, `daily`, `rewards`, `redeemHistory`, `unlockedHints`, `lastRankIndex`).
    - Thêm cụm Topbar V3 trên cả 3 trang: Avatar bo tròn phát sáng theo Hạng + huy hiệu `🔥 Streak` (bấm mở Modal **🎯 Nhiệm Vụ Hôm Nay & Danh Hiệu**) và nút **🛒 Cửa Hàng**.
    - Cài đặt 5 Danh hiệu (`0` Tân Binh → `1000` Trùm Cuối Vũ Trụ), 3 Nhiệm vụ ngày (`ioe_10`, `typing_1`, `hk1_1`), cơ chế bật lửa Streak từ `>= 2/3` nhiệm vụ, mở **Rương Vàng (+25 Xu)** + Popup Chiến Thắng toàn màn hình khi đạt `3/3` hoặc Thăng Hạng.
    - Cài đặt Modal **🛒 Cửa Hàng Đổi Xu** 3 tab: Gara 5 Siêu Xe SVG hướng phải (Đỏ / Cảnh Sát / F1 Tia Chớp / Xe Tăng Robot / Phi Thuyền Tên Lửa), 5 Avatar Pixar `.webp`, và Đổi Quà Ngoài Đời có **Khóa Phụ Huynh** (phép nhân `6-9 × 6-9`) + tùy chỉnh danh sách quà + lịch sử đổi.
  - `b_t_p_l_i_luy_n_g_10_ng_n.html`: gắn `manifest-media.js?v=3`, thay skin SVG xe trực tiếp trên đường đua theo `hub:car-changed`, ghi nhận nhiệm vụ `typing` khi xong bài, hiện hiệu ứng `COMBO` nổi không làm đổi chiều cao `768px`, thêm thẻ PWA `manifest.json`.

---

### PHA 4 & PHA 5 — Đấu Trường Boss + Nâng Cấp "Dễ Học Hơn" (`index.html`, `app.js`, `styles.css`, `luyen-de-hk1.html`)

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

### PHA 6 — Đóng Gói PWA & Nghiệm Thu Playwright Toàn Diện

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
  - Toàn bộ thay đổi đã merge vào `main` và push lên GitHub (commit `2aa09bc`, nhánh `v3-gamification` trùng `main`, có thể xóa).


---

### V3.1 — Đại Tu Thẩm Mỹ Game Giáo Dục 3D AAA (Pixar / Brawl Stars / Duolingo Style)

- **Trạng thái:** `DONE` (đã duyệt ảnh và đẩy lên nhánh `main` GitHub)
- **Kiến trúc & Thư viện bổ sung:**
  - Google Fonts `Baloo 2` (tiêu đề / nút bấm) + `Nunito` / `Be Vietnam Pro` trên cả 3 trang (`?v=3.1`).
  - `gsap@3.12.5` (CDN `cdn.jsdelivr.net`, bọc `if (window.gsap)` có fallback CSS mượt khi offline).
  - PWA [`sw.js`](sw.js): nâng `CACHE_NAME` lên `'phong-lop3-v3.1'` và cập nhật toàn bộ query `?v=3.1`.
- **23 tài nguyên đồ họa 3D mới tách nền sạch (`rembg u2net`) trong `assets/v3/img/`:**
  - **6 Siêu xe hướng phải (`<= 320px`):** `car-red.webp` (`12.5 KB`), `car-police.webp` (`14.9 KB`), `car-f1.webp` (`11.3 KB`), `car-tank.webp` (`22.1 KB`), `car-rocket.webp` (`12.5 KB`), `car-dragon.webp` (`16.8 KB`, *Siêu Xe Rồng Lửa* 450 Xu).
  - **5 Huy hiệu Danh hiệu (`160x160`):** `rank-1.webp` (`8.8 KB`) → `rank-5.webp` (`10.8 KB`).
  - **7 Biểu tượng UI & Điều hướng (`128x128`):** `ui-coin.webp` (`5.8 KB`), `ui-flame.webp` (`6.5 KB`), `ui-chest-closed.webp` (`6.2 KB`), `ui-chest-open.webp` (`8.0 KB`), `nav-ioe.webp` (`6.5 KB`), `nav-hk1.webp` (`7.8 KB`), `nav-typing.webp` (`7.5 KB`).
  - **5 Phông nền Arena / Garage / Đường đua (`960x320`):** `bg-arena-dragon.webp` (`49.0 KB`), `bg-arena-slime.webp` (`61.9 KB`), `bg-arena-robot.webp` (`33.8 KB`), `banner-garage.webp` (`47.2 KB`), `bg-racetrack.webp` (`71.6 KB`).
- **Cải tiến giao diện chính (`assets/core.css`, `assets/core.js`, 3 trang HTML, `styles.css`):**
  - Topbar đồng bộ biểu tượng 3D thay toàn bộ `GB`/emoji.
  - Modal **Cửa Hàng Siêu Cấp** nền Arcade Dark-Vibrant + header `banner-garage.webp` + lưới xe `3 × 2` vừa khít `1366x768` không cuộn dọc, bệ spotlight, nhãn cấp độ hiếm shimmer, 2 thanh chỉ số (*Tốc độ*, *Độ ngầu*), nút 3D nhấn lún; đồng bộ phong cách cho Avatar, Đổi Quà (giữ Khóa Phụ huynh) và Modal Nhiệm Vụ + Rương Kho Báu.
  - **Đấu Trường Boss HUD:** lồng nền `bg-arena-*.webp`, phóng khung Boss `98px`, thanh HP chia 10 khúc có GSAP shake/tween; cột trái HK1 nâng thành **🗺️ Bản Đồ 30 Ải** với số thứ tự tròn + 3 ngôi sao đánh giá, vá triệt để lỗi dính chữ đồng hồ `40:00 | ↓40p`.
  - **Bé Tập Lái:** thay đường đua nền `bg-racetrack.webp` + 6 xe 3D `.webp`, giữ nguyên `#hands-overlay` và `scrollHeight = 768` trên `1366x768`.
- **Kết quả kiểm thử Playwright sau tinh chỉnh (`pw_test_v31.py`, Desktop `1366x768` & Mobile `390x844`):**
  - `CONSOLE_ERRORS: []`, `HTTP_ERRORS: []`.
  - Cả 3 trang Desktop & Mobile `overflowX: false`, mọi `<img>` hiển thị có `naturalWidth > 0`, Boss `<video>` đạt `readyState = 4`.
  - Typing `1366x768`: `scrollHeight = 768`, `#hands-overlay` hiển thị chuẩn, đổi sang `car-dragon.webp` thành công.
  - Shop `1366x768`: `6` xe xếp `3 × 2` (`dialogNeedsScroll = false`, `dialogHeight = 702px`).
  - HK1 `1366x768`: `timerDisplayRight (988) <= timerModeLeft (994)` (không cấn chữ), `30` ải Bản đồ sao, không còn chữ `Chưa làm`.


---

### V3.2 — Nâng Cấp Mục "I. Đọc thành tiếng (3 điểm)" Tiếng Việt Lớp 3 HK1

- **Trạng thái:** `DONE` (chờ duyệt ảnh trước khi commit & push lên GitHub)
- **Tệp dữ liệu mới [`read-aloud-data.js`](read-aloud-data.js):**
  - Kho **30 phiếu đọc chuẩn lớp 3 HK1** (22 đoạn văn xuôi + 8 bài thơ ngắn có vần điệu), mỗi đoạn dài **78–90 chữ**, hoàn toàn mới và không trùng nội dung 30 bài *II. Đọc hiểu*.
  - Mỗi phiếu gồm đầy đủ `title`, `type` (`prose` / `poem`), `passage`, `question` (câu hỏi miệng), và `hint` (gợi ý đáp án).
- **Nâng cấp giao diện & logic tại [`luyen-de-hk1.html`](luyen-de-hk1.html):**
  - Khung **I. Đọc thành tiếng (3 điểm)** nền kem dịu mắt (`17.5px`, `line-height: 1.78`), hiển thị tên phiếu + số tiếng (`~81 chữ`) + nút **🎲 Bốc thăm đoạn khác** đổi ngẫu nhiên mượt mà trong 30 phiếu và tự lưu lựa chọn.
  - Nút **🔊 Nghe đọc mẫu** (`speechSynthesis` `vi-VN`, tốc độ `0.85`, tự ngắt khi chuyển đề hoặc bốc phiếu mới) + **⏱️ Bấm giờ đọc** (`00:00`, nhắc nhẹ đổi màu cam khi qua mốc `60 giây`).
  - Khung **❓ Câu hỏi phụ** kèm nút **👁️ Xem gợi ý đáp án** (mặc định ẩn).
  - Bộ **3 tiêu chí chấm điểm** (`Đọc to, rõ ràng +1đ`, `Đúng tốc độ, ít vấp +1đ`, `Trả lời đúng câu hỏi +1đ`) + nút nhanh **✅ Đánh dấu đạt 3/3 điểm**, cộng trực tiếp vào điểm tổng `score10` (`Đọc thành tiếng 0–3đ + Đọc hiểu 0–7đ`, giữ tương thích ngược 100% với khóa `oral-done` cũ).
- **Cập nhật cache PWA (`v3.2`):**
  - Đã nâng query `?v=3.2` trên [`index.html`](index.html), [`luyen-de-hk1.html`](luyen-de-hk1.html), [`b_t_p_l_i_luy_n_g_10_ng_n.html`](b_t_p_l_i_luy_n_g_10_ng_n.html) và nâng `CACHE_NAME = 'phong-lop3-v3.2'` trong [`sw.js`](sw.js) (kèm `./read-aloud-data.js?v=3.2`).
- **Kết quả kiểm thử Playwright (`pw_test_v32.py`, Desktop `1366x768` & Mobile `390x844`):**
  - `CONSOLE_ERRORS: []`, `HTTP_ERRORS: []`, cả 3 trang Desktop & Mobile đạt `overflowX: false`, mọi `<img>` hiển thị có `naturalWidth > 0`, Typing giữ nguyên `scrollHeight = 768`.
  - Xác nhận Đề 1, 2, 10, 30 hiển thị 4 phiếu đọc khác nhau (`78–81 chữ`); nút 🎲 bốc thăm đổi phiếu và giữ trạng thái sau reload; đồng hồ đọc chạy `00:01+` & reset `00:00`; tích 3 tiêu chí cộng đủ `+3,0 / 10 điểm` khi nộp bài; tương thích ngược dữ liệu cũ `oral-done: "1"` tự lên `3 / 3 điểm`.

---

### V3.3 — Lưu nháp, chấm câu đã làm và Ôn 5 phút (14/12/2026)

- **Trạng thái:** `DONE` (đã kiểm thử [`tests/verify_ioe_v33.py`](tests/verify_ioe_v33.py) và đẩy lên nhánh `main` GitHub)
- **Tệp thay đổi / bổ sung:** [`app.js`](app.js), [`styles.css`](styles.css), [`index.html`](index.html), [`luyen-de-hk1.html`](luyen-de-hk1.html), [`b_t_p_l_i_luy_n_g_10_ng_n.html`](b_t_p_l_i_luy_n_g_10_ng_n.html), [`sw.js`](sw.js), [`tests/verify_ioe_v33.py`](tests/verify_ioe_v33.py), [`AGENTS.md`](AGENTS.md)
- Thi thử lưu danh sách câu, thứ tự phương án trắc nghiệm, bài làm và số giây còn lại. **Tiếp tục bài thi** chạy lại đồng hồ sau khi đóng hoặc tải lại. **Làm đề mới** nhắc trước khi thay nháp. Nộp bài dọn đúng nháp của lần thi đó. Mở tiếp ở tab khác tạm dừng phiên cũ.
- Khi còn câu trống, app hỏi trước khi chấm hoặc nộp. Điểm tính trên toàn bộ đề. Câu trống giữ kín đáp án. Khi làm tiếp phần luyện theo dạng, bé có thể chấm bổ sung. Sau khi nộp đề thi thử, bé có thể luyện riêng câu trống và điểm Boss của bài đã nộp giữ nguyên.
- Mỗi đề có **25 câu từ đủ 16 dạng**. Dạng 12 có 2 câu cùng nhóm tranh. Dạng 13 có cả 5 câu cùng đoạn đọc hiểu trắc nghiệm. Dạng 14 có cả 5 câu cùng đoạn đọc hiểu đúng/sai. Mỗi dạng trong 13 dạng còn lại có 1 câu, kể cả Nghe hiểu. Trang chọn đề hiển thị đủ cơ cấu.
- **Ôn 5 phút** chọn tối đa 5 câu đang có trong mục Săn lại câu sai. Xem lời giải sau khi trả lời. Dạng 1 có lý do riêng cho 20 câu. Các dạng khác có lời giải và hướng dẫn theo câu hoặc dạng. Câu sửa đúng rời danh sách ôn.
- Cache và query của ba trang dùng `v3.3`. Chrome và Playwright qua localhost kiểm 50 đề, chấm 1/20, nộp 1/25, reload, đóng/mở và chuyển nháp giữa tab, ôn năm câu, kiểm hiển thị PC và mobile. Lượt kiểm cục bộ ghi nhận 0 lỗi Console và 0 mã HTTP từ 400. Lượt kiểm riêng service worker xác nhận cả ba trang mở ngoại tuyến với cache v3.3. Tài nguyên bên ngoài được thay bằng phản hồi thử để quá trình kiểm không gọi dịch vụ ngoài.


### Nâng cấp V3.4 — Chế độ Bố Mẹ dùng chung & Góc Giải Thích Giảng Cho Con (14/12/2026)
- **Trạng thái:** `DONE` (đã kiểm thử Playwright + `tests/verify_ioe_v33.py` và đẩy lên nhánh `main`).
- **Tệp tạo mới / cập nhật:**
  - `ioe-parent-guide.js` (mới): kho 320 hướng dẫn tiếng Việt cho toàn bộ câu hỏi IOE (`1-1` đến `16-20`) gồm 3 phần: Đáp án đúng, Giải thích chi tiết, Cách bố mẹ giảng cho con.
  - `assets/core.js` & `assets/core.css`: thêm `parentMode` vào `hub_v2_state` (đồng bộ giữa IOE và Toán & TV HK1), cổng phép nhân Phụ huynh `6..9 x 6..9`, banner `.hub-parent-banner` và thẻ `.hub-parent-guide-card`.
  - `index.html`, `app.js`, `styles.css`: thêm nút `🔒 Bố mẹ` / `🔓 Bố mẹ: Bật`, nhúng `ioe-parent-guide.js?v=3.4`, gắn thẻ giải thích cho Bố Mẹ ở Luyện tập / Săn lại câu sai / Thi thử 30p, nút mở tất cả giải thích và làm giàu `quickReviewReason()`.
  - `luyen-de-hk1.html`: đồng bộ `state.parentMode` với `HubV2.isParentMode()`, bổ sung `.hub-parent-banner` (`#parent-expand-all-btn`) và `buildHk1TeachingTip()` hiển thị cả `✅ Đáp án & lời giải chuẩn` lẫn `🗣️ Cách bố mẹ giảng cho con`.
  - `b_t_p_l_i_luy_n_g_10_ng_n.html` & `sw.js`: nâng query chống cache lên `?v=3.4` và `CACHE_NAME = 'phong-lop3-v3.4'`.
- **Kết quả kiểm thử:**
  - `tests/verify_ioe_v33.py`: `50 mock exams`, `Console errors: 0`, `HTTP >= 400: 0`.
  - Playwright (`1366x768` & `390x844`) trên 3 trang: `Typing Desktop` `scrollHeight: 768`, `overflowX: false`, `CONSOLE_ERRORS: []`, `HTTP_ERRORS: []`, `brokenImgs: []`.

---

### V3.5 — Sổ Lỗi Sai (SRS 1–3–7 ngày), Báo Cáo Bố Mẹ & Backup Cô Lập (15/12/2026)

- **Trạng thái:** `DONE` (đã kiểm thử `verify_ioe_v33.py`, Playwright Desktop/Mobile, test cô lập chéo `mo_*` và Service Worker offline `phong-lop3-v3.5`).
- **Tệp tạo mới / cập nhật:**
  - [`assets/mastery.js`](assets/mastery.js) (mới): lõi SRS 1 → 3 → 7 ngày (`phong_lop3_srs_v1`), tự động phân loại `skillTag` cho đủ 16 dạng IOE (`320` câu) và 60 đề Toán/Tiếng Việt HK1, kế thừa `wrongKeys` từ mục *Săn lại câu sai*, modal Sổ lỗi sai (có **🎯 Ôn câu đến hạn** và **⚡ Ôn ngay tất cả câu sai**), modal **📊 Báo Cáo Cho Bố Mẹ (1 màn hình)** và Xuất/Nhập JSON cô lập `phong-lop3-backup-YYYY-MM-DD.json` (`app: "phong-lop3"`, chỉ đọc/ghi 6 key của Phong).
  - [`assets/core.js`](assets/core.js) & [`assets/core.css`](assets/core.css): gắn nút **📒 Sổ lỗi** (`#hub-srs-btn` + `#hub-srs-badge`) trên `index.html` & `luyen-de-hk1.html`, giữ nguyên thanh gọn ở `b_t_p_l_i_luy_n_g_10_ng_n.html`, ủy quyền backup cho `Mastery`.
  - [`app.js`](app.js): đồng bộ kế thừa `wrongKeys` khi khởi động, ưu tiên câu đến hạn SRS trong **Ôn 5 phút**, đồng bộ kết quả chấm luyện tập/thi thử/ôn nhanh sang `phong_lop3_srs_v1`, gắn nút **📊 Báo cáo Bố Mẹ** trong `.hub-parent-banner`, màn Tổng kết và menu Tiện ích.
  - [`luyen-de-hk1.html`](luyen-de-hk1.html): ghi câu sai, lịch sử nộp bài và điểm trung bình Đọc thành tiếng (`oralAvg`) sang `Mastery`, gắn nút Báo cáo Bố Mẹ trong `.hub-parent-banner` và menu Tiện ích.
  - [`b_t_p_l_i_luy_n_g_10_ng_n.html`](b_t_p_l_i_luy_n_g_10_ng_n.html), [`index.html`](index.html), [`sw.js`](sw.js): nâng query `?v=3.5` và `CACHE_NAME = 'phong-lop3-v3.5'` (thêm `./assets/mastery.js?v=3.5`).
- **Kết quả kiểm thử:**
  - `node --check` toàn bộ `10` tệp `.js` của Phong: `0` lỗi.
  - `python -X utf8 tests/verify_ioe_v33.py`: PASS (`50 mock exams`, `Console errors: 0`, `HTTP >= 400: 0`).
  - Playwright (`1366x768` & `390x844`): không tràn ngang, Typing `scrollHeight = 768` + `#hands-overlay` nguyên vẹn, kế thừa `wrongKeys` thành công, ôn đúng đẩy SRS lên `+3.00 ngày`, test cô lập chéo giữ nguyên `mo_guard` & `mo_hub_v3_state`, và Service Worker `phong-lop3-v3.5` reload offline thành công với `0` lỗi Console / HTTP.

### 15/12/2026 — Bài gõ Tiếng Việt của Phong

- Thêm Bài 16, khổ đầu Đi học vui sao (Phạm Anh Xuân, Tiếng Việt 3, tập một, Kết nối tri thức). Nối cuối danh sách để giữ số bài và tiến độ cũ. Rà soát nhật ký riêng của Mỡ để đề xuất bước học tiếp.

### V3.6 — Tin học HK1 và luyện dạng sai

- Thêm ba đề Tin học tự soạn (35 phút, 8 câu trắc nghiệm và 6 ý tự luận). Lưu riêng môn Tin trong phong_hk1_exams_v1, kết nối SRS và báo cáo. Cache Phong v3.6 chỉ dọn cache cùng tiền tố.
- Báo cáo Bố Mẹ có nút luyện tối đa 5 câu thuộc dạng sai nhiều nhất còn cần ôn.
- Chrome kiểm tra ba đề, điểm 9/10 và 10/10, câu vào SRS, báo cáo, luyện 5 câu, mo_guard, khung 1366×768 và offline Tin học. Bộ IOE kiểm 50 đề và ba trang desktop/mobile, 0 Console/HTTP lỗi. Mỡ kiểm riêng ở thư mục bị bỏ qua bởi Git.

### V3.6.1 — Chấm đáp án Tin học linh hoạt & Đóng gói 1 file gửi Zalo (15/12/2026)

- **Chấm tự luận ngắn linh hoạt ([`tin-hoc-data.js`](tin-hoc-data.js), [`tin-hoc-hk1.html`](tin-hoc-hk1.html), [`assets/mastery.js`](assets/mastery.js)):**
  - Mở rộng biến thể đúng cho 12 câu gõ tự luận Tin học (ví dụ `chuột máy tính`, `con chuột`, `không ạ`, `dạ con không gửi đâu ạ`, `lau khô tay ạ`, `thư mục con`, `phím J`, `em báo cho bố mẹ ạ`...), thêm bóc từ lễ phép/đệm (`dạ`, `con`, `em`, `ạ`, `nhé`...) và khớp cụm từ có rào chắn chặn các câu trả lời trái nghĩa (`gần hơn`, `tới gần`, `không lau khô`, `3 nhóm`, `có gửi`). Đồng bộ logic này vào phần ôn Sổ lỗi sai của `assets/mastery.js`.
  - Nâng cache PWA [`sw.js`](sw.js) sang `phong-lop3-v3.6.1` và query `?v=3.6.1`; vượt qua `tests/verify_tin_v36.py` và `tests/verify_ioe_v33.py`.
- **Đóng gói bản gửi Zalo độc lập (`IOE-Lop3-Gui-Zalo.html`):**
  - Xuất 1 tệp HTML duy nhất dung lượng ~`2.08 MB` từ `index.html` nhúng toàn bộ CSS, JS và `39` ảnh Base64, chạy trực tiếp qua `file://` với `0` lỗi Console; đã thêm `*-Gui-Zalo.html` và `__pycache__/` vào [`.gitignore`](.gitignore) để không làm phình repo Git.

### V3.6.2 — Nhân Vật Phong Chibi 3D & 2 Clip Chào Mở Đầu Có Giọng Bé Trai (15/12/2026)

- **Dọn máy & Tài nguyên đa phương tiện mới:**
  - Xóa tệp cục bộ `IOE-Lop3-Gui-Zalo.html` khỏi `D:\Phong` (dùng link GitHub Pages tự cập nhật).
  - Tạo ảnh **Phong Chibi 3D Pixar** dựa trên ảnh thật bằng Nano Banana 3 → [`assets/v3/img/phong-welcome-chibi.webp`](assets/v3/img/phong-welcome-chibi.webp) (`512x512`, `17.0 KB`).
  - Tạo 2 clip hoạt hình có giọng bé trai tiếng Việt hào hứng bằng Google Flow (Veo 3.1 Lite) rồi nén nhẹ bằng FFmpeg (`540x304`, 24fps H.264 + AAC 64kbps):
    - [`assets/v3/media/phong-welcome.mp4`](assets/v3/media/phong-welcome.mp4) (`272.9 KB`): *"Chào cậu, tớ là Phong đây! Tớ cày sẵn một đống Xu rồi đấy, xem hôm nay cậu có vượt được tớ không nào!"*
    - [`assets/v3/media/phong-cheer.mp4`](assets/v3/media/phong-cheer.mp4) (`238.3 KB`): *"Chào cậu, tớ là Phong đây! Chúng mình cùng cố gắng học nhé!"*
  - Cập nhật [`assets/v3/media/manifest-media.js`](assets/v3/media/manifest-media.js) (`'phong-welcome': true`, `'phong-cheer': true`).
- **Thẻ chào lần đầu & Hộp thoại 2 clip ([`assets/core.js`](assets/core.js), [`assets/core.css`](assets/core.css)):**
  - Tự hiện thẻ nổi góc dưới phải `.hub-welcome-dock` (không chắn click, chỉ hiện 1 lần đầu khi `!hubState.welcomeSeen` trên `index.html` & `luyen-de-hk1.html`, không hiện trên `b_t_p_l_i_luy_n_g_10_ng_n.html`).
  - Bấm **🔊 Nghe Phong nói** mở hộp thoại `#hub-welcome-modal` phát trọn vẹn clip có tiếng + phụ đề + 2 tab chuyển giữa **🏆 Phong thách đấu Xu** và **💪 Phong cổ vũ**, kèm nút **👋 Nghe lại lời chào & cổ vũ của Phong** trong Modal Nhiệm Vụ.
- **Kiểm thử & Cache (`v3.6.2`):**
  - Nâng query `?v=3.6.2` trên 4 trang HTML và `CACHE_NAME = 'phong-lop3-v3.6.2'` trong [`sw.js`](sw.js).
  - `node --check`, [`tests/verify_ioe_v33.py`](tests/verify_ioe_v33.py), [`tests/verify_tin_v36.py`](tests/verify_tin_v36.py) và Playwright kiểm tra dock/modal 2 clip (`1366x768` & `390x844`, Typing `scrollHeight = 768`): **PASS**, `0` lỗi Console / HTTP.

### V3.6.3 — Phong Chibi Phản Ứng Theo Điểm Số (`< 7đ` Gáy Nhẹ · `>= 7đ` Khen Rực Rỡ, 15/12/2026)

- **Tài nguyên mới (2 ảnh Chibi 16:9 + 2 clip Google Flow Veo 3.1 có giọng bé trai, nén FFmpeg):**
  - Dưới 7đ (`tease`): [`assets/v3/img/phong-tease-chibi.webp`](assets/v3/img/phong-tease-chibi.webp) (`16.1 KB`) + [`assets/v3/media/phong-tease.mp4`](assets/v3/media/phong-tease.mp4) (`242.4 KB`) — *"Ớ ờ, được có thế thôi á? Làm lại đi xem có thắng được tớ không nào!"*
  - Từ 7đ trở lên (`praise`): [`assets/v3/img/phong-praise-chibi.webp`](assets/v3/img/phong-praise-chibi.webp) (`23.7 KB`) + [`assets/v3/media/phong-praise.mp4`](assets/v3/media/phong-praise.mp4) (`440.4 KB`) — *"Oa, đỉnh thật! Cậu làm thế này chắc sắp nhiều Xu hơn tớ mất rồi!"*
  - Cập nhật [`assets/v3/media/manifest-media.js`](assets/v3/media/manifest-media.js).
- **Tích hợp phản ứng điểm số (`HubV2.showScoreReaction`):**
  - Cài đặt trong [`assets/core.js`](assets/core.js) & [`assets/core.css`](assets/core.css), gắn vào [`luyen-de-hk1.html`](luyen-de-hk1.html) (Toán & TV HK1), [`tin-hoc-hk1.html`](tin-hoc-hk1.html) (kèm icon tránh 404 `/favicon.ico`) và [`app.js`](app.js) (Thi thử IOE & chấm luyện tập `>= 5` câu).
  - Nâng cache [`sw.js`](sw.js) sang `phong-lop3-v3.6.3` và query `?v=3.6.3`.
- **Kiểm thử:** `node --check`, `tests/verify_ioe_v33.py`, `tests/verify_tin_v36.py` và Playwright 2 ngưỡng `< 7,0` / `>= 7,0` (`1366x768` & `390x844`): **PASS**, `0` lỗi Console / HTTP.
