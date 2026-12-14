(function () {
  'use strict';

  // Bo giai thich & goi y giang cho con (du 320 cau IOE lop 3)
  // Format: [giai thich chi tiet (why), cach bo me giang cho con (teachTip)]
  const G = {
    // ===== DẠNG 1: TRẮC NGHIỆM (MCQ) =====
    '1-1': [
      '“My cousin” là ngôi thứ ba số ít (1 người anh/chị/em họ), kết hợp với “every morning” (thói quen mỗi sáng) nên động từ chia ở hiện tại đơn là “has”.',
      'Bố mẹ hỏi con: “My cousin có mấy người?” → 1 người nên không dùng have mà phải dùng has (giống he/she).'
    ],
    '1-2': [
      'Sau số đếm “five” (5 quyển) danh từ phải ở dạng số nhiều. Từ “dictionary” tận cùng là phụ âm + y nên đổi y thành ies → “dictionaries”.',
      'Nhắc con mẹo nhớ: Danh từ đuôi y (như baby, cherry, dictionary) khi nhiều hơn 1 cái thì đổi y → ies.'
    ],
    '1-3': [
      '“Whose gloves are these?” hỏi găng tay của ai. Cuối câu “They are ___.” không có danh từ theo sau nên dùng đại từ sở hữu “mine” (của tôi), không dùng “my”.',
      'Bố mẹ phân biệt cho con: “my” luôn cần danh từ đi sau (my gloves), còn đứng một mình ở cuối câu thì dùng “mine”.'
    ],
    '1-4': [
      'Từ nối “but” diễn tả ý đối lập: Lucy biết trượt băng, nhưng bạn ấy KHÔNG biết cưỡi ngựa. Sau “can / can’t” động từ luôn giữ nguyên mẫu là “ride”.',
      'Cho con dịch nhanh 2 vế nối bằng “but” (nhưng): vế đầu “can skate” (biết), vế sau trái ngược là “can’t ride” (không biết).'
    ],
    '1-5': [
      'Câu có cấu trúc “___ A and B” (phòng âm nhạc VÀ phòng tin học). Chỉ giới từ “between” (ở giữa) đi cùng chữ “and” để chỉ vị trí giữa 2 nơi.',
      'Mẹo nhìn nhanh cho bé: Thấy “... A and B” khi nói về vị trí thì nhớ ngay cặp “between ... and ...” (ở giữa hai vật).'
    ],
    '1-6': [
      'Câu “It is cloudy and cool.” nói về thời tiết (nhiều mây và mát mẻ), nên câu hỏi đúng mẫu là “What is the weather like?”.',
      'Giúp con nhớ thuộc câu hỏi thời tiết: “What’s the weather like?” (không dùng How weather hay Where).'
    ],
    '1-7': [
      'Cuối câu có “now” (bây giờ → thì hiện tại tiếp diễn). Chủ ngữ “Sam and Ben” là 2 người (số nhiều) nên đi với “are making”.',
      'Hướng dẫn con tìm 2 manh mối: (1) chữ “now” → phải có be + V-ing; (2) có 2 bạn Sam và Ben → chọn “are”, loại “is”.'
    ],
    '1-8': [
      'Từ “orange” bắt đầu bằng nguyên âm o (phát âm là âm nguyên âm /ɒ/), và chỉ 1 quả cam nên dùng “an”.',
      'Cho con đọc 5 chữ cái “u, e, o, a, i” (nhớ là “Uể Oải”). Danh từ số ít đếm được bắt đầu bằng âm này dùng “an” (an orange).'
    ],
    '1-9': [
      '“Opposite of ...” hỏi từ trái nghĩa. “Noisy” nghĩa là ồn ào → từ trái nghĩa là “quiet” (yên tĩnh).',
      'Đố con dịch 4 từ: busy (bận rộn), bright (sáng sủa), strong (khỏe), quiet (yên lặng) để đối chiếu với “noisy” (ồn).'
    ],
    '1-10': [
      '“Same meaning” hỏi từ đồng nghĩa. “Begin” và “start” đều có nghĩa là “bắt đầu”. (Finish/stop là kết thúc, close là đóng lại).',
      'Giải thích câu hỏi: “same meaning” = nghĩa giống nhau; hai nút “Start” và “Begin” trong trò chơi đều nghĩa là bắt đầu.'
    ],
    '1-11': [
      '“Milk” (sữa) là danh từ không đếm được nên phải hỏi lượng bằng “How much”. (“How many” chỉ dùng với danh từ đếm được số nhiều).',
      'Hỏi con: “Con có đếm 1 sữa, 2 sữa được không?” Không đếm từng cái được nên phải chọn “How much”.'
    ],
    '1-12': [
      'Khi trong câu có ngày cụ thể trong tháng (“the twenty-third of August” – ngày 23 tháng 8), giới từ bắt buộc là “on”.',
      'Mẹo nhớ nhanh cho bé: Có THÁNG không có ngày → dùng “in”; có NGÀY (thứ hoặc ngày mùng mấy) → dùng “on”.'
    ],
    '1-13': [
      '“The children” là danh từ số nhiều bất quy tắc của “child” (những đứa trẻ), nên động từ ở hiện tại đơn giữ nguyên là “brush”.',
      'Lưu ý giúp con tránh bẫy: “children” tuy không có “s” ở cuối nhưng mang nghĩa số nhiều (“các bạn nhỏ”), không chia “brushes”.'
    ],
    '1-14': [
      '“Would you like some juice?” là lời mời lịch sự (“Bạn có muốn chút nước ép không?”). Cách nhận lời tự nhiên và đúng chuẩn là “Yes, please.”.',
      'Dạy con cặp phản xạ lịch sự: được mời “Would you like...?” → đồng ý nói “Yes, please.”, từ chối nói “No, thanks.”.'
    ],
    '1-15': [
      'Người chữa trị cho động vật bị ốm (“helps sick animals”) là bác sĩ thú y: “vet”. (pilot: phi công, baker: thợ làm bánh, dentist: nha sĩ).',
      'Gạch chân cụm “sick animals” (con vật bị ốm) để con nối ngay với nghề bác sĩ thú y “vet”.'
    ],
    '1-16': [
      'Ở hiện tại đơn, chủ ngữ “He” đi với trợ động từ phủ định “doesn’t”, và động từ chính theo sau phải trở về nguyên mẫu “like” (không thêm s).',
      'Nhắc con quy tắc “có s ở doesn’t rồi thì bỏ s ở like” → “He doesn’t like carrots.” là câu đúng duy nhất.'
    ],
    '1-17': [
      'Mia có 2 anh trai (tức cả nhà có 3 người con) và có mạo từ “the ___ child” chỉ so sánh nhất: nhỏ tuổi nhất là “the youngest”.',
      'Giải thích: từ 3 người trở lên và đứng sau chữ “the” phải dùng đuôi “-est” (youngest = trẻ/nhỏ nhất).'
    ],
    '1-18': [
      '8:15 là 8 giờ 15 phút (qua 8 giờ một phần tư đồng hồ), trong tiếng Anh nói là “a quarter past eight”. (“quarter to eight” là 7:45).',
      'Nhắc con phân biệt: “past” là giờ hơn (8:15 = a quarter past eight), “to” là giờ kém (a quarter to eight = 8 giờ kém 15).'
    ],
    '1-19': [
      'Em bé đang ngủ (“the baby is sleeping”) nên cần nói khẽ. Sau động từ “speak” cần một trạng từ chỉ cách thức: “quietly” (một cách nhỏ nhẹ).',
      'Hỏi con: “Em bé đang ngủ thì mình phải nói như thế nào?” → Nói khẽ (quietly), không thể nói to (loud) hay ồn ào (noisy).'
    ],
    '1-20': [
      '“If today is Thursday, tomorrow is ___” (Nếu hôm nay là thứ Năm thì ngày mai là thứ Sáu → “Friday”).',
      'Cho con nhẩm lại thứ tự các ngày trong tuần bắt đầu từ Thursday (thứ Năm) → ngay sau đó là Friday (thứ Sáu).'
    ],

    // ===== DẠNG 2: ĐIỀN TỪ VÀO CHỖ TRỐNG =====
    '2-1': [
      'Sống ở trong một ngôi làng nhỏ (“a small village”), dùng giới từ chỉ nơi chốn “in”.',
      'Nhắc con: sống tại thành phố, thị trấn hay ngôi làng (a village, a city) đều dùng giới từ “in”.'
    ],
    '2-2': [
      'Chú chó con đang trốn phía sau hoặc dưới gầm ghế sofa (“the sofa”), nên điền “behind” (đằng sau) hoặc “under” (bên dưới).',
      'Cho con tưởng tượng cảnh trốn tìm với chú cún: trốn sau ghế là “behind”, trốn dưới gầm ghế là “under”.'
    ],
    '2-3': [
      '“Cheese” (phô mai) là danh từ không đếm được, đi kèm cụm “There ___ some cheese” nên động từ to be phải chia số ít là “is”.',
      'Mẹo làm bài “There ___”: nhìn danh từ đứng sau “some”. Phô mai/nước/sữa không đếm từng cái → chọn “is”.'
    ],
    '2-4': [
      'Câu hỏi hiện tại đơn “How often ___ your sister practise...?” có chủ ngữ “your sister” (1 người chị/em gái) và động từ thường “practise” nên mượn trợ động từ “does”.',
      'Chỉ cho con: “your sister” = 1 người (giống she) và đã có động từ “practise” nên đầu câu hỏi dùng “does”.'
    ],
    '2-5': [
      'Cụm “Sunday mornings” có nhắc đến ngày thứ (Chủ nhật) nên điền giới từ “on”.',
      'Nhắc lại quy tắc vàng: cứ thấy tên THỨ (Monday, Sunday...) dù kèm “mornings” vẫn dùng “on”.'
    ],
    '2-6': [
      '“Những quyển vở xanh này là của tôi. Tôi đã mua chúng hôm qua.” Cuối vế đứng một mình thay cho “my notebooks” là “mine”.',
      'Cho con đọc cả câu sau “I bought them yesterday” (Tôi mua chúng) để suy ra chủ nhân là “của tôi” → “mine”.'
    ],
    '2-7': [
      'Hai vế có nghĩa đối lập: “Các cậu bé mệt rồi, NHƯNG vẫn đang chơi bóng rổ” → điền từ nối “but”.',
      'Hỏi con dịch 2 ý: mệt (tired) vs vẫn chơi tiếp (still playing) → ý ngược nhau nên dùng từ “nhưng” (but).'
    ],
    '2-8': [
      'Trong câu yêu cầu/nhờ vả lịch sự “Please give me ___ water” (Làm ơn cho tôi chút nước), dùng “some” trước danh từ không đếm được “water”.',
      'Nhắc con: câu xin hoặc mời dùng “some” (chứ không dùng “a/an” với nước vì nước không đếm 1, 2 được).'
    ],
    '2-9': [
      '“The film” (bộ phim) là danh từ số ít và động từ chính là “start” (bắt đầu), nên câu hỏi giờ dùng trợ động từ “does”.',
      'Cho con đếm: “the film” là 1 bộ phim (ít), có động từ “start” đi sau → điền “does”.'
    ],
    '2-10': [
      'Cấu trúc cố định “be good at + V-ing / danh từ” nghĩa là giỏi về việc gì đó → điền “at”.',
      'Cho con đọc to cụm từ quen thuộc: “good at” (giỏi về cái gì, ví dụ good at English, good at drawing).'
    ],
    '2-11': [
      'Cụm giới từ chỉ vị trí “next to” nghĩa là bên cạnh (Bảo tàng ở cạnh bưu điện) → điền “to”.',
      'Mẹo nhớ nhanh: thấy chữ “next” đứng trước chỗ trống để chỉ vị trí thì điền ngay “to” (next to = bên cạnh).'
    ],
    '2-12': [
      'Đi bằng phương tiện giao thông gì (bus, bike, car, train) luôn dùng giới từ “by” trước tên phương tiện không có a/the → “by bus”.',
      'Nhắc con: đi bằng xe buýt là “by bus”, bằng xe đạp là “by bike” (chỉ riêng đi bộ mới là “on foot”).'
    ],
    '2-13': [
      '“Có 12 tháng TRONG một năm” → dùng giới từ “in” (“in a year”).',
      'Cho con dịch sang tiếng Việt: “Có 12 tháng trong một năm” → chữ “trong” tương ứng là “in”.'
    ],
    '2-14': [
      '“Can you help me ___ this box?” (Bạn có thể giúp tôi khiêng chiếc hộp này / giúp với chiếc hộp này không?) → điền “carry” hoặc “with”.',
      'Hỏi con: “Giúp bạn làm gì với cái hộp nặng?” → “carry” (khiêng/mang) hoặc “with” (giúp về việc gì).'
    ],
    '2-15': [
      'Động từ “listen” luôn đi với giới từ “to” trước người/vật được nghe (“listening to their teacher” = đang lắng nghe cô giáo).',
      'Khắc sâu cho con cặp đôi không tách rời: “listen” luôn đi với “to” (listen to music, listen to the teacher).'
    ],
    '2-16': [
      'Vế đầu nói “Cá heo biết bơi” (can swim), nối bằng “but” (nhưng) nên vế sau là “không thể bay” → điền “cannot” hoặc “can’t”.',
      'Hỏi con: “Cá heo có bay được trên trời không?” → Không, đối lập với “can” là “cannot / can’t”.'
    ],
    '2-17': [
      '“Chúng ta mặc áo mưa KHI trời mưa” → từ nối chỉ thời điểm thích hợp nhất là “when”.',
      'Cho con đọc cả câu tiếng Việt để tự điền chữ còn thiếu: “Mình mặc áo mưa ___ trời mưa” → “khi” (when).'
    ],
    '2-18': [
      'Đây là câu so sánh hơn với tính từ dài (“more expensive ... the green one”), bắt buộc phải có chữ “than” (hơn).',
      'Mẹo nhìn phát ăn ngay: thấy “more + tính từ” ở phía trước để so 2 đồ vật thì chắc chắn điền “than”.'
    ],
    '2-19': [
      '“Tom bị sốt, vì vậy cậu ấy nên NẰM/Ở trên giường” → sau “should” (nên) cần động từ nguyên mẫu “stay” (stay in bed = ở yên trên giường nghỉ ngơi).',
      'Giải thích cụm quen thuộc khi ốm: “stay in bed” nghĩa là nằm nghỉ trên giường.'
    ],
    '2-20': [
      'Hỏi cân nặng với động từ “weigh” (nặng bao nhiêu) dùng cụm từ để hỏi “How much” (How much does the elephant weigh?).',
      'Phân biệt giúp con: hỏi cân nặng dùng “How much ... weigh?” (hoặc How heavy is...), không dùng How many.'
    ],

    // ===== DẠNG 3: ĐIỀN CHỮ CÁI THIẾU =====
    '3-1': [
      'Từ đầy đủ là “February” (Tháng Hai), chữ cái còn thiếu là “u”.',
      'Cho con đọc chậm theo âm “Feb-ru-a-ry” để tránh quên chữ “u” ở giữa (lỗi rất hay gặp khi thi IOE).'
    ],
    '3-2': [
      'Từ đầy đủ là “library” (thư viện), chữ cái còn thiếu là “i”.',
      'Nhắc con nhớ nghĩa thư viện (nơi mượn sách) và đánh vần to: L-I-B-R-A-R-Y.'
    ],
    '3-3': [
      'Từ đầy đủ là “vegetable” (rau củ), chữ cái còn thiếu là “t”.',
      'Gợi ý con tách 2 phần để nhớ viết đúng: “vege” + “table” (cái bàn) → không bị sót chữ “t”.'
    ],
    '3-4': [
      'Từ đầy đủ là “because” (bởi vì), chữ cái còn thiếu là “a”.',
      'Nhắc con đọc “be-cau-se” và viết nháp lại chữ “because” 2 lần để ghi nhớ chữ “a” đứng trước “u”.'
    ],
    '3-5': [
      'Từ đầy đủ là “favourite” (yêu thích), chữ cái còn thiếu là “o”.',
      'Chú ý chuẩn Anh-Anh trong IOE luôn viết “favourite” có cả cặp “o-u” (fav + our + ite).'
    ],
    '3-6': [
      'Từ đầy đủ là “knife” (con dao), chữ cái còn thiếu là “i”.',
      'Nhắc con đặc điểm hay gặp: chữ “k” đứng đầu từ “knife” bị câm nên chỉ nghe tiếng /naif/, thiếu chữ “i”.'
    ],
    '3-7': [
      'Từ đầy đủ là “window” (cửa sổ), chữ cái còn thiếu là “i”.',
      'Cho con nhìn tranh cửa sổ và đánh vần quen thuộc W-I-N-D-O-W.'
    ],
    '3-8': [
      'Từ đầy đủ là “beautiful” (xinh đẹp), chữ cái còn thiếu là “u”.',
      'Mẹo nhớ cụm 3 nguyên âm “e-a-u” trong “beautiful”: đọc là “b-e-a-u-tiful” rất dễ nhớ.'
    ],
    '3-9': [
      'Từ đầy đủ là “difficult” (khó khăn), chữ cái còn thiếu là “i”.',
      'Nhắc con: “difficult” có hai chữ “f” và hai chữ “i” (dif-fi-cult).'
    ],
    '3-10': [
      'Từ đầy đủ là “morning” (buổi sáng), chữ cái còn thiếu là “i”.',
      'Quen thuộc từ câu chào “Good morning” → cho con kiểm tra lại đuôi “-ing”.'
    ],
    '3-11': [
      'Từ đầy đủ là “chicken” (con gà / thịt gà), chữ cái còn thiếu là “i”.',
      'Tách cho con 2 âm “chi-cken” để điền nhanh chữ “i”.'
    ],
    '3-12': [
      'Từ đầy đủ là “thirsty” (khát nước), chữ cái còn thiếu là “i”.',
      'Phân biệt nhẹ cho con: “hungry” là đói, “thirsty” là khát (bắt đầu bằng “thir-” giống số 13 thirteen).'
    ],
    '3-13': [
      'Từ đầy đủ là “hospital” (bệnh viện), chữ cái còn thiếu là “o”.',
      'Đọc tách âm “hos-pi-tal” để con nhớ ngay chữ “o” sau chữ “h”.'
    ],
    '3-14': [
      'Từ đầy đủ là “countryside” (vùng nông thôn/quê), chữ cái còn thiếu là “o”.',
      'Tách thành “country” (đất nước/quê) + “side” (bên cạnh) để con dễ viết chính xác.'
    ],
    '3-15': [
      'Từ đầy đủ là “picture” (bức tranh), chữ cái còn thiếu là “i”.',
      'Cho con đọc to “pic-ture” (có chữ “i” đứng đầu âm “pic”).'
    ],
    '3-16': [
      'Từ đầy đủ là “sandwich” (bánh mì kẹp), chữ cái còn thiếu là “a”.',
      'Tách cho con thành “sand” (cát) + “wich” → dễ nhớ ngay chữ “a” ở đầu.'
    ],
    '3-17': [
      'Từ đầy đủ là “weather” (thời tiết), chữ cái còn thiếu là “a”.',
      'Nhắc con cụm “ea” trong “weather” phát âm như chữ /e/, nên rất dễ thiếu chữ “a”.'
    ],
    '3-18': [
      'Từ đầy đủ là “question” (câu hỏi), chữ cái còn thiếu là “e”.',
      'Đọc rõ từng chữ “qu-es-tion” để con không quên chữ “e” sau cặp “qu”.'
    ],
    '3-19': [
      'Từ đầy đủ là “computer” (máy tính), chữ cái còn thiếu là “u”.',
      'Tách thành “com” + “pu” + “ter” để con tự đánh vần lại.'
    ],
    '3-20': [
      'Từ đầy đủ là “friendly” (thân thiện), chữ cái còn thiếu là “i”.',
      'Cho con nhớ từ gốc “friend” (bạn bè, có cặp i-e) rồi mới thêm đuôi “-ly” thành “friendly”.'
    ],

    // ===== DẠNG 4: SẮP XẾP CHỮ CÁI =====
    '4-1': ['Sắp xếp r-e-h-t-e-a-w thành “weather” (thời tiết).', 'Gợi ý con tìm nhóm “th” và “er” cuối từ, ghép dần w-e-a-t-h-e-r.'],
    '4-2': ['Sắp xếp a-r-b-r-i-l-y thành “library” (thư viện).', 'Nhắc con âm đầu “li-” rồi tới “bra-ry” → library.'],
    '4-3': ['Sắp xếp t-a-k-e-r-m thành “market” (chợ).', 'Cho con tách “mar” + “ket” để ghép 6 chữ cái đủ không sót.'],
    '4-4': ['Sắp xếp r-u-h-s-d-a-y-t thành “thursday” (thứ Năm).', 'Tách đuôi quen thuộc “-day” ra trước, 5 chữ còn lại ghép thành “thurs” → Thursday.'],
    '4-5': ['Sắp xếp t-i-q-u-e thành “quiet” (yên tĩnh).', 'Nhắc con quy tắc tiếng Anh: chữ “q” luôn đứng cạnh chữ “u” → “qu-iet”.'],
    '4-6': ['Sắp xếp n-k-i-t-h thành “think” (suy nghĩ).', 'Bắt đầu bằng cặp “th-” cộng thêm “ink” (giống mực) thành “think”.'],
    '4-7': ['Sắp xếp s-o-r-c-a-s thành “across” (băng qua, bên kia).', 'Gồm “a” + “cross” (hai chữ s ở cuối) → across.'],
    '4-8': ['Sắp xếp y-r-o-t-s thành “story” (câu chuyện).', 'Chỉ có 5 chữ: ghép âm đầu “st-” + “ory” thành story.'],
    '4-9': ['Sắp xếp n-g-e-r-a-o thành “orange” (quả cam / màu cam).', 'Bắt đầu bằng “or-” + “ange” → orange.'],
    '4-10': ['Sắp xếp d-e-n-r-i-f thành “friend” (bạn bè).', 'Ghép cặp “fr-” + “i-e” + “nd” → friend.'],
    '4-11': ['Sắp xếp o-r-m-r-t-o-o-w thành “tomorrow” (ngày mai).', 'Mẹo nhớ từ dài 8 chữ: “to” + “mor” + “row” (có 2 chữ r và 3 chữ o).'],
    '4-12': ['Sắp xếp e-n-i-c-i-d-e-m thành “medicine” (thuốc).', 'Tách thành 3 nhịp “me-di-cine” để con ghép chính xác.'],
    '4-13': ['Sắp xếp i-f-f-d-e-r-e-n-t thành “different” (khác nhau).', 'Tìm ngay cặp hai chữ “ff” ở gần đầu: “dif-fer-ent”.'],
    '4-14': ['Sắp xếp n-u-o-c-t-r-y thành “country” (đất nước / vùng quê).', 'Ghép “coun” + “try” thành “country”.'],
    '4-15': ['Sắp xếp e-r-a-s-w-n thành “answer” (câu trả lời / trả lời).', 'Bắt đầu bằng “an-” + “swer” (chữ w bị câm khi đọc).'],
    '4-16': ['Sắp xếp t-r-o-c-d-o thành “doctor” (bác sĩ).', 'Ghép quen thuộc “doc-tor” với 2 chữ “o”.'],
    '4-17': ['Sắp xếp n-t-i-e-r-w thành “winter” (mùa đông).', 'Ghép “win” + “ter” thành “winter”.'],
    '4-18': ['Sắp xếp l-y-m-a-f-i thành “family” (gia đình).', 'Tách 3 tiếng “fa-mi-ly” để con tự xếp nhanh.'],
    '4-19': ['Sắp xếp s-e-m-o-t-i-m-e-s thành “sometimes” (thỉnh thoảng).', 'Tách đôi thành hai từ ngắn: “some” + “times” → sometimes.'],
    '4-20': ['Sắp xếp i-x-c-e-t-e-d thành “excited” (hào hứng, phấn khởi).', 'Bắt đầu bằng “ex-” + “cited” (đuôi -ed) → excited.'],

    // ===== DẠNG 5: CHỌN TỪ KHÁC LOẠI =====
    '5-1': [
      'cucumber (dưa chuột), cabbage (bắp cải), carrot (cà rốt) đều là RAU CỦ; còn “lemon” (quả chanh) là TRÁI CÂY vị chua.',
      'Cho con dịch tên 4 loại thực phẩm để phân biệt nhóm rau (vegetables) với quả chanh (lemon).'
    ],
    '5-2': [
      'uncle (chú/bác), aunt (cô/dì), cousin (anh chị em họ) đều là NGƯỜI THÂN HỌ HÀNG; còn “neighbour” là hàng xóm.',
      'Hỏi con: “Ai không phải người trong gia đình/họ hàng mình?” → Người hàng xóm (neighbour).'
    ],
    '5-3': [
      'Monday (thứ Hai), Friday (thứ Sáu), Sunday (Chủ nhật) là CÁC NGÀY TRONG TUẦN; còn “April” là THÁNG TƯ.',
      'Mẹo nhanh cho con: 3 từ chỉ thứ (week days), 1 từ chỉ tháng (month).'
    ],
    '5-4': [
      'hospital (bệnh viện), chemist’s (hiệu thuốc), clinic (phòng khám) đều là ĐỊA ĐIỂM Y TẾ; còn “headache” là BỆNH/CƠN ĐAU ĐẦU.',
      'Cho con phân loại: nơi để đi tới khám/mua thuốc vs triệu chứng đau đầu (headache).'
    ],
    '5-5': [
      'slowly (chậm chạp), carefully (cẩn thận), quietly (yên lặng) đều là TRẠNG TỪ chỉ cách thức; còn “friendly” tuy có đuôi -ly nhưng là TÍNH TỪ (thân thiện).',
      'Lưu ý bẫy kinh điển lớp 3 cho con: không phải từ nào đuôi “-ly” cũng cùng loại! “Friendly” miêu tả tính cách con người (tính từ).'
    ],
    '5-6': [
      'river (sông), mountain (núi), forest (rừng) đều thuộc THIÊN NHIÊN; còn “traffic” là giao thông đường phố.',
      'Đặt câu hỏi gợi ý: “Khi đi dã ngoại vào thiên nhiên con thấy gì? Cái gì thuộc đường phố?” → traffic.'
    ],
    '5-7': [
      'spoon (thìa), plate (đĩa), bowl (bát) đều là ĐỒ DÙNG ĂN UỐNG TRONG BẾP; còn “pillow” là cái gối ở phòng ngủ.',
      'Cho con tìm 3 đồ ở bàn ăn và 1 đồ nằm trên giường ngủ (pillow).'
    ],
    '5-8': [
      'pilot (phi công), airport (sân bay), plane (máy bay) đều thuộc CHỦ ĐỀ HÀNG KHÔNG; còn “farmer” là bác nông dân (ở nông trại).',
      'Nối chuỗi chủ đề cho bé: máy bay (plane) + sân bay (airport) + phi công (pilot) khác hẳn bác nông dân (farmer).'
    ],
    '5-9': [
      'rainy (có mưa), windy (có gió), cloudy (có mây) đều là TÍNH TỪ TẢ THỜI TIẾT; còn “rabbit” là con thỏ.',
      'Quá dễ nhận ra khi đọc nghĩa: 3 từ tả trời (mưa, gió, mây) với 1 con vật (con thỏ).'
    ],
    '5-10': [
      'reading (đọc sách), drawing (vẽ), cycling (đạp xe) đều là HOẠT ĐỘNG SỞ THÍCH; còn “interesting” là tính từ (thú vị).',
      'Cả 4 từ đều kết thúc bằng “-ing”, nhưng 3 từ là việc làm (đọc, vẽ, đạp xe) còn “interesting” chỉ tính chất thú vị.'
    ],
    '5-11': [
      'eleven (11), thirteen (13), nineteen (19) là SỐ ĐẾM; còn “twelfth” (thứ mười hai, có -th) là SỐ THỨ TỰ.',
      'Mẹo cho bé: đếm 11, 13, 19 là số lượng bình thường, còn chữ có “-th” ở cuối như “twelfth” chỉ xếp hạng/ngày.'
    ],
    '5-12': [
      'behind (đằng sau), between (ở giữa), under (bên dưới) là GIỚI TỪ CHỈ VỊ TRÍ ĐỨNG YÊN; còn “across” mang nghĩa chuyển động BĂNG QUA (đường/cầu).',
      'Cho con làm động tác minh họa: đứng yên đằng sau/giữa/dưới vs bước băng qua đường (across).'
    ],
    '5-13': [
      'mine (của tôi), ours (của chúng tôi), yours (của bạn) là ĐẠI TỪ SỞ HỮU đứng một mình; còn “their” (của họ) là TÍNH TỪ SỞ HỮU phải có danh từ đi sau (đại từ tương ứng là theirs).',
      'Mẹo nhìn đuôi chữ: mine, ours, yours đứng cuối câu được, còn “their” không có chữ “s” nên bắt buộc đi trước danh từ.'
    ],
    '5-14': [
      'wake up (thức dậy), have lunch (ăn trưa), go home (về nhà) đều là CỤM ĐỘNG TỪ CHỈ HOẠT ĐỘNG HẰNG NGÀY; còn “yesterday” (hôm qua) là từ chỉ thời gian.',
      'Cho con đối chiếu: 3 cụm từ chỉ việc con làm trong ngày vs 1 từ chỉ ngày hôm qua.'
    ],
    '5-15': [
      'parrot (vẹt), rabbit (thỏ), kitten (mèo con) thường được nuôi làm THÚ CƯNG TRONG NHÀ; còn “penguin” (chim cánh cụt) là động vật hoang dã ở vùng băng tuyết/sở thú.',
      'Hỏi con: “Con vật nào người ta không nuôi làm thú cưng trong nhà?” → chim cánh cụt (penguin).'
    ],
    '5-16': [
      'careful (cẩn thận), helpful (hay giúp đỡ), beautiful (xinh đẹp) là TÍNH TỪ (đuôi -ful); còn “quickly” (nhanh nhẹn, đuôi -ly) là TRẠNG TỪ.',
      'Gợi ý con nhìn đuôi từ: 3 từ kết thúc bằng “-ful” tả tính chất, 1 từ kết thúc bằng “-ly” tả cách làm.'
    ],
    '5-17': [
      'shirt (áo sơ mi), dress (váy), shorts (quần đùi) đều là QUẦN ÁO MẶC CHÍNH; còn “scarf” (khăn quàng cổ) là PHỤ KIỆN.',
      'Hỏi con: “Cái nào quàng ở cổ chứ không phải quần/áo?” → khăn quàng (scarf).'
    ],
    '5-18': [
      'museum (bảo tàng), stadium (sân vận động), bakery (tiệm bánh) đều là ĐỊA ĐIỂM; còn “teacher” (giáo viên) là NGHỀ NGHIỆP / CON NGƯỜI.',
      'Phân nhóm rõ ràng cho bé: 3 nơi chốn để đi đến vs 1 người làm nghề dạy học.'
    ],
    '5-19': [
      'always (luôn luôn), usually (thường xuyên), often (thường) đều là TRẠNG TỪ CHỈ TẦN SUẤT (mức độ lặp lại); còn “early” là TÍNH/TRẠNG TỪ CHỈ GIỜ SỚM.',
      'Giúp con dịch: luôn luôn – thường xuyên – hay làm đều trả lời câu hỏi “Bao lâu một lần?”, còn “early” nghĩa là sớm.'
    ],
    '5-20': [
      'circle (hình tròn), triangle (hình tam giác), rectangle (hình chữ nhật) là HÌNH HỌC; còn “purple” là MÀU TÍM.',
      'Quá trực quan cho bé lớp 3: 3 hình vẽ (tròn, tam giác, chữ nhật) vs 1 màu sắc (tím).'
    ],

    // ===== DẠNG 6: NỐI TỪ VỚI ĐỊNH NGHĨA =====
    '6-1': ['“pharmacist” là dược sĩ → nối F: người bào chế/bán thuốc (prepares medicine).', 'Nhắc con gốc “pharma” gắn với hiệu thuốc/dược phẩm → prepares medicine.'],
    '6-2': ['“compass” là la bàn → nối C: dụng cụ chỉ phương hướng (shows direction).', 'Giải thích nghĩa: đi rừng cần “compass” (la bàn) để biết hướng Đông Tây Nam Bắc (direction).'],
    '6-3': ['“nephew” là cháu trai (con của anh/chị/em mình) → nối G: a brother’s or sister’s son.', 'Phân biệt cho con: cháu trai là nephew (son), cháu gái là niece.'],
    '6-4': ['“waterfall” là thác nước → nối M: dòng nước lớn đổ từ trên cao xuống (water falling from a high place).', 'Tách 2 từ ghép cực dễ: “water” (nước) + “fall” (rơi xuống) = thác nước!'],
    '6-5': ['“teaspoon” là thìa nhỏ pha trà → nối N: chiếc thìa nhỏ dùng cho trà hoặc đường.', 'Tách từ ghép: “tea” (trà) + “spoon” (cái thìa) = small spoon used for tea.'],
    '6-6': ['“helmet” là mũ bảo hiểm → nối O: chiếc mũ cứng bảo vệ đầu (protects your head).', 'Cho con tìm từ khóa “head” (cái đầu) trong định nghĩa để chọn đúng mũ bảo hiểm.'],
    '6-7': ['“dentist” là nha sĩ → nối B: người kiểm tra và chữa răng (checks and fixes teeth).', 'Nối từ khóa “teeth” (răng) với bác sĩ răng “dentist”.'],
    '6-8': ['“calendar” là tờ lịch → nối P: bảng liệt kê ngày, tuần và tháng (days, weeks, and months).', 'Nhắc con trên bàn học hay treo tường có “calendar” ghi ngày tháng.'],
    '6-9': ['“kangaroo” là chuột túi → nối Q: loài vật lớn ở Úc biết nhảy (Australian animal that jumps).', 'Từ khóa rõ nhất: “Australian” (nước Úc) và “jumps” (nhảy bật).'],
    '6-10': ['“balcony” là ban công → nối R: khoảng sân ngoài gắn ở tầng trên (platform attached to an upper floor).', 'Tìm chữ “upper floor” (tầng trên) là nhận ngay ban công (balcony).'],
    '6-11': ['“whisper” là nói thì thầm → nối J: nói rất khẽ (speak very softly).', 'Tập cho con thì thầm chữ “whisper” để nhớ luôn nghĩa nói khẽ.'],
    '6-12': ['“journey” là chuyến đi → nối A: chuyến đi từ nơi này sang nơi khác (trip from one place to another).', 'Từ đồng nghĩa gợi nhớ là “trip” (chuyến đi).'],
    '6-13': ['“recycle” là tái chế → nối S: xử lý đồ đã dùng để dùng lại (used again).', 'Nhắc con tiền tố “re-” nghĩa là làm lại (“used again”).'],
    '6-14': ['“temperature” là nhiệt độ → nối T: mức độ nóng hay lạnh (how hot or cold something is).', 'Bắt từ khóa “hot or cold” (nóng hay lạnh) để chọn ngay temperature.'],
    '6-15': ['“island” là hòn đảo → nối D: nơi được nước bao quanh (surrounded by water).', 'Lưu ý cách đọc cho con: chữ “s” trong “island” không phát âm (/ˈaɪ.lənd/).'],
    '6-16': ['“hungry” là đói bụng → nối E: cần thức ăn (needing food).', 'Từ quen thuộc nhất: khi đói thì “needing food”.'],
    '6-17': ['“rectangle” là hình chữ nhật → nối K: hình 4 cạnh có 4 góc vuông (four-sided shape with four right angles).', 'Học Toán kết hợp Tiếng Anh: hình 4 cạnh, 4 góc vuông là rectangle.'],
    '6-18': ['“station” là nhà ga / trạm xe → nối H: nơi tàu hỏa dừng lại (where trains stop).', 'Nhớ cụm “train station” (ga tàu) để nối ngay “where trains stop”.'],
    '6-19': ['“borrow” là mượn → nối I: dùng tạm thứ gì rồi trả lại sau (return it later).', 'Phân biệt nhanh: mượn rồi “return it later” (trả lại sau) là borrow.'],
    '6-20': ['“invitation” là thiệp mời → nối L: tấm thiệp mời ai đó đến sự kiện (asking someone to come to an event).', 'Gắn với từ “invite” (mời) và thiệp mời sinh nhật (birthday invitation).'],

    // ===== DẠNG 7: SẮP XẾP TỪ THÀNH CÂU =====
    '7-1': ['Câu trần thuật hiện tại đơn: “Henry usually walks to school.” (Henry thường đi bộ đến trường). Trạng từ “usually” đứng trước động từ “walks”.', 'Hỏi con ai làm (Henry) → tần suất (usually) → làm gì (walks to school).'],
    '7-2': ['Câu hỏi thì hiện tại tiếp diễn: “What are you looking for?” (Bạn đang tìm gì thế?). Cụm “look for” (tìm kiếm) giữ nguyên ở cuối.', 'Nhắc con cụm cố định: “look for” luôn đi liền nhau ở cuối câu hỏi What.'],
    '7-3': ['Câu so sánh hơn về cân nặng: “The elephant is heavier than the horse.” (Voi nặng hơn ngựa).', 'Cho con suy luận thực tế: con voi nặng hơn con ngựa nên “The elephant” đứng đầu.'],
    '7-4': ['Câu hỏi quá khứ đơn: “Where did your family go yesterday?” (Hôm qua gia đình bạn đã đi đâu?).', 'Mẫu câu hỏi quá khứ: Từ hỏi (Where) + did + chủ ngữ (your family) + V nguyên mẫu (go) + yesterday.'],
    '7-5': ['Câu hỏi hoặc khẳng định có “Is there / There is a bakery near here?” (Có tiệm bánh nào gần đây không?).', 'Mẹo ghép: “a bakery” (tiệm bánh) + “near here” (gần đây) đi liền nhau ở cuối.'],
    '7-6': ['Câu lời khuyên với “should”: “You should drink more water.” (Bạn nên uống nhiều nước hơn).', 'Cho con nhớ trật tự: Chủ ngữ + should + động từ nguyên mẫu (drink).'],
    '7-7': ['Câu hỏi số lượng quá khứ: “How many books did she borrow?” (Cô ấy đã mượn bao nhiêu quyển sách?).', 'Cụm hỏi luôn dính nhau ở đầu câu: “How many + danh từ số nhiều (books)” rồi mới đến did + she + borrow.'],
    '7-8': ['Câu thông báo giờ xe chạy: “The bus arrives at ten past nine.” (Xe buýt đến lúc 9 giờ 10 phút).', 'Nhắc con cách nói giờ phút: số phút “ten” + “past” + số giờ “nine”.'],
    '7-9': ['Câu hỏi dự báo thời tiết tương lai: “What will the weather be like tomorrow?” (Thời tiết ngày mai sẽ thế nào?).', 'Ghép từ mẫu quen thuộc: “What is the weather like?” nhưng đổi sang tương lai với “will ... be like”.'],
    '7-10': ['“Our teacher is never late for class.” (Cô giáo của chúng tôi không bao giờ đi học muộn).', 'Lưu ý vị trí “never”: đứng SAU động từ to be “is” (khác với động từ thường).'],
    '7-11': ['“There are some grapes on the table.” (Có vài chùm nho ở trên bàn).', 'Nhắc con mẫu “There are some + đồ vật + nơi chốn (on the table)”.'],
    '7-12': ['“Which is your favourite subject?” (Môn học yêu thích của bạn là môn nào?). Hoặc “Which subject is your favourite?”.', 'Cả 2 cách đều hợp lệ; cho con ghép cụm “your favourite subject” trước khi hoàn thành câu.'],
    '7-13': ['“Dolphins can swim very fast.” (Cá heo có thể bơi rất nhanh).', 'Trật tự chuẩn: Chủ ngữ (Dolphins) + can + V (swim) + mức độ (very fast).'],
    '7-14': ['“How often do you visit your grandparents?” (Bạn có thường đi thăm ông bà không?).', 'Cụm hỏi tần suất “How often” đứng đầu → do + you + visit + your grandparents.'],
    '7-15': ['“We stayed at home because it was raining.” (Chúng tôi ở nhà vì trời đang mưa).', 'Chia 2 vế nối bằng “because”: kết quả (stayed at home) + because + lý do (it was raining).'],
    '7-16': ['“The bank is opposite the library.” (Ngân hàng đối diện thư viện).', 'Mẹo ghép: [Nơi A] + is opposite + [Nơi B].'],
    '7-17': ['“The girl is wearing a striped shirt.” (Cô gái đang mặc chiếc áo kẻ sọc).', 'Lưu ý “a striped shirt” (tính từ đứng trước danh từ) nằm gọn ở cuối câu.'],
    '7-18': ['“What would you like for breakfast?” (Bạn muốn ăn gì cho bữa sáng?).', 'Cho con ghép theo câu mời lịch sự rất quen: “What would you like” + “for breakfast?”.'],
    '7-19': ['“You must look before crossing the road.” (Bạn phải quan sát trước khi sang đường).', 'Sau “must” dùng “look”, rồi mới nối vế nhắc an toàn “before crossing the road”.'],
    '7-20': ['“My mother made a chocolate birthday cake.” (Mẹ tôi làm một chiếc bánh sinh nhật vị sô-cô-la).', 'Ai làm (My mother) + làm gì (made) + cái gì (a chocolate birthday cake).'],

    // ===== DẠNG 8: CHỌN CÂU ĐÚNG =====
    '8-1': ['Câu hỏi “Where do you live?” bắt buộc kết thúc bằng dấu hỏi chấm (?) và viết hoa đầu câu.', 'Chỉ con xem dấu câu ở cuối: câu hỏi phải dùng “?”, loại câu dùng dấu chấm “.” hoặc viết thường chữ “where”.'],
    '8-2': ['“These” (những ... này) đi với danh từ số nhiều “children” và động từ “are playing”.', 'Loại trừ cùng con: “child” là 1 đứa trẻ không đi với These; “children” nhiều nên dùng are, bỏ is.'],
    '8-3': ['Trạng từ tần suất “always” đứng TRƯỚC động từ thường “brushes”: “She always brushes her teeth.”.', 'Nhắc con: “always” luôn chen vào giữa Chủ ngữ và Động từ thường (She always brushes).'],
    '8-4': ['“Sugar” (đường) không đếm được nên dùng “isn’t”, và câu phủ định dùng “any” (không dùng “some”).', 'Ghi nhớ nhanh 2 quy tắc: đường không đếm được → “isn’t”; câu có “not” → đi với “any”.'],
    '8-5': ['“Apples” đếm được số nhiều nên phải hỏi “How many apples do you need?”.', 'Bắt lỗi 2 câu sai: dùng “much” với táo hoặc thiếu chữ “s” ở “apples”.'],
    '8-6': ['“Tall” là tính từ ngắn nên so sánh hơn thêm đuôi “-er” thành “taller than”, không thêm “more”.', 'Nhắc con: 1 âm tiết như tall, short, big dùng đuôi -er (taller), không dùng more tall.'],
    '8-7': ['Câu hỏi với “Can” đảo Can lên đầu và động từ chính “play” giữ nguyên: “Can your sister play chess?”.', 'Nhắc con sau Can tuyệt đối không thêm “s” vào play và không dùng trợ động từ Does.'],
    '8-8': ['Có chữ “now” → hiện tại tiếp diễn; “The children” là số nhiều → “are having a picnic now.”.', 'Phát hiện 2 điều: có “now” (phải có -ing) và children là số nhiều (chọn are).'],
    '8-9': ['Có “last Sunday” (Chủ nhật tuần trước → quá khứ) nên chủ ngữ “He” đi với “was”.', 'Dịch “last Sunday” = tuần trước (đã qua rồi), với “He” thì dùng “was”, bỏ “is” và “were”.'],
    '8-10': ['“Bowl” bắt đầu bằng phụ âm /b/ và cần chữ “of” nối với “soup”: “I’d like a bowl of soup.”.', 'Cho con đọc cả cụm “a bowl of soup” (một bát súp), sửa thói quen thiếu chữ “of”.'],
    '8-11': ['Cụm giới từ chuẩn là “next to” (không được thiếu “to”) và phải có động từ “is”: “The cinema is next to the supermarket.”.', 'Kiểm tra đủ 2 bộ phận câu cùng con: động từ “is” và cặp từ “next to”.'],
    '8-12': ['Hỏi ngoại hình dùng câu: “What does she look like?” (Cô ấy trông như thế nào?).', 'Phân biệt cho con: “What does she look like?” (hỏi vẻ ngoài) hay bị nhầm sang How hoặc thiếu does.'],
    '8-13': ['Sau “mustn’t” (không được phép) dùng động từ nguyên mẫu trực tiếp (không có “to” và không mượn don’t): “We mustn’t run in the corridor.”.', 'Nhắc con quy tắc chung của can/must/mustn’t: đi thẳng vào động từ nguyên mẫu, cấm dùng “to run”.'],
    '8-14': ['Câu đúng phải khớp số lượng hai vế: “My favourite animals” (số nhiều) đi với “are pandas”.', 'Cho con kiểm tra sự hòa hợp: “animals” có s → “are” và “pandas” có s.'],
    '8-15': ['Cấu trúc tốn thời gian chuẩn là “It takes [tân ngữ] + [thời gian] + to + V”: “It takes me fifteen minutes to walk there.”.', 'Chú ý hai điểm: dùng “me” (không dùng “I”) và “to walk” (nguyên mẫu).'],
    '8-16': ['Câu hỏi quá khứ có “did” đứng trước chủ ngữ, động từ chính trở về nguyên mẫu “buy”: “What did you buy?”.', 'Nhắc con bẫy quen thuộc: đã có “did” rồi thì động từ giữ nguyên là “buy”, không chia “bought”.'],
    '8-17': ['Dự định tương lai gần có cấu trúc đủ “be going to + V”: “They are going to visit Da Nang.”.', 'Kiểm tra cùng con đủ 3 mảnh: are + going + to visit.'],
    '8-18': ['Câu xin phép lịch sự: “May I borrow your ruler?” (Mình mượn thước kẻ của bạn được không?).', 'Sau “May I” động từ giữ nguyên dạng “borrow”, không thêm -ing.'],
    '8-19': ['“People” luôn là danh từ số nhiều nên đi với “were a lot of people” (không dùng was hay much).', 'Nhấn mạnh chữ “people” nghĩa là nhiều người → phải chọn “were”.'],
    '8-20': ['Cấu trúc “Neither + danh từ số ít + động từ chia số ít”: “Neither answer is correct.” (Không đáp án nào đúng).', 'Giải thích nghĩa: “Neither” chỉ từng phương án một (không cái nào) nên động từ chia số ít “is”.'],

    // ===== DẠNG 9: TÌM & SỬA LỖI SAI =====
    '9-1': ['Chủ ngữ “My sister” là 1 người (ngôi thứ ba số ít) nên “have” phải sửa thành “has”.', 'Hỏi con: “Chị gái là 1 người hay nhiều người?” → 1 người nên đổi have → has.'],
    '9-2': ['“Orange” bắt đầu bằng nguyên âm o, nên mạo từ “a” đứng trước là sai và phải sửa thành “an”.', 'Cho con tìm chữ “a orange” nghe vướng miệng → đổi ngay “a” thành “an”.'],
    '9-3': ['Sau động từ khuyết thiếu “can” động từ luôn nguyên mẫu, không chia s → sửa “sings” thành “sing”.', 'Nhắc con: “can” giống chiếc khiên bảo vệ động từ giữ nguyên dạng, bỏ chữ s ở “sings”.'],
    '9-4': ['“Your grandparents” (ông bà) là số nhiều (2 người), nên trợ động từ “does” phải sửa thành “do”.', 'Chỉ con đếm số người ở “grandparents” (có s = ông bà) → phải chọn “do”.'],
    '9-5': ['“Between” chỉ dùng khi có HAI vật trở lên. Với 1 cái bàn (“the table”), sửa thành “under / on / behind”.', 'Cho con kiểm tra sau chỗ sai chỉ có 1 cái bàn → không thể “ở giữa” được.'],
    '9-6': ['Có “are” và “now” (hiện tại tiếp diễn) nên “play” phải thêm -ing sửa thành “playing”.', 'Nhắc công thức đang làm: “are + V-ing” → thiếu đuôi -ing ở “play”.'],
    '9-7': ['Đã có trợ động từ “doesn’t” thì động từ chính không thêm s → sửa “likes” thành “like”.', 'Nhắc lại khẩu quyết cho con: thấy “doesn’t” là vứt ngay chữ “s” ở động từ sau!'],
    '9-8': ['“Pencils” (bút chì) đếm được số nhiều nên không dùng “much” → sửa “much” thành “many”.', 'Hỏi con: “Bút chì có đếm 1, 2, 3 cây được không?” → Có, nên dùng “How many”.'],
    '9-9': ['Hành động đi thủy cung hôm qua (“yesterday”) chia thẳng quá khứ đơn của “go” là “went” (không ghép “was go”).', 'Giải thích: không bao giờ ghép “was” với động từ nguyên mẫu “go”; quá khứ của go là went.'],
    '9-10': ['“Shoes” (đôi giày) là số nhiều đi với “are”, nên “This” phải sửa thành “These”.', 'Chỉ con chữ “shoes are” ở phía sau → đổi “This” (1 chiếc) thành “These” (nhiều).'],
    '9-11': ['“May 12th” có ngày cụ thể (12 tháng 5), nên không dùng “in” mà phải sửa thành “on”.', 'Nhắc quy tắc: có ngày mùng (12th) là phải chọn giới từ “on”.'],
    '9-12': ['“Tall” là tính từ ngắn (1 âm tiết), so sánh hơn phải là “taller”, không viết “more tall”.', 'Cho con sửa cụm “more tall” nghe lạ tai thành từ đúng “taller”.'],
    '9-13': ['“Some children” là danh từ số nhiều nên “is” sai, phải sửa thành “are”.', 'Nhắc con nhớ ngoại lệ quan trọng: “children” là nhiều bạn nhỏ → đi với “are”.'],
    '9-14': ['Động từ “listen” khi có người nghe theo sau bắt buộc phải có “to” → sửa “listen” thành “listen to”.', 'Cho con đọc thuộc lòng “listen to your teacher”.'],
    '9-15': ['Câu hỏi đã mượn trợ động từ “does”, nên “opens” bỏ s sửa về “open”.', 'Bật ra quy tắc ngay khi thấy “does”: động từ theo sau luôn nguyên mẫu không s!'],
    '9-16': ['Sau “must” dùng trực tiếp động từ nguyên mẫu không “to” → sửa “to wear” thành “wear”.', 'Khác với “want to”, sau “must” bỏ chữ “to” đi thẳng tới “wear”.'],
    '9-17': ['Chủ ngữ “Her favourite subject” (1 môn học, không có s) là số ít nên “are” phải sửa thành “is”.', 'Cho con xem chữ “subject” không có s và chỉ có Science (1 môn) → dùng “is”.'],
    '9-18': ['Câu khẳng định (“I have got...”) dùng “some” chứ không dùng “any” → sửa “any” thành “some”.', 'Phân biệt cho con: “some” cho câu khẳng định, “any” cho câu phủ định (not) hoặc câu hỏi.'],
    '9-19': ['Sau phủ định quá khứ “didn’t”, động từ trả về nguyên mẫu không thêm -ed → sửa “visited” thành “visit”.', 'Tương tự doesn’t ở hiện tại: đã có “didn’t” thì bỏ đuôi “-ed” ở động từ sau!'],
    '9-20': ['Để hỏi quyển sách trên bàn là CỦA AI (“___ book”), dùng từ hỏi sở hữu “Whose” (không dùng Who).', 'Dạy con phân biệt: “Who” = Ai, còn đứng trước đồ vật để hỏi “của ai” = “Whose”.'],

    // ===== DẠNG 10: HOÀN THÀNH HỘI THOẠI =====
    '10-1': ['A hỏi đường tới sân vận động (“show me the way to the stadium”) → B chỉ đường: đi thẳng rồi rẽ trái ở đèn giao thông.', 'Giúp con bắt từ khóa “the way” (đường đi) để chọn câu có “Go straight and turn left”.'],
    '10-2': ['A hỏi “Đầu gối của bạn bị sao thế?” → B trả lời lý do: “Mình bị ngã xe đạp.” (I fell off my bike.).', 'Giải thích nghĩa câu hỏi “What happened to your knee?” (Có chuyện gì với đầu gối vậy?).'],
    '10-3': ['A hỏi “Chuyến đi mất bao lâu?” (How long) → B đáp khoảng thời gian “About two hours.” (Khoảng 2 tiếng).', 'Nhắc con: “How long” = bao lâu → đáp bằng khoảng thời gian (hours/minutes).'],
    '10-4': ['A xin mượn bút chì màu (“May I use...”) → B đồng ý và đưa cho bạn: “Yes, here you are.” (Được chứ, của bạn đây).', 'Cặp phản xạ quen thuộc khi cho mượn đồ: “Yes, here you are.”.'],
    '10-5': ['A hỏi lý do (“Why...”) tại sao lại mang ô → B trả lời bằng “Because...”: “Vì trời có thể mưa.”.', 'Mẹo: câu hỏi bắt đầu bằng “Why” (tại sao) thường đáp bắt đầu bằng “Because” (bởi vì).'],
    '10-6': ['A hỏi ngoại hình cô giáo mới (“What does... look like?”) → B tả dáng và tóc: “Cô cao và tóc xoăn.”.', 'Khác với “like doing” (sở thích), “look like” hỏi hình dáng bên ngoài (tall, curly hair).'],
    '10-7': ['A rủ tham gia câu lạc bộ cờ vua (“Would you like to join...?”) → B nhận lời vui vẻ: “Yes, I’d love to.”.', 'Dạy con câu đồng ý hay dùng khi được rủ đi đâu/tham gia CLB: “Yes, I’d love to.”.'],
    '10-8': ['A hỏi tần suất (“How often” – bao lâu một lần cho thỏ ăn) → B đáp “Twice a day.” (Hai lần mỗi ngày).', 'Nhớ mẹo: “How often” hỏi số lần → đáp có once/twice/every day.'],
    '10-9': ['A hỏi “Buổi hòa nhạc thế nào?” (What was ... like?) → B nêu cảm nhận quá khứ: “Nó rất hào hứng/thú vị.” (It was exciting.).', 'Kiểm tra thì quá khứ của câu hỏi “was” khớp với câu trả lời “was exciting”.'],
    '10-10': ['A rủ cùng làm salad hoa quả (“Shall we...?”) → B tán thành: “That’s a good idea.” (Ý kiến hay đấy!).', 'Khi bạn đề xuất “Shall we...?”, câu khen ý tưởng luôn là “That’s a good idea.”.'],
    '10-11': ['A hỏi tuyến xe buýt nào đi bảo tàng khoa học (“Which bus”) → B đáp số hiệu xe “The number 12.”.', 'Cho con tìm câu trả lời nêu tên/số hiệu chiếc xe buýt (number 12).'],
    '10-12': ['A xin lỗi vì lỡ làm gãy thước kẻ → B an ủi lịch sự: “Never mind.” (Không sao đâu).', 'Dạy con phản hồi khi người khác nói “I’m sorry”: đáp nhẹ nhàng “Never mind.” hoặc “It’s OK.”.'],
    '10-13': ['A hỏi nên làm gì khi bị đau họng (sore throat) → B khuyên nên uống nước ấm (drink warm water).', 'Gắn kiến thức thực tế cho bé: đau họng thì uống nước ấm, không phải chạy nhanh.'],
    '10-14': ['A hỏi “Áo khoác treo cạnh cửa của ai?” (Whose) → B nhận đồ của mình: “It is mine.”.', 'Ôn lại mẫu Whose ở Dạng 1: trả lời bằng đại từ sở hữu “mine” (của mình).'],
    '10-15': ['A hỏi thăm chuyến đi trường học có vui không (“Did you enjoy...?”) → B đáp quá khứ khớp thì: “Yes, it was great.”.', 'Chú ý thì quá khứ “Did” hỏi chuyện đã qua → chọn đáp án có “was”.'],
    '10-16': ['A hỏi mấy giờ rồi (“tell me the time”) → B báo giờ hiện tại: “It is half past four.” (4 giờ rưỡi).', 'Loại ngay câu có “yesterday” vì hỏi giờ bây giờ, và loại câu “nó là cái đồng hồ”.'],
    '10-17': ['A gợi ý cuối tuần đi cắm trại (“How about going camping...?”) → B hưởng ứng hào hứng: “Sounds fun!” (Nghe vui đấy!).', 'Giới thiệu cụm tự nhiên ngắn gọn khi thích lời rủ: “Sounds fun!” / “Sounds great!”.'],
    '10-18': ['A hỏi định mặc gì đi tiệc (“What are you going to wear...”) → B kể tên trang phục: “Chiếc váy xanh mới của mình.”.', 'Bắt động từ “wear” (mặc) để chọn ngay phương án là quần áo (“blue dress”).'],
    '10-19': ['A hỏi thanh toán hóa đơn ở quán (“Could I have the bill, please?”) → Người phục vụ đáp lịch sự: “Certainly.” (Chắc chắn rồi ạ).', 'Dạy con từ lịch sự hay gặp: “Certainly.” = Vâng, ngay đây ạ / Chắc chắn rồi.'],
    '10-20': ['A hỏi máy tính có vấn đề gì không (“Is anything wrong...”) → B nêu sự cố: “Có, màn hình bị tối đen (blank).”', 'Nối “wrong” (bị hỏng/lỗi) với hiện tượng màn hình trắng trơn/không hiện gì (the screen is blank).'],

    // ===== DẠNG 11: SẮP XẾP HỘI THOẠI =====
    '11-1': ['Bắt đầu bằng lời nhờ “Can you help me?” → đáp “Sure. What would you like?” → gọi món “A cheese sandwich, please.” → hỏi thêm đồ uống “Anything to drink?”.', 'Hỏi con bước 1 khi vào quán: bao giờ cũng chào/nhờ giúp đỡ trước, rồi mới gọi bánh và hỏi nước.'],
    '11-2': ['Kể sự kiện trước “I watched the fireworks last night.” → hưởng ứng “Me too.” → khen “They were beautiful!” → đồng tình “Yes, they were!”.', 'Gợi ý: câu có “they” (chúng) và “Yes, they were!” phải đứng sau câu kể “fireworks” (pháo hoa).'],
    '11-3': ['Hỏi thăm sức khỏe “What’s the matter?” → trả lời bệnh “I have a headache.” → khuyên “You should rest.” → cảm ơn “Thank you.”.', 'Dạy con trình tự bác sĩ/bạn bè: hỏi có chuyện gì → kể bệnh → khuyên nghỉ → cảm ơn.'],
    '11-4': ['Hỏi địa điểm “Where is the swimming lesson?” → đáp nơi chốn “At the sports centre.” → hỏi giờ “What time does it start?” → đáp giờ “At half past five.”.', 'Ghép thành 2 cặp Hỏi–Đáp: cặp “Where – At...” đứng trước, cặp “What time – At...” đứng sau.'],
    '11-5': ['Nhận xét “Your bag looks heavy.” → đồng ý “Yes, I’m getting tired.” → rủ đi taxi “Why don’t we take a taxi?” → khen “Good idea.”.', 'Tìm cặp rủ rê “Why don’t we...” đứng ngay trước “Good idea.” để chốt cuối đoạn.'],
    '11-6': ['Hỏi thời tiết “How was the weather?” → đáp “It was sunny and warm.” → hỏi đi biển không “Did you go to the beach?” → “Yes, we did.”.', 'Ghép 2 cặp hỏi đáp tách biệt: câu hỏi Did trả lời bằng Yes/No đứng cuối.'],
    '11-7': ['Mời xem đồ “Here are two hats.” → hỏi chọn “Which one do you prefer?” → chọn “The green one.” → khen “It fits you well.”.', 'Phải giới thiệu có 2 cái mũ (“Here are two hats.”) rồi mới hỏi “chọn cái nào” (Which one).'],
    '11-8': ['Hỏi lý do “Why are you worried?” → kể “I lost my library card.” → gợi ý “Let’s ask the librarian.” → đồng tình “Good idea.”.', 'Câu hỏi “Why” bắt buộc đứng đầu để kéo câu trả lời mất thẻ ngay phía sau.'],
    '11-9': ['Mời ăn “Would you like another pancake?” → từ chối “No, thanks. I’m full.” → hỏi cảm nhận “Was it tasty?” → khen “Yes, delicious!”.', 'Ghép cặp “Would you like...” – “No, thanks.” và cặp “Was it tasty?” – “Yes, delicious!”.'],
    '11-10': ['Hỏi nơi ở “Where did you stay?” → “At my cousin’s house.” → hỏi bao lâu “How long were you there?” → “For three days.”.', 'Nhắc con: trả lời “Where” dùng “At...”, trả lời “How long” dùng “For...”.'],
    '11-11': ['Đề nghị giúp “Can I help you?” → nêu việc tìm bưu điện “I’m looking for the post office.” → chỉ vị trí “It’s beside the bank.” → “Thank you very much.”.', 'Mẹo sắp nhanh: lời cảm ơn lịch sự luôn đứng câu cuối cùng.'],
    '11-12': ['Hỏi “Why are you saving money?” → đáp “Because I want to buy a present.” → hỏi tiếp “Whose birthday is it?” → “My dad’s.”.', 'Nối ngay cặp “Why...” → “Because...” lên đầu hội thoại.'],
    '11-13': ['Hỏi kỹ năng “Can you type?” → đáp “Yes, but not very fast.” → nhờ “Could you help me with this report?” → “Of course.”.', 'Hỏi xem có biết gõ máy không trước rồi mới nhờ giúp làm báo cáo.'],
    '11-14': ['Hỏi nguyên liệu “What do we need for the cake?” → liệt kê “We need flour, eggs and milk.” → hỏi thêm “Do we need butter too?” → “Yes, a little.”.', 'Nhận diện chữ “too” (cũng... nữa) cho thấy câu hỏi bơ phải đứng sau câu kể bột, trứng, sữa.'],
    '11-15': ['Hỏi sân ga “Which platform is for Oxford?” → “It leaves from Platform 4.” → hỏi giờ chạy “Is it leaving soon?” → “In ten minutes.”.', 'Chú ý hai cặp hỏi đáp rõ ràng: cặp Platform rồi mới tới cặp thời gian (ten minutes).'],
    '11-16': ['Hỏi “Why are you singing?” → đáp “I’m practising for the school show.” → hỏi ngày diễn “When is the show?” → “Next Friday.”.', 'Phải nhắc tên “the school show” ở câu 2 thì câu 3 mới hỏi “When is the show?”.'],
    '11-17': ['Hỏi “Is the window open?” → “Yes, please close it.” → hỏi thăm “Are you cold?” → “A little.”.', 'Cả 2 câu đầu đều dùng thì hiện tại tiếp nối bằng “close it”, sau đó mới hỏi có lạnh không.'],
    '11-18': ['Hỏi đồ thất lạc “Have you seen my toy car?” → báo chỗ thấy “I found it under the sofa.” → đưa lại “Here you are.” → cảm ơn “Oh, thank you!”.', 'Chú ý vị trí 2 câu cuối: đưa đồ (“Here you are.”) xong thì mới nói “Thank you!”.'],
    '11-19': ['Hỏi “Why are you walking slowly?” → đáp “Because the path is slippery.” → hỏi mưa không “Did it rain?” → “Yes, all morning.”.', 'Tìm từ bắt đầu “Why” lên vị trí 1 và câu bắt đầu “Because” ở vị trí 2.'],
    '11-20': ['Hỏi nghề mơ ước “What do you want to be?” → “I’d like to be a vet.” → “Why?” → “Because I love animals.”.', 'Cặp câu hỏi ngắn “Why?” đứng ngay sau khi bạn nói nghề bác sĩ thú y (vet).'],

    // ===== DẠNG 12: CÂU HỎI THEO TRANH =====
    '12-1': ['Trong tranh công viên, cậu bé đang cầm dây thả diều → “He is flying a kite.”.', 'Chỉ tay vào bạn nam trong bức tranh để con mô tả hành động đang làm.'],
    '12-2': ['Chiếc diều đang bay trên trời trong tranh có màu đỏ → “Red”.', 'Cho con nhìn kỹ màu sắc cánh diều trên bầu trời bức tranh Scene 1.'],
    '12-3': ['Bạn nữ đang đạp xe đạp ở phía đường đi → “The girl”.', 'Hỏi con ai ngồi trên chiếc xe đạp trong tranh (boy hay girl).'],
    '12-4': ['Cảnh cây xanh, bãi cỏ và đường dạo bộ là ở công viên → “In a park”.', 'Loại bỏ lớp học, bãi biển hay nông trại bằng các chi tiết cây và ghế/thảm cỏ.'],
    '12-5': ['Bầu trời sáng có mặt trời tỏa nắng → “The weather is sunny.” là câu đúng.', 'Dạy con loại các câu sai từng chi tiết nhỏ trong tranh (số trẻ, màu xe, cậu bé đứng).'],
    '12-6': ['Đếm số bàn học trong tranh lớp học Scene 2 có tổng cộng 5 chiếc bàn → “Five”.', 'Cùng con lấy ngón tay chấm đếm từ hàng trên xuống hàng dưới trong tranh.'],
    '12-7': ['Trên tấm bảng xanh của lớp học viết rõ chữ “WELCOME” → chọn B.', 'Zoom ảnh lên để con tự đọc dòng chữ in hoa ngay giữa bảng.'],
    '12-8': ['Trên chiếc bàn ở giữa đặt một quyển sách màu vàng → “A yellow book”.', 'Hướng mắt con vào đúng cái bàn ở chính giữa (“middle desk”).'],
    '12-9': ['Đồ vật màu xanh dương nằm ở góc gần cửa sổ → “Near the window”.', 'Cho con tìm đồ màu xanh dương rồi nhìn xem nó đặt cạnh vật gì (cửa sổ).'],
    '12-10': ['Nhìn phía bên phải bức tranh có người đứng đó → “There are people near the right side.”.', 'Kiểm tra từng câu với tranh: không phải tất cả bàn màu đỏ, lớp cũng không hoàn toàn trống.'],
    '12-11': ['Trong tranh phòng ngủ Scene 3, con mèo nằm ngay trên giường → “On the bed”.', 'Chỉ cho con chú mèo nhỏ đang nằm trên tấm chăn giường.'],
    '12-12': ['Đặt ngay bên cạnh giường ngủ là một cây đàn piano → “A piano”.', 'Nhắc con nhìn sát mép giường: đó là cây đàn piano chứ không phải tủ lạnh hay xe đạp.'],
    '12-13': ['Tủ quần áo có 2 cánh cửa → “Two”.', 'Cho con đếm đường chia cánh trên chiếc tủ quần áo cạnh đó.'],
    '12-14': ['Tấm ga trải giường màu xanh dương → “Blue”.', 'Hỏi nhanh màu sắc tấm chăn/ga phủ trên giường.'],
    '12-15': ['Đề hỏi câu SAI (“Which statement is false?”). Trong tranh phòng ngủ không có cửa sổ, nên “There is a window.” là SAI.', 'Cảnh báo từ khóa “false” = câu SAI; cho con dò từng món có/không có trong tranh phòng ngủ.'],
    '12-16': ['Đếm số ngọn nến cắm trên chiếc bánh sinh nhật Scene 4 có 3 ngọn nến → “Three”.', 'Phóng to ảnh bánh kem để con đếm chính xác 3 ngọn nến.'],
    '12-17': ['Chính giữa bàn tiệc đặt chiếc bánh sinh nhật → “A birthday cake”.', 'Câu hỏi rất dễ nhìn bằng mắt thường trên mặt bàn.'],
    '12-18': ['Đếm quanh bàn tiệc trong tranh có tất cả 4 bạn nhỏ → “Four”.', 'Cùng con đếm đủ từng bạn đứng xung quanh chiếc bàn.'],
    '12-19': ['Những hộp quà đặt ở hai bên mặt bàn → “On both sides of the table”.', 'Chú ý cụm “both sides” nghĩa là cả hai bên trái và phải của bàn.'],
    '12-20': ['Có bánh kem, nến, quà và bạn bè tụ họp → bữa tiệc sinh nhật: “A birthday party”.', 'Tóm tắt lại cảnh chung trong tranh là dịp chúc mừng sinh nhật.'],

    // ===== DẠNG 13: ĐỌC HIỂU TRẮC NGHIỆM =====
    '13-1': ['Câu 1 trong đoạn văn ghi rõ: “Linh’s school has a small garden on the roof.” → vườn ở trên sân thượng (“On the roof”).', 'Dạy con kỹ năng gạch chân từ khóa: tìm chữ “garden” ngay dòng đầu để chép đúng đáp án.'],
    '13-2': ['Đoạn văn viết: “Every Tuesday, two pupils water the plants...” → vào thứ Ba hằng tuần (“Every Tuesday”).', 'Hỏi con tìm từ “water the plants” ở câu thứ 3 trong đoạn đọc.'],
    '13-3': ['Đoạn văn nêu: “Linh likes the mint because it smells fresh.” → vì lá bạc hà có mùi thơm tươi mát.', 'Cho con tìm chữ “mint” và đọc cụm ngay sau chữ “because”.'],
    '13-4': ['Đoạn văn viết: “...used them to make sandwiches.” → cả lớp đã làm bánh mì kẹp (“Sandwiches”).', 'Đối chiếu động từ “make” trong câu hỏi với cụm “make sandwiches” trong bài.'],
    '13-5': ['Câu cuối viết: “...keep a notebook to record their colours and numbers.” → ghi lại màu sắc và số lượng bướm.', 'Chỉ con tìm đúng từ “record” ở câu cuối cùng của đoạn văn.'],
    '13-6': ['Câu đầu viết: “Tom’s uncle works in a technology lab.” → phòng thí nghiệm công nghệ.', 'Tìm cụm “uncle works” ngay câu mở đầu để chọn chuẩn xác.'],
    '13-7': ['Câu 3 viết Pico có thể: “follow a coloured line” → đi theo đường kẻ màu.', 'Khớp động từ “follow” (đi theo) trong bài để chọn đáp án A.'],
    '13-8': ['Câu 4 nêu: “It cannot climb stairs, so the engineers are designing new wheels for it.” → vì Pico không leo cầu thang được.', 'Đọc vế ngay trước chữ “so” (vì vậy) để lấy đúng nguyên nhân.'],
    '13-9': ['Câu 5 viết: “Pico brought him a bottle of water.” → mang cho Tom một chai nước.', 'Đưa mắt tìm chữ “brought” (đã mang) trong đoạn để xác nhận.'],
    '13-10': ['Câu cuối viết: “...people must give them clear instructions.” → robot cần chỉ dẫn rõ ràng.', 'Tìm cụm “Tom thinks” ở câu cuối đoạn văn để lấy ý kết.'],
    '13-11': ['Câu đầu viết: “Mai went to the book fair with her father.” → đi hội chợ sách.', 'Hỏi con chữ “book fair” xuất hiện ngay câu 1 nghĩa là hội sách.'],
    '13-12': ['Câu 2 nêu: “She wore a yellow scarf because the weather was chilly.” → vì trời se lạnh.', 'Tìm từ “scarf” và đọc lý do sau chữ “because” (chilly = se lạnh).'],
    '13-13': ['Câu 3 viết: “...they had hot chocolate in a café.” → uống sô-cô-la nóng.', 'Nhắc con “had + đồ uống” mang nghĩa là uống món đó.'],
    '13-14': ['Câu cuối viết: “...found it under the front seat.” → tìm thấy khăn dưới ghế trước ô tô.', 'Đọc hết tới câu cuối cùng để tránh bị bẫy bởi chi tiết gọi điện ra quán cà phê.'],
    '13-15': ['Hỏi sự việc nào xảy ra ĐẦU TIÊN (“first”): sau khi mua 2 quyển truyện (“buying two storybooks”), họ uống ca cao, về nhà, gọi điện rồi mới tìm thấy khăn ở xe.', 'Cùng con đánh số thứ tự thời gian trong câu chuyện từ lúc ở hội sách đến khi về nhà.'],
    '13-16': ['Câu đầu viết: “Ben’s class visited the city museum on Friday evening.” → tối thứ Sáu.', 'Kiểm tra kỹ vừa đúng ngày “Friday” vừa đúng buổi “evening” (buổi tối).'],
    '13-17': ['Câu 2 ghi rõ: “They did not sleep there...” → không ngủ lại qua đêm ở bảo tàng.', 'Chỉ con cụm phủ định “did not sleep” ở câu thứ 2.'],
    '13-18': ['Câu 4 viết: “...the pupils used torches to find animal pictures...” → dùng đèn pin (“Torches”).', 'Giải thích từ mới cho con: “torch” (số nhiều torches) nghĩa là cái đèn pin để soi trong phòng tối.'],
    '13-19': ['Câu 5 nêu: “Ben found seven pictures...” → Ben tìm được 7 bức tranh.', 'Tìm tên riêng “Ben” kèm từ “found” để chọn ngay con số 7 (seven).'],
    '13-20': ['Câu cuối viết: “...each pupil received a small postcard.” → nhận một tấm bưu thiếp nhỏ.', 'Đọc câu kết thúc đoạn văn tìm chữ “received” (nhận được).'],

    // ===== DẠNG 14: ĐỌC HIỂU ĐÚNG / SAI =====
    '14-1': ['Sai (F) vì bài viết trạm thời tiết ở “in the playground” (ngoài sân chơi), không phải trong nhà (“indoors”).', 'Chỉ con cặp đối lập: “indoors” (trong nhà) vs “playground” (sân trường ngoài trời).'],
    '14-2': ['Đúng (T) vì bài viết “Hoa checks the temperature at eight o’clock each morning.” (8 giờ mỗi sáng).', 'Đối chiếu “in the morning” khớp hoàn toàn với “eight o’clock each morning”.'],
    '14-3': ['Sai (F) vì Nam đo lượng nước mưa “after wet days” (sau những ngày mưa), không phải ngày nào cũng đo (“every day”).', 'Nhắc con cảnh giác với chữ “every day”; bài chỉ đo sau ngày có mưa (wet days).'],
    '14-4': ['Đúng (T) vì “At the end of every week, the class makes a bar chart.” (Cuối mỗi tuần đều vẽ biểu đồ).', 'Khớp “each week” với cụm “every week” trong bài.'],
    '14-5': ['Đúng (T) vì câu cuối ghi nguyên văn “In March, the wettest week had four rainy days.”.', 'Câu giống nguyên văn nên con tự tin chọn ngay T (True).'],
    '14-6': ['Sai (F) vì bà mang “a cloth bag” (túi vải), không phải túi ni-lông (“plastic bag”).', 'Phân biệt nhanh cho bé: “cloth bag” (túi vải) khác với “plastic bag” (túi nhựa/ni-lông).'],
    '14-7': ['Đúng (T) vì bài liệt kê bà mua “six eggs” (6 quả trứng).', 'Khớp con số “six eggs” trong danh sách mua đồ của bà.'],
    '14-8': ['Sai (F) vì bài nói “She did not buy milk because there was some at home.” (Ở nhà còn nên không cần mua sữa).', 'Chú ý cụm “did not buy” trái ngược với “needed to buy”.'],
    '14-9': ['Sai (F) vì trứng đặt “on top” (trên cùng cho khỏi vỡ), không phải dưới đáy túi (“at the bottom”).', 'Cặp từ trái nghĩa quan trọng: “on top” (ở trên) vs “at the bottom” (ở đáy).'],
    '14-10': ['Đúng (T) vì câu cuối nói “...because the bag was heavy.” (chiếc túi nặng).', 'Đối chiếu nguyên văn ở câu cuối cùng của đoạn.'],
    '14-11': ['Đúng (T) vì Leo nhận máy ảnh mừng sinh nhật lần thứ 9 (“ninth birthday”) → Leo 9 tuổi.', 'Cho con liên kết số thứ tự “ninth birthday” (sinh nhật tuổi lên 9) với “nine years old”.'],
    '14-12': ['Sai (F) vì bài viết “he never gets too close to their nests.” (không bao giờ tới gần tổ chim chứ không chụp bên trong tổ).', 'Bắt chữ “never” (không bao giờ) trong đoạn để chọn F.'],
    '14-13': ['Sai (F) vì Leo đi cùng chị/em gái (“with his sister”), không phải đi một mình (“alone”).', 'Giải thích cho con từ “alone” = một mình, trái với “with his sister”.'],
    '14-14': ['Đúng (T) vì bài ghi “He photographed two ducks, a heron and three butterflies.”.', 'Kiểm tra đúng số lượng 3 con bướm (three butterflies).'],
    '14-15': ['Sai (F) vì bức ảnh yêu thích nhất là con diệc đứng bên nước (“the heron”), không phải hai con vịt.', 'Chỉ con câu cuối: “His favourite picture was the heron...”.'],
    '14-16': ['Sai (F) vì học sinh chỉ được mượn tối đa 3 quyển (“borrow three books”), không phải 5 quyển.', 'So sánh con số trong bài (three = 3) với đề (five = 5) → Sai.'],
    '14-17': ['Đúng (T) vì bài ghi mượn trong “for two weeks” (giữ sách được 2 tuần).', 'Khớp đúng cụm “two weeks” ngay câu đầu đoạn văn.'],
    '14-18': ['Sai (F) vì nội quy bắt buộc “keep food outside” (để đồ ăn bên ngoài), không cho mang vào chỗ máy tính.', 'Chú ý từ khóa “outside” (bên ngoài) đối lập với “allowed beside” (được mang cạnh).'],
    '14-19': ['Đúng (T) vì thứ Tư thư viện đóng cửa lúc 4 giờ thay vì 5 giờ (“four instead of five” → đóng sớm hơn).', 'Hỏi con: 4 giờ chiều sớm hơn hay muộn hơn 5 giờ chiều? → Sớm hơn (“earlier”) → Đúng!'],
    '14-20': ['Đúng (T) vì câu cuối yêu cầu “Lost books must be reported to the librarian.” (Làm mất sách phải báo thủ thư).', 'Cho con đối chiếu động từ “report lost books” khớp nguyên ý câu cuối.'],

    // ===== DẠNG 15: KIẾN THỨC LIÊN MÔN =====
    '15-1': ['Hành tinh chúng ta đang sinh sống là Trái Đất (“Earth”). (Mars: Sao Hỏa, Venus: Sao Kim, Jupiter: Sao Mộc).', 'Đố vui Tự nhiên Xã hội: tên tiếng Anh của Trái Đất là “Earth”.'],
    '15-2': ['1 giờ có 60 phút → 2 giờ có 60 × 2 = 120 phút (“120”).', 'Cho con nhẩm toán nhanh: 1 giờ = 60 phút, vậy 2 giờ lấy 60 + 60 = 120.'],
    '15-3': ['Hình tam giác (“triangle”) có 3 cạnh (“three sides”).', 'Nhắc mẹo tiền tố “tri-” nghĩa là 3 (triangle = 3 góc / 3 cạnh).'],
    '15-4': ['Cá heo (“Dolphin”) là động vật có vú (đẻ con và nuôi con bằng sữa, thở bằng phổi); cá mập, bạch tuộc, cá hồi không phải động vật có vú.', 'Giải thích kiến thức Khoa học thú vị cho bé: cá heo tuy sống dưới nước nhưng là động vật có vú (mammal).'],
    '15-5': ['Nước biến thành đá khi trở nên rất LẠNH (“cold”).', 'Câu thực tế quen thuộc: muốn làm đá phải bỏ nước vào ngăn đông lạnh (cold).'],
    '15-6': ['Cơ quan giúp chúng ta hít thở là phổi (“Lungs”). (Stomach: dạ dày, Bones: xương, Teeth: răng).', 'Cho con hít sâu đặt tay lên ngực để nhớ cơ quan hô hấp là phổi (Lungs).'],
    '15-7': ['“A quarter” nghĩa là 1/4. Một phần tư của 20 là 20 : 4 = 5.', 'Dạy con cặp phân số hay gặp: “half” = 1/2 (chia 2), “a quarter” = 1/4 (chia 4).'],
    '15-8': ['Nam châm hút các vật làm bằng SẮT (“Iron”), không hút giấy, thủy tinh hay gỗ.', 'Liên hệ bài nam châm môn Khoa học: nam châm hút kim loại sắt (Iron).'],
    '15-9': ['Mặt Trời mọc ở hướng ĐÔNG (“east”) và lặn ở hướng Tây (west).', 'Dạy con 4 hướng Đông Tây Nam Bắc: east (Đông), west (Tây), south (Nam), north (Bắc).'],
    '15-10': ['Cách an toàn nhất để qua đường đông xe là đi trên vạch kẻ dành cho người đi bộ (“Use a pedestrian crossing”).', 'Nhắc kỹ năng sống an toàn giao thông: không chạy ào qua đường hay nhắm mắt mà đi đúng vạch đi bộ.'],
    '15-11': ['Cây cối hút nước chủ yếu qua bộ RỄ (“roots”) dưới đất.', 'Kiến thức Tự nhiên: rễ cây (“roots”) cắm xuống đất hút nước và chất dinh dưỡng.'],
    '15-12': ['Số chia hết cho cả 2 và 5 phải có chữ số tận cùng là 0 → trong 4 số chỉ có “20”.', 'Toán lớp 3: số vừa chia hết cho 2 (chẵn) vừa chia hết cho 5 thì chữ số cuối phải là 0 → 20.'],
    '15-13': ['Ếch con khi mới nở sống dưới nước gọi là nòng nọc (“tadpole”). (cub: thú con, calf: bê, chick: gà con).', 'Hỏi đố con: trước khi mọc đủ 4 chân thành con ếch, ếch con gọi là gì? → nòng nọc (tadpole).'],
    '15-14': ['Dụng cụ đo nhiệt độ là nhiệt kế (“Thermometer”). (Compass: la bàn, Ruler: thước, Clock: đồng hồ).', 'Nhắc lại từ vừa gặp ở Dạng 14 bài Weather Station: “thermometer” = nhiệt kế.'],
    '15-15': ['Tái chế giấy (“Recycling paper”) giúp bảo vệ và tiết kiệm CÂY XANH (“trees”) vì giấy làm từ gỗ cây.', 'Giáo dục môi trường: đỡ chặt cây làm giấy mới giúp cứu rừng cây (“save trees”).'],
    '15-16': ['Gạo (“rice”) thuộc nhóm chất bột đường (“Carbohydrates”) cung cấp năng lượng chính hằng ngày.', 'Giải thích: cơm/gạo nhiều tinh bột (Carbohydrates), thịt cá giàu đạm, rau quả nhiều vitamin.'],
    '15-17': ['2:45 là 2 giờ 45 phút, tức còn thiếu 15 phút nữa tới 3 giờ → “a quarter to three” (3 giờ kém 15).', 'Luyện lại cách nói giờ kém: phút là 45 thì lấy giờ cộng thêm 1 (2 + 1 = 3) và dùng “to” → a quarter to three.'],
    '15-18': ['Thủ đô Bangkok là của nước Thái Lan (“Thailand”).', 'Kiến thức Địa lý Đông Nam Á: thủ đô Băng Cốc của nước láng giềng Thái Lan.'],
    '15-19': ['Hình lục giác (“hexagon”) có 6 cạnh (“six” sides).', 'Nhắc con nhớ gốc “hex-” = 6 (hình lục giác 6 cạnh), giống pentagon = 5, triangle = 3.'],
    '15-20': ['Khi thấy khói trong lớp học, việc đầu tiên phải làm là báo cho người lớn và thoát ra ngoài an toàn (“Tell an adult and leave safely”).', 'Dạy con kỹ năng phòng cháy: không trốn gầm bàn mà gọi ngay thầy cô/người lớn và di chuyển ra nơi an toàn.'],

    // ===== DẠNG 16: NGHE HIỂU =====
    '16-1': ['Bản đọc: “My aunt is a chef. She starts work at six...” (Cô của tôi là đầu bếp). → Chọn “Chef”.', 'Cho con nghe lại câu đầu tiên để bắt ngay từ nghề nghiệp “chef” (đầu bếp).'],
    '16-2': ['Bản đọc: “Let’s meet at the school gate at eight fifteen.” (Gặp nhau tại cổng trường lúc 8:15). → Chọn “At the school gate”.', 'Lưu ý bẫy: “bus” chỉ xuất hiện ở câu sau giờ xe chạy, điểm hẹn đúng là “school gate”.'],
    '16-3': ['Bản đọc: “At the zoo, the first animal I saw was a tall giraffe.” (Con vật đầu tiên nhìn thấy là hươu cao cổ). → Chọn “A giraffe”.', 'Nhắc con chú ý chữ “first” (đầu tiên) để tránh nhầm với “monkey” ở câu sau (“Later”).'],
    '16-4': ['Bản đọc: “I have a ruler and two pens, but I forgot my notebook. May I borrow one?” (Quên vở ghi nên cần mượn). → Chọn “A notebook”.', 'Nghe từ “forgot” (quên mang) ở vế sau “but” để biết món đồ bạn đang cần mượn.'],
    '16-5': ['Bản đọc: “It was sunny this morning, but now heavy rain is falling.” (Sáng nắng nhưng BÂY GIỜ đang mưa to). → Chọn “Rainy”.', 'Phân biệt thời gian trong bài nghe: “this morning” (sáng nay nắng) vs “now” (hiện tại mưa → Rainy).'],
    '16-6': ['Bản đọc: “Please put the five apples in the basket, not in the box.” (Đặt táo vào giỏ, không phải hộp). → Điền “basket”.', 'Nhắc con nghe chữ “not in the box” để loại bẫy cái hộp, chọn đúng cái giỏ “basket”.'],
    '16-7': ['Bản đọc: “The swimming lesson begins at four o’clock and finishes at five.” (Bắt đầu lúc 4 giờ, kết thúc lúc 5 giờ). → Điền “4” hoặc “four”.', 'Chú ý động từ câu hỏi là “starts” = “begins” (bắt đầu lúc 4 giờ), không điền giờ kết thúc 5 giờ.'],
    '16-8': ['Bản đọc: “I like English, but Science is my favourite...” (Thích tiếng Anh nhưng Khoa học mới là môn yêu thích nhất). → Điền “science”.', 'Nghe kỹ phần ngay trước/sau “my favourite” là môn “Science”.'],
    '16-9': ['Bản đọc: “We wanted to go by car, but Dad bought train tickets.” (Muốn đi ô tô nhưng bố lại mua vé tàu hỏa). → Điền “train”.', 'Nhấn mạnh chữ “but” đổi ý: cuối cùng gia đình đi bằng tàu hỏa (“train”).'],
    '16-10': ['Bản đọc: “Two puppies are sleeping and one is playing, so there are three altogether.” (2 con ngủ + 1 con chơi = tổng cộng 3 con). → Điền “3” hoặc “three”.', 'Cho con cộng nhanh khi nghe: “Two ... and one ... three altogether”.'],
    '16-11': ['Bản đọc: “Every morning, Tom feeds his fish before he eats breakfast.” → Khớp hoàn toàn với câu hỏi → Đúng (“T”).', 'So từng cụm khi nghe: feeds fish + before breakfast → giống hệt câu đề.'],
    '16-12': ['Bản đọc: “Take the blue bus to the hospital. The red one goes to the stadium.” (Xe đỏ đi sân vận động, xe xanh mới đi bệnh viện) → Sai (“F”).', 'Nghe cặp màu xe: “blue” mới tới hospital, còn “red” đi stadium!'],
    '16-13': ['Bản đọc: “Mia chose a puzzle as a birthday present for her younger brother.” (Mua bộ xếp hình làm quà cho em trai) → Đúng (“T”).', 'Lưu ý từ đồng nghĩa: “chose a birthday present for” = “bought a present for”.'],
    '16-14': ['Bản đọc: “The picnic was planned for Sunday, but it has moved to Saturday.” (Dự định Chủ nhật nhưng đã chuyển sang thứ Bảy) → Sai (“F”).', 'Bẫy hay gặp: Chủ nhật chỉ là kế hoạch cũ, lịch mới đã “moved to Saturday”.'],
    '16-15': ['Bản đọc: “I have ridden a bike and a camel, but I have never ridden a horse.” (Chưa từng cưỡi ngựa bao giờ) → Đúng (“T”).', 'Khớp nguyên cụm “never ridden a horse” với nội dung loa đọc.'],
    '16-16': ['Loa hỏi: “Would you mind closing the door?” (Bạn có phiền đóng cửa giúp không?). Để đồng ý lịch sự nói “Not at all.” (Không phiền chút nào).', 'Giải thích cho con nghĩa “mind” (phiền lòng): không phiền = sẵn lòng đóng giúp → nói “Not at all.”.'],
    '16-17': ['Loa hỏi: “How was your maths test?” (Bài kiểm tra Toán thế nào?). Đáp nêu đánh giá quá khứ: “It was quite difficult.” (Khá khó).', 'Câu hỏi có “was” và hỏi tính chất bài thi → chọn đáp án tả mức độ dễ/khó (“difficult”).'],
    '16-18': ['Loa hỏi: “Excuse me, is this seat free?” (Xin lỗi, chỗ ngồi này còn trống không?). Đáp đồng ý: “Yes, you can sit here.” (Còn ạ, bạn ngồi đây đi).', 'Giúp con biết nghĩa khác của “free” khi đi cùng “seat” (ghế) là “còn trống”.'],
    '16-19': ['Loa rủ: “Why don’t we visit the aquarium?” (Sao chúng ta không đi thủy cung nhỉ?). Đáp tán thành: “Great idea!” (Ý kiến tuyệt vời!).', 'Khắc sâu mẫu rủ rê “Why don’t we...” → đáp hưởng ứng là “Great idea!”.'],
    '16-20': ['Loa nhờ: “Could you repeat that, please?” (Bạn nhắc lại điều đó được không?). Đáp đồng ý lịch sự: “Of course.” (Tất nhiên rồi).', 'Từ khóa “repeat” = nhắc lại; nhận lời luôn nói “Of course.” (Chắc chắn rồi).']
  };

  window.IOE_PARENT_GUIDE = G;

  window.getIoeParentGuide = function (section, group, q, formatAnswerFn) {
    const answerText = typeof formatAnswerFn === 'function' ? formatAnswerFn(section, q) : '';
    const key = section && q ? `${section.id}-${q.id}` : '';
    const pair = G[key];
    if (pair) {
      return {
        answerText,
        why: pair[0],
        teachTip: pair[1]
      };
    }
    return {
      answerText,
      why: 'Đối chiếu kỹ câu hỏi với từ khóa, dấu hiệu thì hoặc nội dung bài đọc/hình minh họa để chọn đáp án chính xác.',
      teachTip: 'Bố mẹ cho con đọc to câu hỏi, dịch nghĩa đơn giản các từ khóa rồi tự giải thích lại vì sao chọn đáp án đúng.'
    };
  };
})();
