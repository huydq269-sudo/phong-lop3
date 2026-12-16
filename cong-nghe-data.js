// Công nghệ lớp 3 · Học kì 1 · Kết nối tri thức (Bài 1–5).
// Đề 1, Đề 2: đề ôn tập tự soạn (Muse); Đề 3–6: luyện thêm (Claude) theo cùng dạng 7 câu trắc nghiệm (7 điểm) + 3 câu tự luận (3 điểm).
// Trắc nghiệm: [câu hỏi, A, B, C, D, đáp án đúng, giải thích]
// Tự luận: [câu hỏi, đáp án mẫu, gợi ý chấm cho bố mẹ]
const CN_TIPS = [
  ["Bài 1 · Tự nhiên và công nghệ", "Đối tượng tự nhiên có sẵn trong tự nhiên (mặt trời, mặt trăng, cây, núi, sông...). Sản phẩm công nghệ do con người làm ra (xe đạp, quạt, ti vi, bóng đèn...). Ti vi để giải trí, tủ lạnh bảo quản thực phẩm, quạt làm mát, bóng đèn chiếu sáng, máy thu thanh để nghe phát thanh."],
  ["Bài 2 · Sử dụng đèn học", "Bộ phận: bóng đèn, chụp đèn, công tắc, thân đèn, đế đèn, dây nguồn. Chụp đèn bảo vệ bóng, tập trung ánh sáng, chống chói. Các bước: đặt đèn đúng vị trí → bật đèn → chỉnh độ sáng và hướng chiếu → tắt khi không dùng. Không giật dây nguồn, không sờ bóng đang sáng, không đặt đèn trên bàn ướt; đèn nhấp nháy thì tắt và báo người lớn."],
  ["Bài 3 · Sử dụng quạt điện", "Cánh quạt tạo gió, lồng quạt bảo vệ, tuốc năng đổi hướng gió, hộp động cơ chứa động cơ; ngoài ra có thân quạt, đế quạt, bộ phận điều khiển, dây nguồn. Không cho tay hay đồ vật vào lồng khi quạt quay; đặt quạt nơi bằng phẳng, chắc chắn; tắt khi không dùng."],
  ["Bài 4 · Sử dụng máy thu thanh", "Còn gọi là ra-đi-ô: thu tín hiệu truyền thanh qua ăng ten, phát ra loa, để nghe chương trình phát thanh (tin tức, giải trí, giáo dục). Đài phát thanh sản xuất chương trình và phát tín hiệu; người đọc là phát thanh viên. Các bước: bật nguồn → chọn kênh → chỉnh âm lượng → tắt khi không dùng."],
  ["Bài 5 · Sử dụng máy thu hình", "Còn gọi là ti vi: thu tín hiệu truyền hình qua ăng ten hoặc cáp, phát hình ảnh trên màn hình và âm thanh ra loa. Nút ON/OFF bật tắt, VOL chỉnh âm lượng, CH chuyển kênh. Xem đúng cách: ngồi chính diện, ngang tầm mắt, cách một khoảng hợp lí, chọn kênh hợp lứa tuổi, âm lượng vừa nghe, tắt khi không xem."],
  ["⚡ An toàn điện", "Dây điện hở, đồ điện hỏng thì không tự sửa, báo ngay cho người lớn. Không dùng đồ điện khi tay ướt. Tắt đồ điện khi không sử dụng."]
];

const CN = [
  {
    title: "Đề 1 · Ôn tập",
    mcq: [
      ["Vật nào sau đây KHÔNG phải là sản phẩm công nghệ?", "Xe đạp", "Mặt trăng", "Quạt điện", "Bóng đèn", "B", "Mặt trăng có sẵn trong tự nhiên, con người không làm ra."],
      ["Bộ phận nào của đèn học nối đèn với nguồn điện?", "Chụp đèn", "Đế đèn", "Dây nguồn", "Thân đèn", "C", "Dây nguồn cắm vào ổ điện để đưa điện tới đèn."],
      ["Chụp (chao) đèn học có tác dụng gì?", "Bảo vệ bóng đèn, tập trung ánh sáng, chống chói mắt", "Bật và tắt đèn", "Giữ đèn đứng vững trên bàn", "Tạo ra điện cho đèn", "A", "Bật tắt là công tắc, giữ đèn vững là đế đèn."],
      ["Bộ phận nào của quạt điện giúp thay đổi hướng gió?", "Cánh quạt", "Lồng quạt", "Tuốc năng", "Đế quạt", "C", "Tuốc năng làm quạt quay qua lại để đổi hướng gió."],
      ["Việc làm nào KHÔNG đúng khi sử dụng quạt điện?", "Đặt quạt trên mặt phẳng chắc chắn", "Tắt quạt khi không sử dụng", "Cho ngón tay vào lồng quạt khi quạt đang quay", "Chọn tốc độ quay phù hợp", "C", "Cho tay vào lồng quạt đang quay rất nguy hiểm."],
      ["Máy thu thanh còn được gọi là gì và dùng để làm gì?", "Ti vi, dùng để xem truyền hình", "Ra-đi-ô, dùng để nghe chương trình phát thanh", "Đèn học, dùng để chiếu sáng", "Quạt điện, dùng để làm mát", "B", "Máy thu thanh là ra-đi-ô, chỉ phát ra âm thanh."],
      ["Trên điều khiển ti vi, nút VOL dùng để làm gì?", "Bật và tắt ti vi", "Chuyển kênh", "Điều chỉnh âm lượng", "Chỉnh độ sáng màn hình", "C", "VOL là âm lượng; CH là chuyển kênh; ON/OFF là bật tắt."]
    ],
    essay: [
      ["Kể tên 3 sản phẩm công nghệ trong nhà em và nêu tác dụng của mỗi sản phẩm.", "Ví dụ: ti vi để xem truyền hình, giải trí; quạt điện tạo gió làm mát; đèn học chiếu sáng giúp học bài; tủ lạnh bảo quản thực phẩm.", "Kể đúng 3 sản phẩm kèm tác dụng thì được 1 điểm."],
      ["Viết các bước sử dụng đèn học đúng cách và an toàn theo thứ tự.", "Đặt đèn ở vị trí phù hợp → bật đèn → điều chỉnh độ sáng và hướng chiếu sáng → tắt đèn khi không sử dụng.", "Đủ 4 bước, đúng thứ tự thì được 1 điểm."],
      ["Khi phát hiện dây điện của quạt bị hở lớp vỏ cách điện, em cần làm gì?", "Không chạm vào chỗ hở, báo ngay cho người lớn, nhờ người lớn ngắt nguồn điện và sửa hoặc bọc lại bằng băng keo điện.", "Có ý không chạm vào và báo người lớn thì được 1 điểm."]
    ]
  },
  {
    title: "Đề 2 · Ôn tập",
    mcq: [
      ["Nhóm nào sau đây gồm toàn sản phẩm công nghệ?", "Bàn ghế, đồng hồ, xe đạp, điện thoại", "Mặt trời, cây xanh, con cá, bóng đèn", "Núi, sông, mây, ô tô", "Quả dừa, rừng thông, máy giặt, mặt trăng", "A", "Các nhóm khác đều lẫn đối tượng tự nhiên như mặt trời, núi, quả dừa."],
      ["Thứ tự đúng khi sử dụng đèn học là:", "Bật đèn → đặt đèn đúng vị trí → tắt đèn → chỉnh hướng sáng", "Đặt đèn đúng vị trí → bật đèn → chỉnh độ sáng và hướng chiếu sáng → tắt đèn khi không dùng", "Chỉnh hướng sáng → tắt đèn → bật đèn → đặt đèn đúng vị trí", "Tắt đèn → bật đèn → đặt đèn đúng vị trí → chỉnh độ sáng", "B", "Phải đặt đèn trước, bật đèn, chỉnh sáng, cuối cùng tắt khi không dùng."],
      ["Hộp động cơ của quạt điện có tác dụng gì?", "Tạo ra gió", "Chứa động cơ của quạt", "Bảo vệ cánh quạt", "Thay đổi hướng gió", "B", "Tạo gió là cánh quạt, bảo vệ là lồng quạt, đổi hướng là tuốc năng."],
      ["Việc làm nào KHÔNG nên làm khi sử dụng đèn học?", "Tắt đèn khi không sử dụng", "Đặt đèn ở vị trí phù hợp", "Tắt đèn bằng cách giật dây nguồn", "Chỉnh hướng chiếu sáng tránh chiếu vào mắt", "C", "Giật dây nguồn dễ làm hỏng dây và gây nguy hiểm về điện."],
      ["Bước 1 khi sử dụng máy thu thanh là bật công tắc nguồn. Bước 2 là gì?", "Tắt nguồn khi không sử dụng", "Chọn kênh phát thanh", "Điều chỉnh âm lượng", "Lau chùi máy", "B", "Các bước: bật nguồn → chọn kênh → chỉnh âm lượng → tắt khi không dùng."],
      ["Đài phát thanh là nơi nào?", "Nơi sản xuất chương trình phát thanh và phát tín hiệu truyền thanh qua ăng ten", "Nơi sản xuất chương trình truyền hình", "Thiết bị thu tín hiệu và phát ra loa", "Thiết bị chiếu sáng hỗ trợ học tập", "A", "Thiết bị thu tín hiệu và phát ra loa là máy thu thanh, không phải đài phát thanh."],
      ["Cách xem ti vi nào là đúng?", "Ngồi sát màn hình cho rõ", "Chọn kênh phù hợp với lứa tuổi, ngồi cách ti vi một khoảng hợp lí, chỉnh âm lượng vừa nghe", "Bật ti vi cả ngày dù không xem", "Bắt chước hành động nguy hiểm trên ti vi", "B", "Ngồi sát màn hình hại mắt; tắt ti vi khi không xem."]
    ],
    essay: [
      ["Kể tên 3 đối tượng tự nhiên và 3 sản phẩm công nghệ mà em biết.", "Ví dụ đối tượng tự nhiên: mặt trời, cây xanh, con cá. Sản phẩm công nghệ: xe đạp, bóng đèn, điện thoại.", "Kể đúng đủ 3 + 3 thì được 1 điểm."],
      ["Nêu tác dụng của máy thu hình (ti vi) và kể tên 2 chương trình truyền hình phù hợp với em.", "Ti vi thu tín hiệu truyền hình, phát hình ảnh trên màn hình và âm thanh ra loa, giúp xem tin tức, học tập, giải trí. Chương trình phù hợp: chương trình thiếu nhi, phim hoạt hình, khám phá khoa học cho trẻ em.", "Nêu đúng tác dụng và kể được 2 chương trình hợp lứa tuổi thì được 1 điểm."],
      ["Kể 2 việc em làm để giữ gìn các sản phẩm công nghệ trong gia đình.", "Ví dụ: dùng nhẹ nhàng, cẩn thận; tắt đèn, quạt, ti vi khi không dùng; lau chùi, cất gọn gàng; không nô đùa gần đồ điện, không để nước bắn vào đồ điện.", "Kể được 2 việc đúng thì được 1 điểm."]
    ]
  },
  {
    title: "Đề 3 · Luyện thêm",
    mcq: [
      ["Đối tượng nào sau đây là đối tượng tự nhiên?", "Cây xanh", "Ti vi", "Xe máy", "Tủ lạnh", "A", "Cây xanh có sẵn trong tự nhiên; ti vi, xe máy, tủ lạnh do con người làm ra."],
      ["Sản phẩm công nghệ nào giúp bảo quản thực phẩm?", "Quạt điện", "Tủ lạnh", "Đèn học", "Máy thu thanh", "B", "Tủ lạnh giữ lạnh để thức ăn không bị hỏng."],
      ["Bộ phận nào của đèn học dùng để bật, tắt đèn?", "Đế đèn", "Công tắc", "Chụp đèn", "Dây nguồn", "B", "Công tắc dùng để bật và tắt đèn."],
      ["Bộ phận nào của quạt điện tạo ra gió?", "Cánh quạt", "Lồng quạt", "Đế quạt", "Thân quạt", "A", "Cánh quạt quay tạo ra gió; lồng quạt chỉ để bảo vệ."],
      ["Nên đặt đèn học ở đâu?", "Trên mặt bàn bằng phẳng, chắc chắn", "Sát mép bàn, dễ rơi", "Cạnh cốc nước", "Trên giường ngủ", "A", "Đặt đèn nơi bằng phẳng, chắc chắn, xa nước để an toàn."],
      ["Máy thu thanh phát ra âm thanh qua bộ phận nào?", "Màn hình", "Loa", "Ăng ten", "Công tắc", "B", "Ăng ten thu tín hiệu, loa phát ra âm thanh."],
      ["Nút nào trên điều khiển ti vi dùng để chuyển kênh?", "VOL", "CH", "ON/OFF", "Nút số 0", "B", "CH là chuyển kênh; VOL chỉnh âm lượng; ON/OFF bật tắt."]
    ],
    essay: [
      ["Nêu tác dụng của cánh quạt, lồng quạt và tuốc năng của quạt điện.", "Cánh quạt quay để tạo ra gió. Lồng quạt bảo vệ cánh quạt và giữ an toàn cho người dùng. Tuốc năng làm quạt quay qua lại để đổi hướng gió.", "Nêu đúng tác dụng của cả 3 bộ phận thì được 1 điểm."],
      ["Viết các bước sử dụng máy thu thanh theo thứ tự.", "Bật công tắc nguồn → chọn kênh phát thanh → điều chỉnh âm lượng vừa nghe → tắt máy khi không sử dụng.", "Đủ 4 bước, đúng thứ tự thì được 1 điểm."],
      ["Vì sao không được dùng tay ướt chạm vào đồ dùng điện?", "Vì nước dẫn điện, tay ướt chạm vào đồ điện dễ bị điện giật rất nguy hiểm. Phải lau khô tay trước khi dùng đồ điện.", "Nêu được ý dễ bị điện giật thì được 1 điểm."]
    ]
  },
  {
    title: "Đề 4 · Luyện thêm",
    mcq: [
      ["Nhóm nào sau đây gồm toàn đối tượng tự nhiên?", "Mặt trời, sông, núi, cây", "Bàn, ghế, quạt, sông", "Ti vi, cây, xe đạp, núi", "Đèn, mây, bút, mưa", "A", "Các nhóm khác đều lẫn sản phẩm công nghệ như quạt, ti vi, đèn."],
      ["Sản phẩm công nghệ nào dùng để chiếu sáng?", "Bóng đèn", "Quạt điện", "Tủ lạnh", "Máy thu thanh", "A", "Bóng đèn phát ra ánh sáng."],
      ["Bộ phận nào giữ cho đèn học đứng vững trên bàn?", "Chụp đèn", "Bóng đèn", "Đế đèn", "Công tắc", "C", "Đế đèn nặng và rộng để giữ đèn đứng vững."],
      ["Lồng quạt có tác dụng gì?", "Tạo ra gió", "Bảo vệ cánh quạt và an toàn cho người dùng", "Thay đổi hướng gió", "Chứa động cơ", "B", "Tạo gió là cánh quạt, đổi hướng là tuốc năng, chứa động cơ là hộp động cơ."],
      ["Khi đèn học bị nhấp nháy, em nên làm gì?", "Cứ tiếp tục học", "Lấy tay vỗ vào bóng đèn", "Tắt đèn và báo người lớn", "Tự tháo bóng đèn ra sửa", "C", "Đèn hỏng thì tắt đèn, báo người lớn, không tự sửa."],
      ["Người đọc tin tức trên đài phát thanh được gọi là gì?", "Phát thanh viên", "Ca sĩ", "Diễn viên", "Bác sĩ", "A", "Phát thanh viên đọc tin tức, chương trình trên đài phát thanh."],
      ["Máy thu hình (ti vi) phát hình ảnh ở bộ phận nào?", "Loa", "Màn hình", "Ăng ten", "Điều khiển", "B", "Hình ảnh hiện trên màn hình, âm thanh phát ra loa."]
    ],
    essay: [
      ["Sản phẩm công nghệ khác đối tượng tự nhiên ở điểm nào? Cho mỗi loại 2 ví dụ.", "Sản phẩm công nghệ do con người làm ra, ví dụ: quạt điện, xe đạp. Đối tượng tự nhiên có sẵn trong tự nhiên, ví dụ: dòng sông, cây xanh.", "Nêu đúng điểm khác và đủ 2 + 2 ví dụ thì được 1 điểm."],
      ["Nêu 3 việc em làm để xem ti vi đúng cách.", "Ví dụ: ngồi chính diện, ngang tầm mắt, cách ti vi một khoảng hợp lí; chọn kênh phù hợp với lứa tuổi; chỉnh âm lượng vừa nghe; tắt ti vi khi không xem.", "Nêu đúng 3 việc thì được 1 điểm."],
      ["Kể 3 việc không nên làm khi sử dụng quạt điện.", "Ví dụ: không cho tay hay đồ vật vào lồng quạt khi quạt đang quay; không đặt quạt ở nơi không chắc chắn hoặc gần nước; không để quạt chạy khi không dùng; không giật dây nguồn để tắt quạt.", "Kể đúng 3 việc thì được 1 điểm."]
    ]
  },
  {
    title: "Đề 5 · Luyện thêm",
    mcq: [
      ["Đồ dùng nào sau đây KHÔNG cần dùng điện?", "Quạt điện", "Ti vi", "Quạt nan (quạt giấy)", "Đèn học", "C", "Quạt nan dùng tay để quạt, không cần điện."],
      ["Đèn học có tác dụng gì?", "Chiếu sáng giúp em học bài", "Làm mát", "Nghe tin tức", "Bảo quản thực phẩm", "A", "Đèn học chiếu sáng góc học tập."],
      ["Bộ phận điều khiển (các nút bấm) của quạt điện dùng để làm gì?", "Bật, tắt và chọn tốc độ gió", "Tạo ra gió", "Bảo vệ cánh quạt", "Giữ quạt đứng vững", "A", "Các nút bấm để bật, tắt quạt và chọn số gió."],
      ["Quạt đang quay bỗng có tiếng kêu lạ. Em nên làm gì?", "Cho tay vào lồng quạt kiểm tra", "Tắt quạt và báo người lớn", "Tăng tốc độ quạt", "Mặc kệ, để quạt chạy tiếp", "B", "Đồ điện có dấu hiệu hỏng thì tắt và báo người lớn."],
      ["Máy thu thanh nhận tín hiệu truyền thanh nhờ bộ phận nào?", "Loa", "Ăng ten", "Nút âm lượng", "Vỏ máy", "B", "Ăng ten thu tín hiệu; loa phát ra âm thanh."],
      ["Chương trình truyền hình nào phù hợp với học sinh lớp 3?", "Phim hoạt hình, chương trình thiếu nhi", "Phim kinh dị", "Phim có nhiều cảnh đánh nhau", "Xem tất cả, không cần chọn", "A", "Chọn chương trình phù hợp với lứa tuổi."],
      ["Khi xem ti vi, em nên ngồi như thế nào?", "Ngồi sát màn hình", "Nằm nghiêng trên ghế", "Ngồi chính diện, ngang tầm mắt, cách ti vi một khoảng hợp lí", "Ngồi lệch hẳn sang một bên", "C", "Ngồi đúng cách giúp bảo vệ mắt."]
    ],
    essay: [
      ["Kể tên 4 sản phẩm công nghệ dùng điện có trong nhà em.", "Ví dụ: ti vi, tủ lạnh, quạt điện, đèn học, nồi cơm điện, máy giặt.", "Kể đúng 4 sản phẩm dùng điện thì được 1 điểm."],
      ["Nêu tác dụng của các nút ON/OFF, VOL, CH trên điều khiển ti vi.", "Nút ON/OFF để bật, tắt ti vi. Nút VOL để điều chỉnh âm lượng. Nút CH để chuyển kênh.", "Nêu đúng cả 3 nút thì được 1 điểm."],
      ["Thấy bạn cầm bút chọc vào ổ cắm điện, em sẽ nói gì với bạn?", "Em nhắc bạn dừng lại ngay, không được cho tay hay đồ vật vào ổ cắm vì sẽ bị điện giật rất nguy hiểm, rồi báo cho người lớn biết.", "Có ý nhắc bạn dừng lại vì nguy hiểm điện giật thì được 1 điểm."]
    ]
  },
  {
    title: "Đề 6 · Luyện thêm",
    mcq: [
      ["Con người làm ra các sản phẩm công nghệ để làm gì?", "Phục vụ cuộc sống, học tập và làm việc", "Chỉ để trang trí cho đẹp", "Để làm hại môi trường", "Không để làm gì cả", "A", "Sản phẩm công nghệ giúp cuộc sống thuận tiện hơn."],
      ["Vật nào sau đây là sản phẩm công nghệ?", "Con mèo", "Mặt trời", "Đồng hồ", "Ngọn núi", "C", "Đồng hồ do con người làm ra; các vật còn lại có sẵn trong tự nhiên."],
      ["Bộ phận nào của đèn học phát ra ánh sáng?", "Bóng đèn", "Thân đèn", "Đế đèn", "Dây nguồn", "A", "Bóng đèn phát sáng; chụp đèn giúp tập trung ánh sáng."],
      ["Hộp động cơ của quạt điện nằm ở đâu và để làm gì?", "Phía sau cánh quạt, chứa động cơ làm cánh quạt quay", "Dưới đế quạt, để giữ quạt đứng vững", "Trong lồng quạt, để tạo ra gió", "Ở dây nguồn, để nối điện", "A", "Động cơ trong hộp động cơ làm cánh quạt quay."],
      ["Khi không sử dụng quạt điện nữa, em nên làm gì?", "Để quạt chạy tiếp", "Tắt quạt", "Giật mạnh dây nguồn", "Lấy khăn trùm kín quạt khi đang chạy", "B", "Tắt đồ điện khi không dùng để tiết kiệm điện và an toàn."],
      ["Máy thu thanh dùng để làm gì?", "Xem phim", "Nghe chương trình phát thanh", "Chiếu sáng", "Làm mát", "B", "Máy thu thanh (ra-đi-ô) chỉ phát âm thanh."],
      ["Đài truyền hình là nơi nào?", "Nơi sản xuất chương trình truyền hình và phát tín hiệu truyền hình", "Nơi sửa chữa ti vi", "Nơi bán ti vi", "Nơi sản xuất chương trình phát thanh", "A", "Đài phát thanh làm chương trình phát thanh; đài truyền hình làm chương trình truyền hình."]
    ],
    essay: [
      ["Nêu tác dụng của tủ lạnh, máy thu thanh và ti vi.", "Tủ lạnh dùng để bảo quản thực phẩm. Máy thu thanh dùng để nghe chương trình phát thanh. Ti vi dùng để xem chương trình truyền hình như tin tức, học tập, giải trí.", "Nêu đúng tác dụng của cả 3 sản phẩm thì được 1 điểm."],
      ["Nêu 3 điều cần lưu ý để sử dụng quạt điện an toàn.", "Ví dụ: đặt quạt nơi bằng phẳng, chắc chắn; không cho tay hay đồ vật vào lồng quạt; chọn tốc độ gió phù hợp; tắt quạt khi không dùng; quạt hỏng thì báo người lớn.", "Nêu đúng 3 điều thì được 1 điểm."],
      ["Em đang xem ti vi thì đến giờ học bài. Em sẽ làm gì?", "Em tắt ti vi bằng nút ON/OFF trên điều khiển rồi đi học bài. Em chỉ xem ti vi vừa đủ thời gian, xong việc học mới xem tiếp.", "Có ý tắt ti vi và đi học bài đúng giờ thì được 1 điểm."]
    ]
  }
];
