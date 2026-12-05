# SkyPort LIVE — du lịch vũ trụ tương tác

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
