// Đáp án đúng đứng đầu trong dữ liệu; giao diện đổi vị trí theo câu.
const TIN = [
`Biển ghi “Thư viện” truyền thông tin dạng nào?|Chữ|Hình vẽ|Âm thanh|Mùi|Biển dùng chữ để ghi tên nơi đến.|Chỉ biển tên lớp và đọc cùng con.
Thiết bị nào dùng để nhập chữ vào máy?|Bàn phím|Loa|Màn hình|Máy in|Bàn phím đưa kí tự vào máy tính.|Cho con gõ một chữ và quan sát màn hình.
Mắt nên cách màn hình bao xa?|60 cm|20 cm|30 cm|120 cm|60 cm nằm trong khoảng 50–80 cm của bài học.|Dùng thước đo khi con ngồi thẳng.
Ngón nào đặt trên phím F khi nghỉ?|Trỏ trái|Trỏ phải|Cái trái|Giữa phải|Gờ F định vị ngón trỏ trái.|Cho con sờ gờ mà không nhìn.
Thường chọn một biểu tượng trên màn hình nền bằng cách nào?|Nháy một lần|Nháy đúp|Kéo thả|Cuộn chuột|Nháy một lần để chọn biểu tượng.|Cho con quan sát viền hiện quanh biểu tượng khi chọn.
Người lạ gửi đường dẫn nhận quà. Con làm gì?|Không mở và báo người lớn|Mở ngay|Gửi cho bạn|Nhập mật khẩu|Đường dẫn lạ có thể dẫn đến nội dung không an toàn.|Tập báo cho người lớn khi nhận tin lạ.
Để tìm bút nhanh, con cất bút ở đâu?|Cùng nhóm đồ dùng viết|Rải khắp nhà|Giữa chồng sách|Đổi chỗ mỗi ngày|Gom theo loại giúp dễ tìm.|Cùng chia bút và thước vào ngăn.
Tin học nằm trong thư mục Lớp 3. Tin học là gì?|Thư mục con|Thư mục mẹ|Mật khẩu|Tệp âm thanh|Mục nằm bên trong là thư mục con.|Vẽ Lớp 3 rồi nối một nhánh Tin học.`,
`Nghe tiếng trống là nhận thông tin dạng nào?|Âm thanh|Chữ|Hình ảnh|Mùi|Tiếng trống là thông tin nghe được.|Gõ nhẹ lên bàn để con phân biệt nghe với nhìn.
Thiết bị nào hiển thị trang con đang đọc?|Màn hình|Chuột|Loa|Bàn phím|Màn hình hiển thị chữ và hình.|Cho con chỉ màn hình.
Tư thế nào phù hợp khi dùng máy tính?|Lưng thẳng, vai thả lỏng|Cúi sát màn hình|Nằm nghiêng gõ phím|Vặn người, tay vươn xa|Ngồi thẳng và thả lỏng giúp thao tác thoải mái.|Cùng chỉnh chiều cao ghế.
Phím có gờ cho ngón trỏ phải là phím nào?|J|K|H|L|Ngón trỏ phải đặt ở gờ J.|Cho con tìm J bằng đầu ngón tay.
Thao tác thường dùng để mở biểu tượng trên màn hình nền là gì?|Nháy đúp|Nháy một lần|Cuộn bánh xe|Giữ nút phải|Nháy đúp là nháy nhanh hai lần.|Thử mở một thư mục mẫu.
Trang lạ hỏi địa chỉ nhà. Con nên làm gì?|Không nhập và hỏi bố mẹ|Nhập ngay|Đưa số điện thoại|Gửi ảnh giấy tờ|Địa chỉ nhà là thông tin riêng tư.|Cùng kể tên các thông tin cần giữ riêng.
Tên nào giúp tìm ảnh sinh nhật tháng Ba?|Sinh nhật tháng Ba|Mới|Tạm|123|Tên rõ nội dung giúp nhận ra thư mục.|Đặt tên cho hai thư mục ảnh mẫu.
Nhánh nhỏ nối từ nhánh lớn thể hiện điều gì?|Mục trong nhóm lớn|Mục đã bị xóa|Phím bị hỏng|Mục luôn là âm thanh|Nhánh nhỏ thể hiện quan hệ phân nhóm.|Vẽ Đồ dùng rồi nối Đồ viết và Bút chì.`,
`Biểu tượng pin gần cạn truyền thông tin dạng nào?|Hình ảnh|Âm thanh|Mùi|Vị|Biểu tượng dùng hình ảnh để báo trạng thái.|Cho con chỉ hình pin trên màn hình.
Bộ phận nào phát tiếng bài đọc?|Loa|Chuột|Màn hình|Bàn phím|Loa phát âm thanh để người dùng nghe.|Bật một đoạn âm thanh nhỏ và xác định loa.
Thấy ổ điện gần máy có khói, con làm gì?|Tránh xa và báo người lớn|Chạm thử|Đổ nước|Tự kéo dây|Ổ điện bất thường cần người lớn xử lí.|Nhắc con lùi ra rồi gọi người lớn.
Dãy nào là hàng phím cơ sở?|A S D F G H J K L|Q W E R T Y U I O|Z X C V B N M|1 2 3 4 5 6 7|Hàng cơ sở nằm giữa ba hàng chữ.|Đặt trỏ lên F và J rồi đọc dãy.
Để kéo biểu tượng sang chỗ mới, con làm gì?|Giữ nút trái, rê rồi thả|Nháy đúp tại chỗ|Cuộn bánh xe|Nhấn Enter|Kéo thả gồm giữ, rê, thả.|Thực hành trên một biểu tượng mẫu.
Trang web có hình làm con lo sợ. Con nên làm gì?|Ngừng xem và báo người lớn|Gửi cho cả lớp|Tiếp tục xem|Tải hình về|Báo người lớn để được giúp.|Nhắc con có thể báo ngay khi thấy khó chịu.
Xếp sách thế nào để tìm nhanh?|Chia theo môn và dán tên|Trộn mọi quyển|Chỉ thay bìa|Để dưới gầm bàn|Chia nhóm và gắn nhãn giúp dễ tìm.|Đặt nhãn Toán và Tiếng Việt lên hai ngăn.
Hinh.png nằm trong thư mục Bài tập. Mục nào chứa mục kia?|Bài tập chứa Hinh.png|Hinh.png chứa Bài tập|Không liên quan|Hinh.png là thư mục mẹ|Thư mục có thể chứa tệp.|Mở thư mục mẫu và chỉ tệp trong đó.`
].map(s => s.split('\n').map(row => row.split('|')));

const TIN_WRITE = [
`Điền: Nhìn trời nhiều mây rồi quyết định mang áo mưa là đang ___ thông tin.|xử lí/xử lý/xử lí thông tin/xử lý thông tin|Con lấy thông tin để đưa ra quyết định.|Hỏi con thấy gì rồi quyết định gì.
Điền: Thiết bị giúp rê con trỏ là ___.|chuột/chuột máy tính/con chuột/con chuột máy tính|Chuột điều khiển con trỏ.|Cho con rê thử.
Nối: Giữ nút trái, rê rồi thả ↔ tên thao tác nào?|kéo thả/kéo và thả|Có đủ ba bước giữ, rê, thả.|Cho con làm từng bước.
Nối: Nháy nhanh hai lần ↔ tên thao tác nào?|nháy đúp/nhấp đúp/nháy đôi|Hai lần nháy nhanh tạo thành nháy đúp.|So sánh với nháy đơn.
Tình huống: Tay đang ướt. Con làm gì với tay trước khi dùng máy?|lau khô/lau khô tay/lau tay khô/lau tay cho khô/lấy khăn lau khô/lấy khăn lau khô tay/làm khô tay/sấy khô tay/để khô tay|Lau khô tay trước khi dùng máy.|Hỏi con sẽ lấy khăn ở đâu.
Tình huống: Người lạ đòi mật khẩu. Con có nên gửi không?|không/không gửi/không nên/không nên gửi/không được gửi/tuyệt đối không/tuyệt đối không gửi/không bao giờ/không bao giờ gửi/không cho/không đưa/không nói/từ chối|Mật khẩu là thông tin riêng tư.|Đóng vai để con tập cách từ chối.`,
`Điền: Thư mục Ảnh nằm trong Gia đình. Ảnh là thư mục ___.|con/thư mục con|Mục nằm bên trong là thư mục con.|Vẽ hai ô lồng nhau.
Điền: Hai ngón trỏ ở F và ___.|J/phím J/chữ J/gờ J|Ngón trỏ phải đặt ở J.|Cho con dò gờ J.
Nối: Nhập chữ ↔ thiết bị nào?|bàn phím|Bàn phím dùng để gõ.|Gõ tên con.
Nối: Nghe tiếng từ máy ↔ thiết bị nào?|loa/tai nghe|Loa và tai nghe phát âm thanh.|Chỉ cả hai thiết bị.
Tình huống: Mắt cách màn hình 20 cm. Con nên ngồi gần hơn hay xa hơn?|xa hơn/ngồi xa hơn/lùi ra/lùi ra xa/ngồi lùi ra/ra xa hơn/xa màn hình hơn|20 cm gần hơn khoảng 50–80 cm trong bài học.|Đo và chỉnh ghế cùng con.
Tình huống: Thấy dây điện hở. Con báo cho ai?|bố/mẹ/bố mẹ/ba mẹ/người lớn/thầy cô/thầy/cô/cô giáo/thầy giáo/ba/cha/ông/bà/ông bà/người thân/gia đình|Tránh xa và báo người lớn tin cậy.|Cho con tập nói cách báo.`,
`Điền: Nhìn tranh để nhận thông tin dạng ___.|hình ảnh/hình/dạng hình ảnh/dạng hình/thông tin dạng hình ảnh|Tranh truyền thông tin bằng hình ảnh.|Dùng tranh không có chữ.
Điền: Ngón trỏ trái nghỉ trên phím ___.|F/phím F/chữ F/gờ F|Gờ F giúp tìm vị trí.|Dò gờ mà không nhìn.
Nối: Bấm nút trái một lần ↔ tên thao tác nào?|nháy chuột/nháy một lần/nháy đơn/nhấp một lần|Nháy đơn là nháy một lần.|Thực hành chọn biểu tượng.
Nối: Tin học nằm trong Học tập ↔ mục nào là thư mục mẹ?|Học tập|Học tập chứa Tin học.|Vẽ Học tập ở trên cùng.
Tình huống: Có ảnh mèo và ảnh chó. Chia theo loài thì có mấy nhóm?|2/hai/2 nhóm/hai nhóm/2 nhóm ảnh/hai nhóm ảnh/2 loài/hai loài|Có hai loài cần hai nhóm.|Viết nhãn Mèo và Chó.
Tình huống: Con thấy khói từ ổ điện. Con nên tới gần hay tránh xa?|tránh xa/lùi ra/đi ra xa/lùi ra xa/chạy ra xa/không tới gần/không lại gần|Tránh xa và báo người lớn ngay.|Cho con tập lùi ra và gọi trợ giúp.`
].map(s => s.split('\n').map(row => row.split('|')));
