# Bàn giao cho Gemini 4 · MỘC RANG PHÁT TÀI — Thưởng Cà

**Yêu cầu dành cho Gemini**  
Hãy tiếp tục trên project Thưởng Cà hiện có. Dùng skill Nano Banana Parallax trong repo Demolab đã clone để tạo bộ ảnh Gemini 4K ba lớp, tích hợp vào câu chuyện pha cà phê sữa đặc bên hồ và chạy lại QA tương phản. Thực hiện đến khi xem được bản cập nhật qua trình duyệt. Nếu bước tạo ảnh bị chặn, báo chính xác nguyên nhân và kết quả đã xác minh.

## Phạm vi chỉnh sửa

- Project được phép sửa nằm tại `D:\03. Ca Nhan\03. NBS\030. Thiết kế giao diện website\moc-rang-phat-tai-thuong-ca`.
- Giữ nguyên hai thư mục bài nộp 2D, 3D và hai ZIP trong `D:\03. Ca Nhan\03. NBS\030. Thiết kế giao diện website\Bai nộp cuối khóa`. Giữ nguyên các bản website cũ nằm cạnh project Thưởng Cà.
- Giữ thương hiệu **MỘC RANG PHÁT TÀI** và menu **Thưởng Cà**. Trên mobile, mục này nằm trong **Menu**. Giữ liên kết xem Robusta Đậm và chức năng phin 3D, xoay túi và đổi bao bì trên trang chủ.

## Hiện trạng đã xác minh

| Hạng mục | Vị trí và tình trạng |
|---|---|
| Trang chủ và menu | `index.html` dẫn đến `thuong-ca.html`. Có thể mở `thuong-ca.html` trực tiếp bằng cách nhấp đúp. |
| Trang câu chuyện | `thuong-ca.html`, `thuong-ca.css`, `thuong-ca.js`. Cảnh pha phin ở `#pha-phin`, cảnh thành phẩm ở `#thuong-thuc`. |
| Ảnh đang dùng | `assets/thuong-ca/` chứa ảnh minh họa ImageGen 1536 × 1024, bản WebP nhẹ cho mobile và một lớp lá có alpha. Bộ ảnh Gemini 4K ba lớp chưa được tạo. |
| Chuyển động | Giọt cà phê và gợn trong ly chạy theo vị trí cuộn ngay khi đến cảnh pha phin. Cuộn ngược phát ngược. Giao diện hiện tại đã bỏ nút bật chuyển động. Với tùy chọn giảm chuyển động của hệ điều hành, nền và lá đứng yên, còn giọt và gợn trong ly vẫn ăn theo thao tác cuộn. |
| Demolab | `tools/demolab`, commit `482f4ef`. Đọc `tools/demolab/skills/nano-banana-parallax/SKILL.md`. Các script `layer_pipeline.mjs` và `qa_capture.mjs` nằm trong thư mục `scripts` của skill. Dependencies và Chromium QA đã cài trên máy cũ. |
| QA | Bộ QA chính thức từng đạt **10/10** kiểm tra tương phản desktop, **33** ảnh chụp, **0** lỗi trang hoặc tải ảnh. Báo cáo này ghi nhận bản ImageGen trước lần chỉnh chuyển động mặc định, ở `C:\Users\taini\AppData\Local\Temp\thuong-ca-nano-qa-final\qa_report.json`. Sau lần chỉnh đó, thao tác cuộn mặc định đã được kiểm tra lại ở 390 × 844, 768 × 1024 và 1440 × 900, kể cả mở từ `file://`. Cần chạy lại QA tương phản sau khi thay ảnh. |

## Việc còn lại

1. **Xác nhận quyền dùng API.** Lần rà soát khi bàn giao chưa thấy `GEMINI_API_KEY` hoặc `GOOGLE_API_KEY` trong môi trường Windows. Kiểm tra chỉ theo trạng thái có hay chưa. Nếu thiếu, hướng dẫn chủ dự án đặt khóa trên máy hoặc dùng file `.env` bên ngoài project. Gói Google AI Pro trong Gemini Apps và hạn mức thanh toán Gemini API được quản lý riêng. Khi Gemini chỉ chạy trong trình duyệt và chưa có quyền đọc thư mục Windows hoặc chạy lệnh, cần mở project bằng môi trường có quyền đó để thực hiện. Giữ khóa ngoài chat, mã nguồn, tài liệu, ảnh chụp và bản phát hành.
2. **Tạo ảnh thật bằng pipeline Gemini.** Đọc [bản phân cảnh và lệnh pipeline](tools/TAO-ANH-THUONG-CA.md). Kiểm tra model ID và quyền gọi model của dự án API trước khi chạy cả loạt. Dựng cảnh đầu trước theo đúng trình tự `generate` nền → xem bố cục → `generate` hai lớp alpha có ảnh nền làm tham chiếu → `export-base` hoặc `clean-rgba` theo loại ảnh → `inspect-alpha`. Mỗi cảnh dùng ba mặt phẳng cùng khung **3840 × 2160**, gồm nền kín, trung cảnh alpha và tiền cảnh alpha. Xác minh kích thước, alpha và bố cục thật của từng lớp. Nếu API có tính phí, xác nhận ngân sách với chủ dự án trước khi chạy hàng loạt.
3. **Tích hợp bốn cảnh.** Mở cảnh khu vườn có hồ sen và bàn pha. Cảnh hai rót sữa đặc Ông Thọ. Cảnh ba nhìn gần phin và ly, đặt điểm rơi khớp mặt cà phê. Cảnh bốn kéo góc nhìn rộng để lộ ly đá và mặt hồ. Giữ hướng nắng và tỷ lệ vật thể xuyên suốt. Dùng ba lớp với tốc độ cuộn khác nhau, chừa vùng chữ dễ đọc, giữ hiệu ứng giọt rơi và gợn hoạt động mặc định như hiện tại. Xuất bản WebP phù hợp cho mobile. Giữ các ảnh đang dùng cho đến khi bản 4K được kiểm chứng.
4. **Chạy lại QA trên bản tích hợp.** Từ thư mục project, chạy `python -m http.server 8764 --bind 127.0.0.1` nếu chưa có preview. Dùng lệnh `qa_capture.mjs` trong tài liệu phân cảnh và cập nhật các mốc `--chapters` cùng `--transitions` theo bố cục thực tế. Kiểm tra tương phản desktop 1440 × 900 và 1366 × 768, bố cục mobile 390 × 844 và 768 px, các khung chuyển tiếp và chế độ giảm chuyển động. Các tham số `?p=…`, `?screenshot=1`, `?reducedMotion=1` là giao diện dành cho QA. Riêng kiểm tra hành vi thực tế với hệ điều hành bật giảm chuyển động, mở trang bình thường và cuộn đến phin.
5. **Bàn giao bản xem được.** Cung cấp đường dẫn trang Thưởng Cà, danh sách ảnh Gemini và kích thước đã kiểm chứng, cùng báo cáo QA của chính bản cập nhật. Xác nhận menu, bốn cảnh, giọt và gợn tự chạy khi cuộn, cuộn ngược, liên kết sản phẩm, mở trực tiếp và preview HTTP. Ghi rõ phần nào còn chờ nếu chưa có ảnh Gemini hoặc chưa chạy được QA.

## Dấu kiểm cho hai ZIP cũ

| File | SHA-256 lúc bàn giao |
|---|---|
| `MOC-RANG-PHAT-TAI-NHOM-6.zip` | `093AB25B728AC100EAA6FB40B59089A2E2F2E1FA3C2512F5445E8B5BADBCD0C2` |
| `MOC-RANG-PHAT-TAI-NHOM-6-3D.zip` | `941ACAC5A86826F88A05422E2289707AF18B30E38235072C44E553B9C07D438D` |
