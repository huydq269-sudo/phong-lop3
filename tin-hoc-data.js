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

// Đề 20 câu trắc nghiệm (0,5 điểm/câu), giữ nguyên thứ tự A–D như đề giấy.
// Mỗi dòng: câu hỏi|A|B|C|D|đáp án|giải thích|bố mẹ giảng|kĩ năng
const TIN20 = [
{title:"Đề 4 · Ôn tập 20 câu",rows:`Khi nhìn đèn giao thông chuyển sang màu xanh, em nhận thông tin dạng nào?|Âm thanh|Hình ảnh|Chữ|Mùi|B|Màu đèn là thông tin em nhìn thấy bằng mắt, nên là dạng hình ảnh.|Hỏi con: con nhìn hay nghe thấy đèn xanh?|Thông tin
Bé đọc bảng thông báo thấy ngày mai mang vở vẽ. Quyết định đúng là?|Mang vở vẽ và hộp màu|Đi ngủ sớm|Mang bóng|Không mang gì|A|Thông tin trên bảng là mang vở vẽ, nên chuẩn bị đồ cho giờ vẽ là quyết định đúng.|Cùng con soạn cặp theo thời khóa biểu.|Thông tin
Bộ phận xử lí thông tin trong cơ thể là?|Mắt|Tai|Não|Tay|C|Mắt, tai nhận thông tin; não xử lí và đưa ra quyết định.|Chỉ lên đầu và nói: bộ não suy nghĩ.|Thông tin
Máy tính để bàn gồm đủ 4 bộ phận cơ bản nào?|Thân máy, màn hình, bàn phím, chuột|Màn hình, loa, máy in, chuột|Thân máy, loa, chuột, máy in|Bàn phím, chuột, loa, máy in|A|Bốn bộ phận cơ bản: thân máy, màn hình, bàn phím, chuột. Loa và máy in là thiết bị thêm.|Cho con chỉ đúng 4 bộ phận trên máy ở nhà.|Bộ phận máy tính
Màn hình cảm ứng có tác dụng gì?|Chỉ phát tiếng|Hiển thị và nhận chạm|Sạc pin|In giấy|B|Màn hình cảm ứng vừa hiện hình vừa nhận lệnh khi em chạm.|Cho con chạm mở một ứng dụng trên điện thoại.|Bộ phận máy tính
Mắt cách màn hình bao nhiêu là tốt?|10-20cm|25-35cm|50-80cm|100-120cm|C|Bài học khuyên mắt cách màn hình khoảng 50–80 cm.|Đo bằng thước khi con ngồi thẳng.|An toàn và tư thế
Nháy đúp chuột là?|Nhấn trái 2 lần nhanh|Nhấn phải 2 lần|Giữ rồi kéo|Lăn nút cuộn|A|Nháy đúp là nhấn nút trái hai lần liên tiếp thật nhanh.|Cho con nháy đúp mở một thư mục.|Chuột
Phím có gờ cho ngón trỏ là?|A và S|F và J|G và H|D và K|B|Phím F và J có gờ nhỏ để ngón trỏ tìm vị trí mà không cần nhìn.|Cho con nhắm mắt sờ tìm hai phím có gờ.|Bàn phím
Hai ngón cái đặt trên phím nào?|Enter|Shift|Dấu cách|Số 0|C|Hai ngón cái đặt trên phím dấu cách.|Cho con gõ dấu cách bằng ngón cái.|Bàn phím
Thông tin trên Internet thế nào?|Luôn đúng hết|Phong phú, cập nhật thường xuyên|Chỉ cho trẻ em|Có sẵn trong máy|B|Internet có rất nhiều thông tin và luôn được cập nhật, nhưng không phải tất cả đều đúng.|Nhắc con hỏi bố mẹ khi thấy tin lạ.|Internet an toàn
Trời mưa sân ướt, lớp nên đọc sách ở đâu?|Ngoài sân|Thư viện|Sân ướt|Hành lang mưa|B|Thông tin trời mưa giúp ta quyết định vào thư viện cho khô ráo.|Hỏi con: trời mưa thì chơi ở đâu?|Thông tin
Thùng rác có chữ và hình tờ giấy giúp em biết?|Bỏ giấy vào đó|Bỏ nhựa|Không bỏ gì|Nghe tiếng|A|Chữ và hình trên thùng cho biết đó là thùng đựng giấy.|Cùng con phân loại rác ở nhà.|Thông tin
Bấm điều khiển quạt số 2, quạt chạy mức 2. Thông tin và kết quả là?|Lệnh mức 2 -> mức 2|Lệnh mức 1 -> mức 2|Tắt -> mức 2|Lệnh mức 2 -> mức 1|A|Thông tin đưa vào là lệnh số 2, kết quả quạt chạy mức 2.|Bấm điều khiển quạt cùng con và hỏi kết quả.|Thông tin
Dây chuột tuột trong phòng Tin học, em nên?|Tự cắm|Đổi máy bạn|Báo cô giáo|Rút phích|C|Thiết bị điện trong phòng máy cần người lớn kiểm tra.|Tập cho con câu: Thưa cô, chuột của em bị tuột dây.|An toàn và tư thế
Kéo thả biểu tượng cần làm gì?|Nháy đúp|Giữ nút trái, kéo, thả|Nháy phải|Lăn cuộn|B|Kéo thả: giữ nút trái, di chuột đến chỗ mới rồi thả tay.|Cho con kéo một biểu tượng sang chỗ khác.|Chuột
Tắt máy đúng cách là?|Rút phích|Tắt màn hình|Đóng phần mềm, Start, Power, Shut down|Thu nhỏ cửa sổ|C|Đóng hết phần mềm rồi chọn Start → Power → Shut down.|Cùng con tắt máy đúng trình tự.|Bộ phận máy tính
Ngón trỏ trái/phải đặt đúng ở?|G/H|F/J|D/K|A/L|B|Ngón trỏ trái đặt phím F, ngón trỏ phải đặt phím J.|Cho con đặt tay lên hàng phím cơ sở.|Bàn phím
Ngón trỏ phải gõ phím hàng trên nào?|E/R|Y/U|I/O|R/T|B|Ngón trỏ phải phụ trách Y và U ở hàng trên.|Cho con gõ chữ YU bằng ngón trỏ phải.|Bàn phím
Xem dự báo thời tiết nên chọn bản nào?|Tuần trước|Tỉnh xa|Mới nhất, đúng nơi, đúng buổi|Ảnh nắng cũ|C|Thông tin hữu ích phải mới và đúng nơi mình cần.|Xem dự báo thời tiết cùng con trước khi đi học.|Internet an toàn
Gặp video gây sợ trên mạng, em nên?|Xem hết|Gửi bạn|Dừng xem, nói người lớn|Chép bài|C|Nội dung đáng sợ cần dừng ngay và báo người lớn.|Nhắc con: thấy sợ thì tắt và gọi bố mẹ.|Internet an toàn`},
{title:"Đề 5 · Luyện thêm 20 câu",rows:`Khi nghe tiếng trống báo vào lớp, em nhận được thông tin dưới dạng nào?|Dạng chữ|Dạng hình ảnh|Dạng âm thanh|Dạng chữ và hình ảnh|C|Tiếng trống là âm thanh, em nhận bằng tai.|Gõ nhẹ lên bàn, hỏi con nghe hay nhìn thấy.|Thông tin
Em đọc truyện tranh có lời và hình vẽ. Em nhận thông tin dạng nào?|Chỉ âm thanh|Chữ và hình ảnh|Chỉ có mùi|Chỉ có chữ|B|Truyện tranh có cả chữ để đọc và hình để xem.|Mở một trang truyện tranh và chỉ chữ, chỉ hình.|Thông tin
Thấy mây đen kéo đến, em mang theo áo mưa. Mây đen là gì?|Thông tin em nhận được|Kết quả xử lí|Một thiết bị|Một phần mềm|A|Mây đen là thông tin nhận vào; mang áo mưa là quyết định sau khi xử lí.|Hỏi con: thấy gì và quyết định làm gì?|Thông tin
Bộ phận nào dùng để điều khiển con trỏ trên màn hình?|Loa|Màn hình|Chuột|Máy in|C|Di chuột thì con trỏ trên màn hình di chuyển theo.|Cho con di chuột và nhìn con trỏ.|Chuột
Máy tính xách tay khác máy tính để bàn ở điểm nào?|Gọn nhẹ, mang đi được, có bàn di chuột|Không có màn hình|Không có bàn phím|Chỉ dùng để nghe nhạc|A|Máy tính xách tay gộp màn hình, bàn phím, bàn di chuột trong một khối gọn.|So sánh máy xách tay và máy để bàn ở nhà hoặc ở trường.|Bộ phận máy tính
Thân máy tính có nhiệm vụ gì?|Hiển thị hình ảnh|Chứa bộ xử lí, giúp máy xử lí thông tin|Phát ra âm thanh|Dùng để gõ chữ|B|Thân máy chứa bộ xử lí, giống bộ não của máy tính.|Chỉ thân máy và nói: đây là bộ não của máy.|Bộ phận máy tính
Khi dùng máy tính, ánh sáng trong phòng nên thế nào?|Chiếu thẳng vào màn hình|Tắt hết đèn cho tối|Đủ sáng, không chiếu thẳng vào mắt hay màn hình|Để đèn chói ngay sau màn hình|C|Ánh sáng vừa đủ, không chói giúp bảo vệ mắt.|Cùng con chỉnh rèm, đèn khi ngồi học.|An toàn và tư thế
Tay em đang ướt mà muốn bật máy tính. Em nên làm gì?|Bật ngay|Lau khô tay rồi mới bật|Nhờ bạn bật bằng tay ướt|Lấy chân bấm nút|B|Nước dẫn điện, tay ướt chạm thiết bị điện rất nguy hiểm.|Nhắc con lau khô tay trước khi dùng đồ điện.|An toàn và tư thế
Nháy chuột là thao tác nào?|Nhấn nút phải hai lần|Lăn nút cuộn|Giữ nút trái rồi kéo|Nhấn nút trái chuột một lần rồi thả|D|Nháy chuột (nháy đơn) là nhấn nút trái một lần.|Cho con nháy chọn một biểu tượng.|Chuột
Khi cầm chuột, ngón trỏ đặt ở đâu?|Nút trái chuột|Nút phải chuột|Dưới đáy chuột|Trên dây chuột|A|Ngón trỏ đặt lên nút trái, ngón giữa đặt lên nút phải.|Sửa tư thế tay con trên chuột.|Chuột
Hàng phím cơ sở gồm các phím nào?|A S D F G H J K L|Q W E R T Y|Z X C V B N M|1 2 3 4 5|A|Hàng cơ sở là hàng giữa, nơi các ngón tay nghỉ.|Cho con đặt 8 ngón lên hàng cơ sở.|Bàn phím
Gõ xong một phím ở hàng trên, ngón tay phải làm gì?|Để yên ở hàng trên|Đặt xuống mặt bàn|Nắm tay lại|Trở về hàng phím cơ sở|D|Ngón tay luôn quay về hàng cơ sở để gõ phím tiếp theo.|Cho con gõ R rồi đưa ngón về F.|Bàn phím
Ngón út tay trái đặt trên phím nào của hàng cơ sở?|S|A|F|J|B|Từ trái sang: út A, áp út S, giữa D, trỏ F.|Đọc cùng con: A S D F.|Bàn phím
Các phím Z, X, C, V, B, N, M nằm ở hàng nào?|Hàng phím số|Hàng phím trên|Hàng phím dưới|Hàng phím cơ sở|C|Z X C V B N M nằm ở hàng dưới hàng cơ sở.|Cho con chỉ hàng dưới trên bàn phím.|Bàn phím
Em nên xem trang nào trên Internet?|Trang học tập, truyện thiếu nhi được bố mẹ cho phép|Trang trò chơi bạo lực|Trang do người lạ gửi|Trang đòi nhập mật khẩu|A|Chỉ xem trang phù hợp lứa tuổi và có người lớn đồng ý.|Lập cùng con danh sách trang được xem.|Internet an toàn
Bạn quen trên mạng hỏi địa chỉ nhà và tên trường của em. Em nên làm gì?|Nói ngay|Không nói và báo bố mẹ|Gửi ảnh ngôi nhà|Hẹn gặp bạn đó|B|Địa chỉ, tên trường là thông tin riêng, không chia sẻ cho người lạ.|Kể cùng con những thông tin cần giữ riêng.|Internet an toàn
Sách trong thư viện được xếp theo chủ đề để làm gì?|Cho đẹp mắt|Để khó lấy|Để ít sách hơn|Để dễ tìm|D|Sắp xếp theo nhóm giúp tìm nhanh.|Cùng con xếp giá sách theo môn.|Sắp xếp
Sơ đồ hình cây giúp em điều gì?|Thấy rõ các nhóm và mục con|Làm máy chạy nhanh hơn|Tô màu bức tranh|Nghe nhạc|A|Sơ đồ hình cây cho thấy mục lớn chia thành các mục nhỏ.|Vẽ cùng con sơ đồ cây đồ dùng học tập.|Thư mục và sơ đồ cây
Trong máy tính, thư mục dùng để làm gì?|Phát ra âm thanh|Làm sáng màn hình|Chứa và sắp xếp tệp cho dễ tìm|Sạc pin|C|Thư mục giống chiếc hộp, giúp cất tệp gọn gàng.|Tạo cùng con một thư mục Bài vẽ.|Thư mục và sơ đồ cây
Thư mục Lớp 3 chứa thư mục Toán và Tin học. Lớp 3 là gì?|Thư mục con|Thư mục mẹ|Tệp ảnh|Biểu tượng chuột|B|Thư mục chứa thư mục khác là thư mục mẹ.|Vẽ Lớp 3 ở trên, nối xuống Toán và Tin học.|Thư mục và sơ đồ cây`},
{title:"Đề 6 · Luyện thêm 20 câu",rows:`Em ngửi thấy mùi khét trong bếp. Em nhận thông tin bằng bộ phận nào?|Mắt|Mũi|Tai|Lưỡi|B|Mùi được nhận bằng mũi.|Hỏi con: mũi giúp ta biết điều gì?|Thông tin
Đèn đỏ bật, người đi đường dừng lại. Việc dừng lại là gì?|Thông tin nhận được|Một âm thanh|Một thiết bị|Kết quả xử lí thông tin|D|Đèn đỏ là thông tin; dừng lại là kết quả sau khi xử lí.|Khi qua đường, hỏi con: thấy gì, làm gì?|Thông tin
Thông tin nào dưới đây ở dạng chữ?|Tên trường ghi trên cổng|Tiếng còi xe|Bức tranh con mèo|Tiếng chim hót|A|Tên trường là chữ viết, đọc bằng mắt.|Chỉ các biển chữ khi đi đường.|Thông tin
Thiết bị nào đưa thông tin ra ngoài dưới dạng âm thanh?|Chuột|Bàn phím|Loa|Thân máy|C|Loa phát ra âm thanh.|Bật một bài hát nhỏ và chỉ vào loa.|Bộ phận máy tính
Máy tính bảng nhận lệnh chủ yếu bằng cách nào?|Chạm vào màn hình cảm ứng|Gõ bàn phím rời|Dùng chuột có dây|Nói vào loa|A|Máy tính bảng dùng màn hình cảm ứng để nhận lệnh.|Cho con chạm mở ứng dụng trên máy tính bảng.|Bộ phận máy tính
Bộ phận nào giúp em nhìn thấy kết quả làm việc của máy tính?|Bàn phím|Màn hình|Chuột|Dây điện|B|Màn hình hiện chữ và hình là kết quả làm việc của máy.|Cho con gõ một chữ và nhìn lên màn hình.|Bộ phận máy tính
Khi ngồi dùng máy tính, tư thế nào là đúng?|Gác chân lên ghế|Cúi lưng sát màn hình|Lưng thẳng, hai bàn chân đặt trên sàn|Ngồi xổm trên ghế|C|Ngồi thẳng, chân chạm sàn giúp không mỏi lưng.|Chỉnh ghế cho con chân chạm sàn.|An toàn và tư thế
Thấy dây điện của máy tính bị hở, em nên làm gì?|Lấy tay chạm thử|Tự quấn băng dính|Kéo mạnh dây ra|Tránh xa và báo người lớn|D|Dây hở có thể gây điện giật, phải báo người lớn.|Tập cho con cách báo khi thấy dây hỏng.|An toàn và tư thế
Lăn nút cuộn của chuột dùng để làm gì?|Tắt máy|Xem phần trên, phần dưới của trang|Xóa tệp|Bật loa|B|Lăn nút cuộn để kéo trang lên xuống.|Mở một trang dài, cho con lăn nút cuộn.|Chuột
Muốn mở một thư mục trên màn hình nền, em thường làm gì?|Nháy đúp chuột vào thư mục|Nháy nút phải một lần|Lăn nút cuộn|Rút dây chuột|A|Nháy đúp vào thư mục để mở nó.|Cho con nháy đúp mở thư mục Ảnh.|Chuột
Ngón tay nào thường gõ phím Enter?|Ngón cái tay trái|Ngón trỏ tay trái|Ngón giữa tay phải|Ngón út tay phải|D|Enter ở bên phải, ngón út tay phải với tới.|Cho con gõ một chữ rồi Enter bằng ngón út phải.|Bàn phím
Ngón trỏ tay trái gõ những phím nào ở hàng cơ sở?|F và G|J và H|A và S|K và L|A|Ngón trỏ trái phụ trách F và G.|Cho con gõ FGF bằng ngón trỏ trái.|Bàn phím
Phím nào nằm ở hàng phím trên?|A|Z|Q|Dấu cách|C|Q W E R T Y U I O P là hàng phím trên.|Đọc cùng con hàng QWERTY.|Bàn phím
Khi gõ phím, mắt em nên nhìn đâu?|Nhìn bàn phím liên tục|Nhìn màn hình, hạn chế nhìn bàn phím|Nhắm mắt lại|Nhìn ra cửa sổ|B|Nhìn màn hình để thấy chữ gõ ra, tay nhớ vị trí phím.|Tập gõ cùng con trong trang Gõ 10 ngón.|Bàn phím
Trên Internet, em có thể làm gì?|Chỉ để tắt máy|Chỉ để sạc pin|Xem tin tức, học bài, xem phim hoạt hình phù hợp|Không làm được gì|C|Internet giúp học tập, xem tin và giải trí lành mạnh.|Cùng con xem một video học tập ngắn.|Internet an toàn
Người lạ nhắn: "Bấm vào đây để nhận quà". Em nên làm gì?|Bấm ngay|Gửi cho bạn bè|Nhắn xin thêm quà|Không bấm và báo bố mẹ|D|Đường dẫn lạ có thể không an toàn.|Nhắc con: quà lạ trên mạng thì báo bố mẹ.|Internet an toàn
Dùng máy tính một lúc lâu, em nên làm gì cho mắt?|Nghỉ ngơi, nhìn ra xa một lúc|Dùng tiếp cả ngày|Dụi mắt thật mạnh|Đưa mắt sát màn hình|A|Sau một lúc dùng máy, nghỉ và nhìn xa giúp mắt thư giãn.|Hẹn giờ nhắc con nghỉ mắt.|An toàn và tư thế
Tủ quần áo xếp áo một ngăn, quần một ngăn giúp gì?|Mất thời gian hơn|Tìm nhanh, gọn gàng|Làm rách áo|Không có ích gì|B|Xếp theo nhóm giúp lấy đồ nhanh.|Cho con tự xếp ngăn quần áo.|Sắp xếp
Trong sơ đồ hình cây Đồ dùng học tập, mục nào là nhánh con?|Con mèo|Quả táo|Bút chì|Trời mưa|C|Bút chì là một đồ dùng học tập.|Vẽ cùng con sơ đồ: Đồ dùng học tập → Bút chì, Thước.|Thư mục và sơ đồ cây
Em đặt tên thư mục chứa bài vẽ thế nào cho dễ tìm?|Bài vẽ của em|abc|Mới 1|123|A|Tên thư mục nên nói rõ bên trong chứa gì.|Đặt tên thư mục cùng con.|Thư mục và sơ đồ cây`}
].map(e => ({ title: e.title, rows: e.rows.split('\n').map(row => row.split('|')) }));
