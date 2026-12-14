# Nhật ký cập nhật - Bé tập lái (Luyện gõ 10 ngón)

**Ngày cập nhật:** 13/12/2026  
**Tệp chính thức duy nhất:** `D:\Phong\b_t_p_l_i_luy_n_g_10_ng_n.html`

---

## 1. Dọn dẹp các bản trùng lặp

- **Giữ lại làm bản chính:** `D:\Phong\b_t_p_l_i_luy_n_g_10_ng_n.html` (bản 2D pastel tự chứa toàn bộ SVG, Web Audio API, bàn phím 10 ngón phân màu cột, thanh tiến độ, chính xác, tốc độ `từ/phút`, sao đánh giá và cấp độ tay lái).
- **Đã xóa các bản cũ / bản nháp:**
  - `D:\Phong\Bé tập lái.html`
  - `D:\Phong\Be-tap-lai.backup.html`
  - `D:\Phong\KIEM_TRA_BE_TAP_LAI.md`
  - `D:\Phong\screenshots\`
  - `D:\Phong\assets\typing\`
- **Giữ nguyên (không liên quan phần đánh chữ):** Bộ luyện thi IOE Lớp 3 (`index.html`, `app.js`, `data.js`, `styles.css`, `assets/image1.jpeg`..`image6.jpeg`) và ảnh mẫu `assetstypingui-mockup-pastel.png.png`.

---

## 2. Thay đổi đã thực hiện trên `b_t_p_l_i_luy_n_g_10_ng_n.html`

### Thêm Bài 12: Về thăm quê (Tiếng Việt 3 · Tập 1 · trang 13)
- Thêm trọn vẹn 18 dòng thơ (361 ký tự) bài **Về thăm quê** (tác giả Xuân Hoài, SGK Tiếng Việt 3 Tập 1, Kết nối tri thức với cuộc sống) vào mảng `lessons` dưới tên `Về thăm quê (Tiếng Việt 3 · tr.13)`.
- Bổ sung hộp hiển thị câu thơ gốc có dấu (`#poem-cue` / `#poem-line`) ngay phía trên dải ô chữ, kèm nhắc nhở nhẹ `"Tắt bộ gõ tiếng Việt để gõ 10 ngón không dấu nhé"` để bé đọc đúng thơ Tiếng Việt 3 trong khi luyện gõ 10 ngón khớp 100% với bàn phím trên màn hình.
- Dữ liệu lưu trên `localStorage` vẫn giữ nguyên khóa `'be-tap-lai-v1'` và tự mở rộng an toàn từ 11 bài lên 12 bài mà không làm mất tiến độ cũ.

### Tinh chỉnh hiển thị & tốc độ gõ
- **Vừa khít 1 màn hình laptop `1366x768`**: Bổ sung media query `@media (min-width: 960px) and (max-height: 820px)` và chế độ `.target.compact` cho các dòng dài (`>= 15` ký tự) để cả 18 câu thơ của Bài 12 nằm gọn trên 1 hàng ngang và tổng chiều cao trang giữ ở `768px` (không phải cuộn dọc).
- **Cập nhật tốc độ `từ/phút` nhạy hơn**: Cho phép `calcWpm()` tính từ ký tự đúng thứ 3 trở đi với mốc thời gian tối thiểu `1.5 giây` thay vì bị giữ ở `0 từ/phút` trong `1.2 giây` đầu.
- **Hiển thị ngón tay động & chống tràn bong bóng xe**: Cập nhật nhãn `#left-hand-sub` / `#right-hand-sub` theo ngón tay và phím đang sáng; căn lại vị trí `#car-bubble` khi xe ở đầu (`< 10%`) và cuối (`> 84%`) đường đua.

---

## 3. Kết quả kiểm tra bằng Playwright (sau chỉnh sửa cuối)

Kiểm tra trên trình duyệt qua máy chủ cục bộ `http://127.0.0.1:8149/`:

| Hạng mục | Kết quả | Chi tiết ghi nhận |
|---|---|---|
| Laptop `1366x768` (Bài 1 & Bài 12) | Đạt | `scrollHeight: 768 === innerHeight: 768` |
| Desktop `1920x1080` | Đạt | `scrollHeight: 1080 === innerHeight: 1080` |
| Mobile `390x844` (Bài 12) | Đạt | `overflowX: false` (không tràn ngang) |
| Hộp thoại Chọn bài | Đạt | Hiển thị đủ 12 bài (6 hàng × 2 cột cân đối) |
| Bài 12: Gõ hết Lượt 1 (`nghi he em thich nhat`) | Đạt | Chuyển sang `Lượt 2 / 18`, hiện `Câu thơ: "Được theo mẹ về quê"`, `21 / 361`, dòng phím `duoc theo me ve que` nằm gọn 1 hàng |
| Console errors | Đạt | `0` lỗi (`consoleErrors: []`) |
| Mở trực tiếp qua `file:///` | Chưa kiểm | Mới kiểm tra qua local HTTP server `127.0.0.1:8149` |

---

## 4. Thu gọn hai ô bàn tay, mở rộng bàn phím

- Cập nhật trực tiếp tệp chính `D:\Phong\b_t_p_l_i_luy_n_g_10_ng_n.html`. Giữ hai bàn tay cạnh bàn phím trên máy tính. Ở 1366×768, mỗi ô tay giảm từ 205 px xuống 146 px, khay bàn phím rộng từ 780 px lên 902 px, phím G tăng từ 48×34 px lên khoảng 59×39 px.
- Tô vàng đồng nhất ngón đang dùng, phím cần gõ, ô ký tự và gợi ý. Các ngón đang nghỉ nhạt hơn với viền rõ. Nhãn ngón rút gọn, hai gờ F/J vẫn được nhắc dưới hình tay.
- Cho tiêu đề bài dài xuống dòng trên màn hình hẹp để tránh tràn ngang. Ở chiều rộng 390 px, bàn phím và hai bàn tay xếp thành hai hàng.
- Đã mở tệp chính qua `file:///` trong Chrome Windows khi tắt mạng. Đã kiểm tra F, J, dấu cách, phản hồi gõ sai, về đích, chọn đủ 12 bài, chuyển lượt Bài 12 và mở lại đúng tiến độ. Kiểm tra bố cục tại 1366×768, 1920×1080, 900×850 và 390×844. Bản cũ là đối chứng và trượt phép kiểm đồng màu.


---

## 5. Nâng cấp bàn tay mờ 10 ngón & tinh chỉnh giao diện (16:35)

- **Thiết kế lại bàn tay mờ (`#hands-overlay`) theo dáng giải phẫu tự nhiên**:
  - Thay ống ngón tay thẳng bằng đường cong Bézier thuôn mềm (`buildOrganicFingerPath`), thêm nếp khớp ngón (`buildJointCreasePath`), móng tay bầu dục xoay theo trục ngón (`buildNailEllipseAttrs`) và hai ngón cái uốn cong đối xứng tự nhiên hướng lên phím `Dấu cách`.
  - Bỏ `mix-blend-mode: multiply` gây xỉn màu phím; chuyển sang lớp phủ màu da ấm mờ nhẹ (`rgba(255, 240, 224, 0.36)`) cùng gradient lòng bàn tay mờ dần xuống cổ tay (`#palmSoftGrad`) và nhãn pill gọn (`Tay trái`, `Tay phải`).
  - Hạ điểm nghỉ đầu ngón xuống phần dưới hàng phím cơ sở (`A S D F` / `J K L ;`) và tách hai ngón cái sang hai bên chữ `"Dấu cách"` để mặt chữ trên phím luôn rõ nét.
  - Ngón tay đang cần gõ phát sáng gradient vàng ấm (`#activeFingerOverlayGrad`), có vòng tròn nhấn nhún nhẹ tại đầu ngón và đường nét đứt hướng dẫn khi vươn sang hàng phím khác.
- **Nâng cấp giao diện đồng bộ**:
  - Bổ sung hiệu ứng gradient nổi 3D cho ô chữ đang gõ (`.letter.now`), ô gợi ý phím (`.hint-key`) và phím active trên bàn phím (`kbd.active`).
  - Tinh chỉnh `.lesson-banner` ở `1366x768` để không sát mép thanh đầu trang.
- **Kiểm tra bằng Playwright (`http://127.0.0.1:8150/`)**:
  - `1366x768` (Bài 1 phím `F`, Bài 12 phím `Dấu cách` và phím vươn `T`): `scrollHeight: 768 === innerHeight: 768`, `overlayPaths: 33`, `0` lỗi console.
  - `1920x1080`: `scrollHeight: 1080 === innerHeight: 1080`.
  - `390x844` (Mobile): `overflowX: false`.

---

## 6. Thêm hai bài luyện thơ lớp 3

- Bài 13 **Bàn tay cô giáo** (Nguyễn Trọng Hoàn) và Bài 14 **Ngày em vào Đội** (Xuân Quỳnh) đều lấy khổ đầu, mỗi bài bốn dòng. [Bàn tay cô giáo](https://www.vietjack.com/tieng-viet-3-kn/doc-ban-tay-co-giao.jsp) · [Ngày em vào Đội](https://tptdm.gate.edu.vn/uploads/2023/11/sach_giao_khoa_tieng_viet_3_tap_1_-_ket_noi_tri_thuc_voi_cuoc_song_e06b2.pdf#page=73).
- Mục **Luyện thơ lớp 3** trong hộp **Chọn bài** gom ba bài thơ. Hộp chọn bài hiện đủ 14 bài trên màn 1366×768. Dòng thơ giữ nguyên dấu và có nhắc gõ theo các ô không dấu.
- Giữ thứ tự 12 bài trước và khóa lưu tiến độ. Chrome Windows đã mở tệp chính ngoại tuyến ở 1366×768 và 390×844, gõ hoàn thành cả hai bài mới, thử phím sai, dấu cách, dấu chấm, chuyển bài và mở lại tiến độ. Đã kiểm tra nạp tiến độ Bài 12 từ dữ liệu của bản 12 bài.

---

## 7. Luyện gõ tiếng Việt có dấu bằng Telex

- Bài 10–14 mở mặc định ở chế độ **Có dấu · Telex**. Nút chế độ chuyển sang **Không dấu** và đọc tiến độ cũ. Mỗi chế độ lưu tiến độ và độ chính xác riêng.
- Bài 15 **Làm quen gõ dấu Telex** hiện đầu danh sách **Chọn bài**. Bé gõ theo phím và ngón đang sáng. Bài hướng dẫn đặt dấu thanh ở cuối tiếng, dùng tổ hợp Telex cho ă, â, đ, ê, ô, ơ, ư và ươ. [Hướng dẫn kiểu gõ của UniKey](https://www.unikey.org/support/ukmanual.html).
- Trò chơi diễn giải Telex trực tiếp từ phím. Khi bộ gõ hệ thống can thiệp, ứng dụng nhắc chuyển UniKey/EVKey sang E hoặc bàn phím English.
- Đã mở tệp chính ngoại tuyến trên Chrome Windows, gõ đủ năm dấu thanh, các chữ đặc biệt và cụm ươ, hoàn thành Bài 13–15, gõ thử Bài 10–12, kiểm tra gợi ý ngón, phím sai, khôi phục giữa một tiếng, tiến độ không dấu và bài F/J. Đã kiểm tra 1366×768 và 390×844.

---

## 8. Giữ chữ trên phím dễ nhìn khi có bàn tay

- Dịch đầu ngón đang sáng về gần mép dưới và hơi lệch sang một bên của phím. Ngón cái đặt lệch khỏi chữ Dấu cách. Chữ của phím đang sáng nằm trên lớp hình bàn tay.
- Tăng cỡ chữ phím chữ và số tại 1366×768 từ 20 lên 22,4 px. Chữ Dấu cách cũng lớn hơn.
- Mở tệp chính bằng Chrome ngoại tuyến để kiểm tra F/J, phím F thêm dấu huyền ở Bài 12, dấu cách và ngón di chuyển tới phím tiếp theo. Kiểm tra lớp chữ và vị trí đầu ngón ở 1366×768, thử thêm dấu cách ở 390×844.

---

## 9. Nhận chữ có dấu từ bộ gõ Windows

- Chế độ **Có dấu · Telex** có ô **Bé đã gõ** nhận chữ Unicode và thao tác thay chữ của bộ gõ. Bài vẫn tô phím và ngón của bước Telex đang chờ. Phím thường tiếp tục được xử lý ngay trong trò chơi.
- Đã kiểm tra tệp chính trên Chrome ngoại tuyến với thao tác thay `a` bằng `à` sau khi bấm dấu huyền, sự kiện ghép chữ, Unicode tổ hợp, chữ `được`, dấu sai, dấu cách và mở lại tiến độ. Bộ kiểm toàn bài Telex cũ cũng chạy đạt trên bản thử.
- Máy có tiến trình EVKey64. Chưa xác nhận bộ gõ đang ở V bằng thao tác bàn phím thật vì cửa sổ kiểm thử Chrome bị thu nhỏ. Kiểm thử đã xác nhận luồng nhập Unicode do Chrome chuyển vào ô gõ.

### Kiểm tra lại bằng bàn phím Windows

- Đã kiểm tra khi EVKey nhận phím thật. Bấm B, A, F ở đoạn Bài 12, bộ gõ gửi ký tự `à`, ô gõ hiện **chắc bà** và trò chơi chuyển sang **Dấu cách**, chỉ ngón cái tay phải.
- Đã mở đúng tệp chính `D:\Phong\b_t_p_l_i_luy_n_g_10_ng_n.html` trong cửa sổ thử riêng, dùng phím C, H, I, J để gõ **chị** ở Bài 14. Ô gõ hiện đúng chữ và hướng dẫn chuyển sang dấu cách. Phiên thử riêng tách khỏi tiến độ đang chơi.


---

## 10. Bộ 60 Đề Luyện Thi HK1 Lớp 3 (Toán & Tiếng Việt) (`13/12/2026`)

- **Chuẩn hóa dữ liệu [exams-data.js](exams-data.js) từ 2 file Word gốc**:
  - **30 đề Toán (`309` câu/bài có chấm tự động)**: sửa toàn bộ phân số OMML (`[[FRAC:a/b]]`), tách đúng `Bài 2` Đề 29 bị ghép nhầm, bổ sung ô nhập nhãn cho bài sơ đồ/chữ số ẩn (`flow-fill`, `puzzle-fill`), gắn đủ `answer` và lời giải `sampleAnswer`. Kiểm toán số học độc lập `473` mục đạt `0` sai lệch.
  - **30 đề Tiếng Việt (`236` câu có chấm tự động)**: giữ `**in đậm**` đặt câu hỏi, tách cụm từ nguyên vẹn `oddGroups` cho dạng khoanh từ không cùng nhóm, bật `dualWrite: true` cho câu gộp gạch dưới + viết, bổ sung `answer`, `sampleAnswer` và dàn ý Tập làm văn (`sampleAnswers`).
- **Nâng cấp [luyen-de-hk1.html](luyen-de-hk1.html)**:
  - Render DOM an toàn `renderRichText` (phân số dọc `.frac`, chữ đậm `.bold-highlight`), nút **Nộp bài & Chấm điểm** (chuẩn hóa số dư `142 dư 5` / `142 (dư 5)`), **Chế độ Phụ huynh** khóa phép nhân, Nghe – viết tách từng câu kèm tốc độ `0.65x / 0.8x / 1.0x`, đồng hồ riêng từng đề (`40 phút ↓` / `Đếm ↑`), topbar gọn 1 hàng `1366×768`, sao lưu/khôi phục `.json`, modal xác nhận trước khi xóa và khung phiếu thi `@media print`.

---

## 11. Đồng bộ toàn bộ 3 ứng dụng, tối ưu WebP, Audio Offline & Git (`14/12/2026`)

- **Dọn dẹp & Liên kết vòng tròn 3 ứng dụng**:
  - Di chuyển tệp mẫu `assetstypingui-mockup-pastel.png.png` (`5,0 MB`) vào `backups/ui-mockup-pastel.png`; sao lưu mọi tệp trước khi sửa vào `backups/`.
  - Liên kết chéo cả 3 trang: `index.html` (IOE) ↔ `luyen-de-hk1.html` (60 Đề Toán & TV) ↔ `b_t_p_l_i_luy_n_g_10_ng_n.html` (Bé tập lái, menu `📚 Bộ đề ▾`).
- **Nén ảnh & Sửa Toán Đề 16 Bài 2**:
  - Chuyển `6` ảnh IOE `.jpeg` sang `.webp` (`1.575.166 B` → `666.862 B`, giảm `57,7%`) và cập nhật `data.js`.
  - Ghép lại `assets/exams/toan/image63.webp` chuẩn lưới `6 × 6 = 36` bông hoa và bật chấm tự động (`answer: ["12", "6"]`); chạy lại `audit_toan_independent.py` kiểm `474` mục Toán đạt `0` sai lệch.
- **Audio giọng đọc Offline (`.mp3` + fallback `speechSynthesis`)**:
  - Tạo `20` file `.mp3` Nghe IOE (`assets/audio/ioe/q1.mp3`..`q20.mp3`, `567.936 B`) bằng `edge-tts` (`en-GB-LibbyNeural`) và `224` file `.mp3` từng câu Nghe – viết 30 đề Tiếng Việt (`assets/audio/tv/tv*-s*.mp3`, `6.458.160 B`) bằng `gTTS` (`vi`, do `edge-tts` bị giới hạn kết nối WebSocket 1006 khi chạy hàng loạt).
- **Đồng bộ giao diện Pastel & Tiện ích cho IOE (`index.html`, `styles.css`, `app.js`)**:
  - Đồng bộ bảng màu pastel, font `Baloo 2` / `Be Vietnam Pro`, topbar 1 hàng `53px` ở `1366×768`, menu `⚙ Tiện ích ▾` (In PDF, Xuất/Nhập `.json`, liên kết 2 app), modal xác nhận `#confirm-modal`, khung tiêu đề giấy thi `#print-paper-header`, giữ nguyên khóa `localStorage` `ioe_grade3_practice_v1`.
- **Kiểm thử Playwright + A11y/LCP & Khởi tạo Git**:
  - Chạy `pw_audit_all3.py` kiểm đủ 3 app ở `1366×768` và `390×844`: `0` lỗi Console, `0` lỗi HTTP, `0` nút thiếu nhãn, `0` ảnh vỡ, `0` `overflowX`, `smallTap: []`, LCP `540–1900 ms`.
  - Thêm `.gitignore` và khởi tạo repo Git (`main`) sẵn sàng đẩy lên GitHub / GitHub Pages.
