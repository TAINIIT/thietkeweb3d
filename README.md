# MỘC RANG PHÁT TÀI · Thưởng Cà

Mở `index.html` và chọn **Thưởng Cà** trên thanh điều hướng. Trên điện thoại, mục này nằm trong nút **Menu**. Có thể mở trực tiếp `thuong-ca.html`.

Trang Thưởng Cà kể chuyện pha cà phê sữa đặc bên hồ qua sáu cảnh, gồm chuẩn bị, rót sữa, ủ cà phê, pha phin, khuấy với đá và thưởng thức. Cuộn đến bước pha phin để thấy giọt cà phê rơi và tạo gợn trong ly. Khi hệ điều hành bật giảm chuyển động, nền và lá đứng yên, còn giọt và gợn trong ly đi theo vị trí cuộn.

Ảnh phong cảnh và lon sữa là ảnh minh họa tạo bằng ImageGen. Mỗi cảnh có ba lớp WebP và phiên bản nhẹ cho điện thoại. Mô hình phin và túi cà phê trên trang chủ dùng Three.js. Trang Thưởng Cà tạo độ sâu 2.5D theo workflow [Nano Banana Parallax](https://github.com/google-gemini/demolab/tree/main/skills/nano-banana-parallax). Chi tiết nguồn ảnh ghi trong `nguon-anh.txt`.

Để xem qua HTTP, chạy lệnh sau trong thư mục dự án rồi mở `http://127.0.0.1:8764/`.

```sh
python -m http.server 8764 --bind 127.0.0.1
```
