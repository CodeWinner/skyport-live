# SkyPort LIVE — du lịch vũ trụ tương tác

## Cập nhật 1.6.0 — hành trình mới: Du lịch thế giới (31 thành phố)

**Cách bật:** mục **HÀNH TRÌNH / ROUTE**, bấm **🌍 Thế giới** (cùng chỗ với ✦ Vũ trụ và Việt Nam, cùng luật đổi: chỉ trong lúc đón khách, giữ hàng chờ và hạng vé, server nhớ qua lần khởi động sau).

**Ngôn ngữ chính là tiếng Anh:**
- Sân khấu tiếng Anh theo kiểu hàng không: DEPARTURES, FLIGHT, GATE, BOARDING PASS, AIRPORT CAFÉ, PREPARE FOR TAKEOFF, ARRIVED… (không còn chữ LAUNCH/PAD/MISSION của bản vũ trụ). Bộ chữ ở `STR.world` trong `dist/i18n.mjs`.
- Tiếp viên nói tiếng Anh ("Passport, please!", "Have a nice flight!"…), khách vé ưu tiên được chào tên bằng tiếng Anh ("Welcome aboard, Lan! Business class.") bằng giọng tiếng Anh của trình duyệt. Ô **Giọng đọc tên khách ưu tiên** tự liệt kê giọng tiếng Anh khi đang ở hành trình Thế giới.
- Trong khoang: "Cabin crew, prepare for takeoff. Please fasten your seatbelts."; cơ trưởng qua bộ đàm: "Cabin crew, seats for takeoff." + tiếng động cơ phản lực.
- Tiếng sảnh: người nói chuyện nhiều thứ tiếng ở xa (bản sân bay, bỏ các câu nói về tên lửa).
- Người chưa có tên hiện "Passenger"; khách demo tên quốc tế xen tên Việt.
- **Bảng điều khiển của bạn vẫn tiếng Việt** (chỉ người host nhìn thấy), thông báo lỗi/kết nối cũng tiếng Việt.
- Máy bay, sân đỗ, ống lồng, khoang, cất cánh, hạ cánh dùng chung với hành trình Việt Nam; làn BUSINESS giữ nguyên.

**Loa sân bay song ngữ: tiếng Anh, rồi tiếng địa phương.** Chỉ 4 thông báo của sân bay: mời lên máy bay, last call, đóng cửa (boarding closed), chào mừng khi hạ cánh. Ví dụ Paris: "Attention please. SkyPort flight eight oh one to Paris is now boarding at gate twenty-one." rồi "Le vol SkyPort 801 à destination de Paris est prêt à l'embarquement, porte 21."
- Tiếng địa phương (giọng nữ bản xứ): Pháp, Tây Ban Nha, Ý, Nhật, Hà Lan, Hàn, Ả Rập (Dubai), Thổ Nhĩ Kỳ, Đức, Thái, Mã Lai (Kuala Lumpur), Hy Lạp, Bồ Đào Nha, Quảng Đông (Hong Kong), Quan thoại phồn thể (Đài Bắc), Quan thoại giản thể (Singapore), tiếng Việt (Đà Nẵng: "Chào mừng quý khách đến với Đà Nẵng!").
- Bangkok dùng giọng nam (giọng nữ Thái bị dịch vụ từ chối một số câu). Nếu giọng chính của một thứ tiếng từ chối câu nào, script tự chuyển cả 4 câu của thành phố đó sang giọng dự phòng cùng thứ tiếng (in ra dòng `backup voice`).
- 7 thành phố nói tiếng Anh (New York, Los Angeles, Orlando, Las Vegas, London, Sydney, Melbourne): chỉ tiếng Anh, đọc bằng giọng bản xứ (Mỹ / Anh / Úc).
- Lời thoại ngắn để vừa thời lượng: chào mừng phải xong trong 6,5 giây của pha hạ cánh, đóng cửa trong 8,5 giây.
- Tắt/bật ở bảng điều khiển: **Loa sân bay song ngữ** (mục Phát sóng & âm thanh). Tắt → loa chỉ đọc tiếng Anh. Chế độ "giọng trình duyệt" luôn dùng bản chỉ tiếng Anh.
- Lời thoại nằm trong `tools/build-audio.py` (`LOCAL`, `WORLD_LOCAL`); sửa xong chạy lại `python tools/build-audio.py`. File: `dist/audio/w-*` (song ngữ), `wen-*` (chỉ tiếng Anh), `w-cabin`, `w-takeoff`, `w-ambience`.

**31 điểm đến (theo thứ tự bay, rồi lặp lại):** Paris → Madrid → Tokyo → Rome → Milan → New York → Amsterdam → Barcelona → Singapore → Seoul → Osaka → Dubai → Los Angeles → Istanbul → Đài Bắc → Berlin → Hong Kong → London → Kyoto → Bangkok → Orlando → Munich → Florence → Kuala Lumpur → Athens → Lisbon → Las Vegas → Sydney → Melbourne → Venice → **Đà Nẵng** (Việt Nam, DAD — bãi biển, cầu Rồng, cáp treo; thêm sau danh sách gốc) (Đài Bắc hiện là Taipei trên sân khấu tiếng Anh). Mỗi điểm có quốc gia, mã sân bay IATA (CDG, MAD, HND…), điểm nổi bật theo danh sách (hiện bằng tiếng Anh: Eiffel Tower, Big Ben…), mã hộ chiếu riêng (PARI, MADR, TOKY… không trùng mã vũ trụ/Việt Nam, sổ hộ chiếu dùng chung), cửa 21–51, chuyến SP 801–861. Dữ liệu: `worldDestinations` trong `dist/destinations.mjs`.

**Thông tin quốc gia kiểu sân bay (chữ nhỏ):**
- Bảng DEPARTURES: dưới tên thành phố có dòng `FRANCE · CDG` (tên nước · mã sân bay).
- Thẻ lên máy bay: `FRANCE · CDG · FLIGHT SP 801 · GATE 21`.
- Thẻ ARRIVED: `UNITED KINGDOM · LHR` và `Highlight: Big Ben`.

**Hình ảnh (`dist/world.mjs`):** mỗi thành phố một tranh phong cảnh tự vẽ bằng code quanh địa danh: tháp Eiffel, Cung điện Hoàng gia, ngã tư Shibuya, Đấu trường La Mã, Duomo Milan, tượng Nữ thần Tự do, nhà kênh Amsterdam, Sagrada Família, Marina Bay Sands, Gyeongbokgung + tháp N Seoul, kênh Dotonbori, Burj Khalifa, đồi Los Angeles, Hagia Sophia, Taipei 101, cổng Brandenburg, cảng Victoria + thuyền buồm đỏ, Big Ben + London Eye, cổng torii Fushimi Inari, Wat Arun, lâu đài cổ tích (Orlando), Marienplatz, Duomo Florence, tháp đôi Petronas, Acropolis, cầu đỏ + tàu điện vàng Lisbon, đại lộ Las Vegas, Nhà hát Opera + cầu cảng Sydney, ga Flinders Street, cầu Rialto + gondola, Đà Nẵng: núi, cáp treo, biển, cầu Rồng, bãi biển (dùng lại tranh của hành trình Việt Nam). Không dùng ảnh trong danh sách (bản quyền); biển Hollywood được thay bằng chữ "LOS ANGELES" và lâu đài Orlando là lâu đài chung chung (tránh nhãn hiệu).

**Sau khi cập nhật:** dừng đúng cửa sổ SkyPort rồi mở lại `MO-GAME.cmd` / `MO-GAME-CO-KEY.cmd`, tải lại trang (Ctrl+F5).

**Kiểm chứng 1.6.0:** test mới `tests/world.test.mjs` (31 điểm, mã không trùng, sân khấu tiếng Anh không lẫn chữ vũ trụ, đổi sang hành trình thế giới, chuyến bay trọn vòng, mọi clip loa song ngữ/tiếng Anh tồn tại và vừa thời lượng pha, 24 thành phố song ngữ + 7 thành phố tiếng Anh). Đã chụp và xem 30 phong cảnh, bảng bay có dòng quốc gia, vé, khoang, cất cánh, thẻ đến nơi. **Chưa** nghe bằng tai (giọng bản xứ, cách đọc "SkyPort" ở từng thứ tiếng), chưa thử trên LIVE thật. Lời tiếng địa phương do tôi viết; nên nhờ người biết tiếng đó nghe lại nếu cần chuẩn tuyệt đối.

## Cập nhật 1.5.0 — hành trình mới: Bay khắp Việt Nam (20 thành phố)

**Cách bật:** trên bảng điều khiển, mục **HÀNH TRÌNH / ROUTE**, bấm **Việt Nam** (bấm **✦ Vũ trụ** để quay lại). Chỉ đổi được trong lúc đang đón khách; hành trình mới mở chuyến đầu tiên (Hà Nội) ngay. Hàng chờ, check-in và hạng vé đã tặng quà được giữ; ai đã ngồi trên chuyến cũ quay lại hàng. Server nhớ lựa chọn này qua lần khởi động sau (`data/settings.json`).

**Khi chọn Việt Nam, mọi thứ người xem thấy/nghe đều là tiếng Việt:**
- Sân khấu: câu chữ, hướng dẫn, bong bóng lời tiếp viên, dòng chữ chạy bằng tiếng Việt; quà tính bằng **xu**.
- Làn ưu tiên (khách tặng quà) ghi **BUSINESS** (trên sàn, ở quầy và dòng BUSINESS BOARDING trên bảng).
- **Thuật ngữ hàng không giữ tiếng Anh** như bảng bay/thẻ lên máy bay thật: DEPARTURES, BOARDING, LAST CALL, FINAL BOARDING, FLIGHT, GATE, BOARDED, ECONOMY / PREMIUM / BUSINESS / FIRST CLASS, VIP LOUNGE, BOARDING PASS, PASSENGER, DESTINATION, SEAT, FASTEN SEATBELTS, PREPARE FOR TAKEOFF, CLEARED FOR TAKEOFF, TAKEOFF!, SPEED/ALTITUDE, ARRIVED, PASSPORT. Muốn đổi lại chữ nào: sửa `STR.vi` trong `dist/i18n.mjs`, tải lại trang.
- Bảng điều khiển, nhật ký chuyến bay, sổ hộ chiếu, thông báo lỗi/kết nối của server cũng chuyển sang tiếng Việt.
- Bình luận lệnh: `CÀ PHÊ` (hoặc `ca phe`, `cafe`) để ra nghỉ, `HỘ CHIẾU` để xem tem. Bình luận bất kỳ câu khác = check-in / quay lại hàng (như cũ).
- Khách demo có tên Việt (Minh Anh, Bảo Ngọc, Tuấn…); người chưa có tên hiện "Hành khách".

**20 điểm đến (theo thứ tự bay, rồi lặp lại):** Hà Nội → TP. Hồ Chí Minh → Đà Nẵng → Huế → Hạ Long → Nha Trang → Đà Lạt → Phú Quốc → Hội An → Sa Pa → Ninh Bình → Vũng Tàu → Mũi Né – Phan Thiết → Cần Thơ → Cát Bà – Hải Phòng → Quy Nhơn → Hà Giang → Buôn Ma Thuột → Đồng Hới – Phong Nha → Cao Bằng. Mỗi điểm có tỉnh/thành hiện nay, điểm nổi bật, mã hộ chiếu riêng (HANO, SGON, DNAN, HUEC, HLOG, NHTR, DLAT, PQUO, HOAN, SAPA, NBIN, VTAU, MUNE, CTHO, CATB, QNHO, HGIA, BMTH, PHNA, CBAN — không trùng mã vũ trụ, nên sổ hộ chiếu dùng chung được), cửa và số hiệu chuyến. Dữ liệu ở `dist/destinations.mjs` (`vietnamDestinations`).

**Hình ảnh mới (`dist/vietnam.mjs`):** mỗi thành phố một bức tranh phong cảnh vẽ bằng code, ghép từ các lớp: phố cổ + hồ Gươm + tháp Rùa, nhà cao tầng ven sông, cầu Rồng, Ngọ Môn + chùa tháp, vịnh đá vôi + du thuyền, tháp Chăm, đồi thông + biệt thự, cáp treo, phố đèn lồng, ruộng bậc thang + Fansipan, thuyền nan người đội nón lá, hải đăng, đồi cát + diều lướt ván, chợ nổi, làng chài + kayak, đèo + hoa tam giác mạch, thác nước, vườn cà phê + nhà dài, hang động… Tranh này xuất hiện ở cửa kính sân đỗ, huy hiệu tròn trên vé/hologram/phòng chờ VIP, và thẻ ĐÃ ĐẾN NƠI.
- Sảnh: cửa kính nhìn ra sân đỗ có máy bay SkyPort (thay tên lửa), ống lồng nối cửa máy bay (người vừa lên đi trong ống lồng, ống lồng rút ra khi đóng cửa), xe kéo hành lý chạy qua.
- Hành khách là khách du lịch mặc thường phục kéo vali (avatar TikTok ở đầu); Thương gia vest xanh, Hạng nhất áo dài vàng khăn đỏ.
- Khoang: trời xanh và mây ngoài cửa sổ, THẮT DÂY AN TOÀN, CHUẨN BỊ CẤT CÁNH.
- Cất cánh 9 giây: máy bay lăn bánh trên đường băng, ngóc đầu lúc 4,6s ("CẤT CÁNH!"), xuyên mây; bảng TỐC ĐỘ km/h và ĐỘ CAO m.
- Hạ cánh: máy bay hạ độ cao, thẻ ĐÃ ĐẾN NƠI có tên thành phố, "Thuộc <tỉnh>", "Nổi bật: …", dấu HỘ CHIẾU, HÀNH KHÁCH NỔI BẬT.
- Chữ tiêu đề dùng Be Vietnam Pro Black (font Lilita One không có dấu tiếng Việt). Bảng chữ lật tự chia ô hẹp hơn cho tên dài (BUÔN MA THUỘT).

**Gọi tên khách vé ưu tiên:** khi khách Premium/Business/First class (đã tặng quà) lên quầy làm vé, tiếp viên chào bằng tên: bong bóng "Chào mừng Bảo Ngọc!" và giọng đọc "Chào mừng Bảo Ngọc, khách hạng thương gia!" (bản vũ trụ: "Welcome aboard, Bảo Ngọc! Business class."). Khách Economy vẫn nghe "Cho xem hộ chiếu nhé!" như cũ.
- Tên mỗi người khác nhau nên không thu sẵn được: câu có tên được đọc bằng **giọng tiếng Việt cài trong trình duyệt/Windows** (máy này có "Microsoft An - Vietnamese"; Chrome có thể có thêm "Google Tiếng Việt"). Tên không gửi cho dịch vụ nào của game; emoji/ký hiệu bị bỏ khi đọc, tên dài cắt còn 24 ký tự. Tên chỉ toàn emoji → "Chào mừng khách hạng thương gia!".
- Không có giọng tiếng Việt trong trình duyệt → tự phát câu chào hạng vé thu sẵn (không có tên).
- Mỗi khách ưu tiên đều được chào, kể cả khi nhiều người liên tiếp (lời chào tên không bị bộ chống nói dồn chặn sau câu "Mời lên máy bay!" của khách trước).
- Chọn giọng ở ô **Giọng đọc tên khách ưu tiên** (mục Phát sóng & âm thanh, ngay dưới công tắc đọc tên); bấm **▶ Nghe thử chào tên** để nghe "Chào mừng Bảo Ngọc, khách hạng thương gia!". Ô này chỉ liệt kê giọng của ngôn ngữ hành trình, ghi rõ "trên máy" hay "online", và nhớ lựa chọn riêng cho mỗi ngôn ngữ. Mặc định "Tự động" dùng giọng trên máy (Microsoft An). Edge còn có "Microsoft Hoài My Online (Natural)" giống giọng thu sẵn hơn, nhưng là giọng online: tên khách được gửi cho Microsoft để đọc.
- Tắt/bật ở bảng điều khiển: **Đọc tên khách vé ưu tiên khi chào**. Giọng trình duyệt khác giọng thu sẵn (HoaiMy), nên câu có tên nghe khác giọng các câu còn lại.

**Âm thanh tiếng Việt (dựng bằng `python tools/build-audio.py`, các file `dist/audio/vi-*`):**
- Tiếp viên `vi-VN-HoaiMyNeural`: "Cho xem hộ chiếu nhé!", "Mời lên máy bay!", "Chúc chuyến bay vui vẻ!", "Khách quen đây rồi!", lời cảm ơn quà theo hạng, "Bất ngờ! Mở thêm tám mươi ghế!"…
- Loa sân bay (HoaiMy, có chuông + vang sảnh): mời lên máy bay / gọi lần cuối cho từng chuyến ("Chuyến bay SkyPort một không một đi Hà Nội…, cửa số 3"), chào mừng khi đến ("Chào mừng quý khách đến với Hạ Long!" — ngắn để đọc trọn trong 6,5s của pha hạ cánh; điểm nổi bật hiện trên thẻ), đóng cửa, thắt dây an toàn.
- Cơ trưởng `vi-VN-NamMinhNeural` qua bộ đàm: "Tổ tiếp viên, chuẩn bị cất cánh." + tiếng động cơ phản lực cất cánh 9 giây tự tổng hợp (khớp hình).
- Tiếng sảnh riêng cho hành trình Việt Nam: người nói chuyện tiếng Việt ở xa, bước chân, vali. Nhạc nền giữ nguyên.
- Chế độ "Giọng tiếng Việt của trình duyệt" dùng giọng vi-VN có sẵn trên máy (nếu Windows có cài).
- Script dựng âm thanh giờ ưu tiên IPv4 khi gọi dịch vụ giọng (mạng hiện tại từ chối IPv6). Clip tiếng Anh được dựng lại y hệt (phần Việt Nam dựng sau cùng để không đổi chuỗi ngẫu nhiên).

**Sau khi cập nhật:** dừng đúng cửa sổ SkyPort đang chạy rồi mở lại `MO-GAME.cmd` / `MO-GAME-CO-KEY.cmd` (engine + server đổi), tải lại trang (Ctrl+F5).

**Kiểm chứng 1.5.0:** test mới `tests/vietnam.test.mjs` (dữ liệu 20 điểm, chuyến bay trọn vòng, đổi hành trình, lệnh tiếng Việt, mọi clip tiếng Việt tồn tại và vừa thời lượng pha, đủ chuỗi tiếng Việt, lời bong bóng khớp lời thu). Đã chụp và xem: 20 phong cảnh, sảnh/vé, khoang, cất cánh, hạ cánh. **Chưa** nghe bằng tai (giọng đọc, cách đọc "SkyPort", mix tiếng động cơ) và chưa thử trên LIVE thật.

## Cập nhật 1.4.1 — hành khách đi bộ (sảnh + khoang), comment gì cũng vào hàng, final call đọc trọn

- **Cảnh khoang tên lửa**: hành khách (avatar + tên) lần lượt bước vào từ cửa cuối thân tàu, đi dọc lối giữa rồi rẽ vào đúng ghế — First class vào trước, rồi Business, Premium, Economy. Tất cả ngồi xong trong ~6s, trước dòng PREPARE FOR LAUNCH. Chỉ sửa `dist/scenes.mjs` → tải lại trang.
- **Final boarding đọc hết câu**: pha FINAL kéo dài 4,5s → 8,5s (clip dài 7,7s), và thông báo final call được "giữ" — thông báo khoang máy bay không cắt ngang nữa mà chờ đọc sau (chỉ đếm ngược cất cánh mới được ngắt). Sửa engine → cần restart server.
- **Bình luận bất kỳ nội dung nào** đều vào hàng chờ (không cần gõ FLY). Chỉ còn 2 lệnh: `CAFE` (ra lounge nghỉ, rời hàng) và `PASSPORT` (xem tem). Người đang ở lounge comment bất kỳ câu khác → quay lại hàng. Phần này sửa `dist/engine.mjs` → **phải restart server** (MO-GAME.cmd / MO-GAME-CO-KEY.cmd) mới có hiệu lực.
- Hành khách không còn "nhảy" chỗ: khi được gọi lên quầy, họ đi bộ từ đầu hàng lên bàn làm thủ tục.
- Tặng quà nâng hạng khi đang xếp hàng Economy → hành khách (đã đổi đồ theo hạng mới) đi bộ băng qua sang làn Priority, đứng vào đúng thứ tự ưu tiên.
- Hàng dồn lên khi có người rời hàng; người mới vào hàng đi từ cuối làn vào.
- Chỉ sửa `dist/render.mjs` → tải lại trang (Ctrl+F5), không cần restart server. Nếu máy bật "giảm chuyển động" thì vẫn hiển thị tức thì như cũ.

## Cập nhật 1.4 — 30 điểm đến

Vòng bay: Moon → Mars → Jupiter → Proxima b → Europa → Saturn → Venus → TRAPPIST-1e → Titan → Mercury → Janssen (55 Cancri e) → Uranus → Io → Kepler-22b → Neptune → Ceres → Dimidium (51 Pegasi b) → Ganymede → Pluto → Tau Ceti e → Callisto → Enceladus → Osiris (HD 209458 b) → Triton → Gliese 581g → Eris → Haumea → Wolf 1061c → Makemake → Phobos, rồi lặp lại.

- Danh sách nằm ở `dist/destinations.mjs` (một nguồn duy nhất cho game, hình và script âm thanh). Mỗi điểm có tên bảng lật (tối đa 9 ký tự), mã hộ chiếu 4 chữ, cổng, số hiệu chuyến và `look` (kiểu hành tinh, màu bề mặt, bầu trời, tinh vân, sao chủ, vành đai).
- Bộ vẽ hành tinh theo kiểu: đá có hố, sa mạc, khí khổng lồ có dải/xoáy, mây dày, băng nứt, núi lửa, nham thạch phát sáng, đại dương có lục địa và mây, trái tim (Pluto); thêm vành đai (Saturn, Uranus đứng, Haumea), hình bầu dục (Haumea, Phobos), đuôi khí (Osiris). Ngoại hành tinh có sao chủ trên trời.
- Mỗi điểm đến có thông báo PA riêng (mở chuyến, last call, đến nơi). Giọng nói lưu dạng MP3; nhạc nền và hiệu ứng vẫn là WAV.
- Mã hộ chiếu cũ LUNA/MARS/RING/NEPT giữ nguyên. Thêm điểm đến: thêm một dòng vào `destinations.mjs` rồi chạy `python tools/build-audio.py`.

## Cập nhật 1.3 — giao diện trạm phóng vũ trụ và âm thanh sân bay

**Hình ảnh (vẽ lại toàn bộ sân khấu, engine/luật/kết nối TikTok giữ nguyên):**
- Bảng LAUNCH SCHEDULE: chữ lật điểm đến, MISSION/PAD, đếm ngược, thanh CREW BOARDED, dòng ưu tiên và người Economy kế tiếp kèm thời gian chờ ước tính.
- Cửa kính nhìn ra bệ phóng: hành tinh đích, tên lửa trên bệ, tháp phóng có thang máy chở người vừa lên tàu, cánh tay cầu dẫn thu lại khi FINAL BOARDING, đèn pha quét, hơi xả.
- Sảnh: nhân viên điều phối (tai nghe, nói câu thoại bằng bong bóng, cầm dấu khi đóng vé), hai băng chuyền phát sáng ECONOMY/PRIORITY, Zero-G Café, VIP Lounge, cửa khóa khí ra PAD, bảng giá nâng hạng.
- Hành khách là phi hành gia, avatar TikTok nằm trong mũ kính; Premium có ăng-ten hồng, Business bộ đồ navy-vàng, First class bộ đồ vàng có áo choàng và vương miện.
- Vé SPACE BOARDING PASS theo màu hạng, dấu CLEARED FOR LAUNCH; thông báo người vào/follow/quà có avatar; LAST CALL, FINAL BOARDING, +80 SEATS.
- Pha khoang tàu: ghế chia FIRST/BUSINESS/PREMIUM/ECONOMY theo hạng, ghế trống ghi số xu cần để ngồi; pha phóng: đếm ngược 5→1, LIFTOFF, xuyên mây, cong Trái Đất, độ cao/vận tốc; pha cập bến: thẻ ARRIVED, dấu hộ chiếu, TOP 3 hành khách.
- Mã nguồn: `dist/kit.mjs` (nhân vật, tên lửa, hành tinh), `dist/render.mjs` (sảnh), `dist/scenes.mjs` (khoang/phóng/cập bến). Bỏ `space.mjs`.

**Âm thanh (dựng bằng `python tools/build-audio.py`):**
- Lớp nền như video gốc: nhạc lounge bossa tự sáng tác (lặp liền mạch, phân bố tần số đo khớp với bản ghi) và tiếng sảnh sân bay (người nói chuyện xa nhiều thứ tiếng, bước chân, vali, điều hòa, tiếng ly tách).
- Giọng neural Microsoft thay Zira: nhân viên `en-US-AvaNeural`; loa PA `en-GB-SoniaNeural` có chuông ding-ding-dong, lọc loa trần và vang sảnh lớn; đếm ngược phóng `en-US-AndrewNeural` qua bộ đàm.
- Hiệu ứng mới: máy in vé, bíp quét vé, đóng dấu, chuông thắt dây an toàn, quà lấp lánh, động cơ phóng 9 giây khớp hình, nhạc cập bến.
- Nhạc tự hạ khi có lời nói; trong khoang tiếng sảnh bị nghẹt; lúc phóng nhạc lùi xuống. Bảng điều khiển có thêm thanh **Lounge music** và **Terminal ambience**.
- Dựng lại âm thanh cần internet (edge-tts gửi đúng các câu thông báo cố định, không gửi dữ liệu người xem). Lưu ý: điều khoản dùng thương mại giọng edge-tts chưa rõ; nếu cần chắc chắn bản quyền, thay bằng giọng thu âm/ElevenLabs và giữ nguyên tên file trong `dist/audio/`.

## Cập nhật 1.2 — tiếng Anh và âm thanh

Giao diện sân khấu, bảng điều khiển, thông báo lỗi, luật, nhật ký và lời đọc chuyển sang tiếng Anh. Người xem dùng FLY / CAFE / PASSPORT. Tên/ảnh thật được giữ nguyên theo tài khoản; tên demo đổi sang tên quốc tế.

Đã trích âm từ video 87,36 giây (AAC stereo 48kHz; bản phân tích mono 16kHz). Whisper chạy cục bộ nhận ra các câu “Passport, please”, “Boarding”, “Frequent flyer”, “Attention, please”, “Enjoy the lounge”, thông báo gọi khách cuối và chào điểm đến. Mốc nhận dạng gần đúng: 0–21s câu ngắn; 22–41s nhắc khách và gọi chuyến; 42–52s lounge/cabin; khoảng 60–65s chào Jamaica; 66–76s mở chuyến London; 79–87s boarding/passport. ASR có đoạn lặp sai trên nền âm thanh khoảng giữa video, đã loại khỏi đặc tả. Các mốc ASR là khoảng chứa lời, không phải phép đo độ dài câu chính xác.

Bản dựng mới dùng 23 clip tiếng Anh tạo cục bộ bằng Microsoft Zira Desktop en-US: nhân viên nói ngắn, nhanh hơn; loa PA đọc chậm hơn, có lọc tần và vang nhẹ. Đây là giọng tổng hợp có sẵn, không phải clone hay bản xác định đúng giọng gốc. Đã tái dựng cấu trúc câu và phân vai; chưa có cơ sở để khẳng định âm sắc/ngữ điệu giống hoàn toàn với nguồn. Chỉ số âm gốc đo bằng FFmpeg: trung bình -13,6dBFS, đỉnh gần 0dBFS; đó là toàn bản mix gồm nền, không phải loudness riêng giọng.

Có 5 hiệu ứng mới: chuông loa, dấu vé, giấy vé, quà và động cơ phóng. Âm lượng hiệu ứng và giọng điều chỉnh riêng. PA có ưu tiên hơn câu cảm ơn, mỗi lời có TTL/cooldown, bỏ lời cũ khi đổi chuyến, hủy khi pause/mute và tránh bật âm ở hai tab cùng origin. Clip WAV có fade/lọc/chuẩn hóa riêng, không lấy toàn bộ âm nền TikTok vào game. Bộ nhận dạng/mô hình và bản ghi nguồn không đóng gói trong game.

Kiểm chứng 1.2: 18 test đạt, gồm ưu tiên/TTL/cooldown hàng âm, clip đúng điểm đến, hủy decode muộn sau pause, mute không bị snapshot bật lại, cùng các test gameplay/avatar. Mẫu lời tổng hợp được nhận dạng lại cục bộ, xác nhận đọc đủ “Passport, please / Boarding / Frequent flyer” và toàn thông báo SP876 đến Moon, gate A17. Đây là kiểm chứng phát âm/nội dung, không chứng nhận độ giống âm sắc với video. Nút nghe thử và trạng thái phát đã kiểm tra trong trình duyệt, console không có lỗi tại lượt kiểm tra.

Bấm Enable audio để bật âm; Preview attendant và Preview PA nghe hai kiểu lời. Recorded English giữ cùng bộ giọng giữa máy và trình duyệt; English browser voice dùng các giọng tiếng Anh thật do trình duyệt cung cấp. Voice speed / Voice tone chỉnh bản thu; với clip, tone thay đổi cùng tốc độ phát, không phải pitch-shift độc lập. Thiếu clip có giọng trình duyệt dự phòng. Giọng có thể khác nguồn; người dùng đã chọn phương án chọn giọng gần nhất vì chưa biết dịch vụ/voice ID của mẫu.

Nếu muốn khớp đúng giọng hơn, bước hữu ích tiếp theo là cung cấp tên dịch vụ/voice ID hoặc bộ file giọng gốc được phép dùng. Clip giọng sạch 5–10 giây có thể giúp đối chiếu bằng tai; chỉ riêng bản ghi TikTok có nhạc không xác định chắc chắn voice ID. Cần nghe thử trên máy phát và một thiết bị xem LIVE để chốt mix. Chưa nghiệm thu TikTok/quà/âm trên LIVE thật.

## Cập nhật 1.1 — 05/12/2026

Khuôn mặt nhân vật dùng avatar của đúng ID hành khách ở mọi vị trí: hàng chờ, café/lounge, vé, đi bộ và khoang phi thuyền. Tải ảnh từ dữ liệu TikTok, ưu tiên ảnh lớn và có các URL dự phòng; cắt giữa ảnh theo khung tròn, không kéo méo. Khi avatar thay đổi trong lúc làm vé, ảnh trên vé cũng được cập nhật. Thiếu/lỗi ảnh tạm hiện chữ cái đầu tên, không gán khuôn mặt mẫu cho người LIVE. Chế độ demo có 8 ảnh đại diện minh họa được vẽ riêng, không phải ảnh người xem thật.

Cảnh nền mới là trạm không gian với sao nhấp nháy, sao băng, vệ tinh chuyển động, hành tinh và phi thuyền. Điểm đến: MOON / MARS / SATURN / NEPTUNE. Hoạt ảnh phóng có khói, lửa động cơ, tàu nghiêng và tăng tốc lên quỹ đạo. Tạm dừng đóng băng hoạt ảnh; tùy chọn giảm chuyển động của hệ điều hành tắt chuyển động trang trí. Các luồng xếp hàng, quà, đóng dấu, lên tàu, khoang hành khách và hộ chiếu vẫn dùng cùng engine. Mã hộ chiếu cũ giữ lại; các chuyến vũ trụ thêm mã mới LUNA / MARS / RING / NEPT.

Kiểm thử bổ sung xác minh avatar đúng ID, ảnh kích thước lớn/dự phòng, cập nhật vé đang phục vụ và ảnh demo ổn định. Kết nối TikTok thật vẫn chưa được nghiệm thu.

Bản 1.0, ngày 05/12/2026. Game chạy trên Windows với Node.js 20 trở lên. Giao diện và nhân vật được vẽ mới bằng Canvas, dựa trên ảnh và video người dùng cung cấp; không sử dụng ảnh khán giả, key hay lịch sử của app cũ.

## Mở chơi thử

Nhấp đúp `MO-GAME.cmd`. Mở `http://127.0.0.1:8796/` nếu trình duyệt chưa tự mở. Bấm **Thêm 8 hành khách** để thấy đủ hạng vé, thử quà và bình luận. Có thể kéo thời gian đón khách xuống 20 giây để xem nhanh toàn bộ chu kỳ.

Máy đã được cài thư viện `tiktok-live-connector` đúng phiên bản 2.5.0. Khi chuyển máy, chạy `npm ci` hoặc để launcher cài tự động. Không mở trực tiếp index.html bằng file:// vì trình duyệt chặn module.

## Mở TikTok LIVE thật

1. Đóng đúng cửa sổ Node của SkyPort đang chạy demo. Không đóng các app TikTok khác.
2. Mở `MO-GAME-CO-KEY.cmd`, nhập SIGN_API_KEY trong cửa sổ nhập ẩn. Key chỉ nằm trong RAM của tiến trình, không được gửi vào trang web hoặc lưu vào mã nguồn.
3. Mở game, chọn **TikTok LIVE**, nhập @unique_id của tài khoản đang LIVE và bấm **Kết nối**. Game chỉ bắt đầu nhận người thật khi kết nối thành công; dữ liệu mô phỏng được bỏ khỏi phiên LIVE.
4. Người xem vào phòng/bình luận/thả tim/tặng quà sẽ được nhận diện khi connector có sự kiện tương ứng. Không suy ra người chơi từ tổng viewer count.
5. Chọn nguồn Browser/Window Capture trong OBS hoặc LIVE Studio: `http://127.0.0.1:8796/?broadcast=1`. Khung Canvas 720×1280, tỷ lệ 9:16. Bật âm ở duy nhất một tab, rồi kiểm tra tiếng trên thiết bị xem LIVE.

App không tự bật phát sóng, không mua/gửi quà và không sử dụng key từ game khác. Bản web được xuất bản chỉ là mô phỏng; TikTok connector và key chạy trên máy cục bộ.

## Luật và các hoạt ảnh đã dựng

- Người nhận diện được tự vào hàng Economy. `BAY`, `VÀO`, `JOIN` đưa người chơi về hàng; `CAFE` đưa người đang chờ sang khu café, `BAY` quay lại.
- Hai làn Economy và ưu tiên, avatar có fallback, tên, trang phục và vương miện theo hạng vé; khu café và lounge.
- Quà đơn/đợt combo 1–9 xu: Premium; 10–98: Business; từ 99: First class; từ 299: sự kiện mở thêm 80 ghế, tối đa 300. Hạng tính theo tổng xu của một sự kiện quà đã hoàn thành; không cộng các quà rời nhỏ thành hạng cao hơn. Tổng xu trong chuyến dùng để xếp thứ tự trong cùng hạng.
- Mặc định 50 ghế, đón khách 90 giây, tự phục vụ từng người khoảng 5,35 giây: hiện vé → đóng dấu BOARDED → nhân vật bước qua cầu thang lên máy bay. Khách ưu tiên xếp trước, sau đó theo tổng xu và thời điểm vào hàng. Không chen ngang người đang được đóng vé.
- Còn 20 giây hiện LAST CALL; hết giờ đóng cửa, hoàn tất khách đang phục vụ, giữ các người còn lại cho chuyến sau. Không tự tạo người đã lên máy bay.
- FINAL BOARDING → khoang máy bay 9 giây → cất cánh 9 giây → hạ cánh và dấu hộ chiếu 6,5 giây → chuyến mới. Bảng khoang vẽ tối đa 32 hành khách đại diện; tổng hành khách thực vẫn giữ đầy đủ trong engine.
- Vòng điểm đến: Jamaica → London → Tokyo → Paris. Cảnh nền, chuyến bay và cửa khởi hành thay đổi tương ứng. Các hạng vé/quà được reset khi chuyển chuyến; hộ chiếu giữ lại. Đây là lựa chọn triển khai ở phần video không thể xác định đầy đủ luật gốc.
- Tim tạo hiệu ứng trái tim; follow tạo lời chào; quà tạo hiệu ứng và nâng hạng; hành lý chạy trên băng chuyền. Thông báo tiếng Việt có chọn giọng thật từ trình duyệt, hiệu ứng âm thanh tổng hợp.
- `HỘ CHIẾU` trong bình luận phát sự kiện kiểm tra hộ chiếu; xem danh sách dấu bằng nút **Sổ hộ chiếu hành khách** trên bảng điều khiển.

## Dữ liệu và vận hành

Hộ chiếu LIVE lưu ở `data/passports-live-v1.json`, ghi sau hạ cánh và khi ngắt kết nối/dừng bằng Ctrl+C. Sao lưu tệp này nếu muốn giữ bộ sưu tập. Hộ chiếu bản web demo lưu trong localStorage riêng. Demo cục bộ không ghi đè hộ chiếu LIVE.

Hàng chờ, tiền quà trong chuyến, chống trùng sự kiện và chuyến đang dở chỉ giữ trong RAM. Khi restart máy chủ, chuyến mới bắt đầu; không có khôi phục giao dịch đang dở hay đảm bảo exactly-once qua restart. Không dùng để đối soát doanh thu hoặc trả thưởng có giá trị thật.

Mất TikTok sẽ tạm dừng game, không phạt người xem. Bấm **Ngắt LIVE**, rồi nối lại đúng tài khoản để tiếp tục. Key nhập sau khi máy chủ đã chạy không tự cập nhật tiến trình cũ. Lỗi danh mục quà không ngắt kết nối; event có giá hợp lệ vẫn được xử lý. Lỗi thiếu token ký không được diễn giải thành hết tiền/hết lượt.

Lưu ý: cập nhật HTML/CSS/JS cần tải lại trang; thay engine/server/key cần dừng đúng máy chủ, mở launcher và kết nối lại. Không tự khởi động lại khi đang LIVE. Dùng cổng 8796 riêng, không dùng chung cổng game tham chiếu.

## Kiểm chứng và giới hạn

`npm test`: kiểm tra FIFO/ưu tiên, quà trùng, dữ liệu thiếu, combo, catalog fallback, giới hạn ghế, tạm dừng, chu kỳ đóng vé/đi bộ/lên máy bay/đổi cảnh/hộ chiếu và khóa giả lập khi LIVE. Kiểm tra HTTP được thực hiện cho HTML/CSS và toàn bộ module giao diện; cú pháp JS được kiểm tra bằng Node.

Đã kiểm tra trực quan trên trình duyệt: sân khấu, thêm người, quà, nâng hạng, thêm ghế, pause/resume, gọi khách cuối. Chưa nghiệm thu bằng key/phòng TikTok thật, quà thật, âm thanh trên LIVE Studio/OBS hoặc thiết bị di động thật. Không có tài khoản/key LIVE được dùng trong quá trình xây dựng.

Video dài khoảng 88 giây chỉ cho thấy một phần game gốc. Bản này tái dựng các luồng nhìn thấy và thêm chu kỳ vận hành đầy đủ; chưa thể khẳng định giữ nguyên 100% luật, tài nguyên hoặc mọi hoạt ảnh của game gốc khi chưa có source/assets và đặc tả đầy đủ. Café là khu nghỉ, lounge hiển thị khách ưu tiên đã lên máy bay; chưa có minigame riêng ở các khu này. Không nhận diện chắc chắn từng người rời phòng.

## Nguồn

Tư liệu trực quan: hai ảnh và `Screen_Recording_20261203_121119_TikTok.mp4` do người dùng cung cấp. Hình ảnh nhân vật, vé, cảnh nền, máy bay và âm thanh tổng hợp được dựng mới trong mã; không trích xuất tài nguyên từ ứng dụng gốc. Font Google Fonts: Be Vietnam Pro và Barlow Condensed, có font hệ thống dự phòng.

Kiến trúc tham khảo bộ KNOWLEDGE-TIKTOK-LIVE của người dùng, gồm README, KNOWLEDGE, RUNBOOK, CHECKLIST và cập nhật DuckDash. Không sao chép mã game cũ, key, cookie, dữ liệu người xem hay lịch sử. Dependency bên thứ ba giữ giấy phép trong gói npm tương ứng.
