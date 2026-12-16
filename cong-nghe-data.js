// Công nghệ lớp 3 · Học kì 1 · Kết nối tri thức (Bài 1–5).
// Đề 1, Đề 2: đề ôn tập tự soạn (Muse) theo dạng 7 câu trắc nghiệm (7 điểm) + 3 câu tự luận (3 điểm).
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
  }
];
