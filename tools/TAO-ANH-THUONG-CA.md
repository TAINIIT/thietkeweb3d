# Dựng ảnh Thưởng Cà bằng Nano Banana Parallax

Giữ bốn cảnh của công thức. Khung dựng chung 3840 × 2160, ánh nắng sớm chiếu từ trên phải, hơi sương thấp, gỗ nâu ấm và xanh ô liu. Chừa khoảng tối, ít chi tiết ở bên trái để đặt chữ trên desktop. Đặt vật chính trong vùng giữa và chừa độ dịch khi cắt khung dọc.

| Cảnh | Nền `z-scene` | Trung cảnh `z-mid` | Tiền cảnh `z-near` |
|---|---|---|---|
| Bên hồ | Hồ sen, hàng cây và sương sớm | Bàn gỗ với ly, phin inox và lon sữa Ông Thọ minh họa | Cỏ và vài bông hoa ở góc mép dưới |
| Rót sữa | Cùng mặt hồ và vườn, góc nhìn sát bàn hơn | Mép bàn, ly trong, tay nghiêng lon và dòng sữa khớp miệng ly | Vài lá nhòe sát viền, tránh tay và lon |
| Pha phin | Mặt hồ và tán cây ngoài nét | Phin và ly ở góc nhìn ngang, khoảng trống dưới phin để đặt giọt động và gợn | Một cụm lá nhỏ ở mép phải, tránh kính và vùng chữ |
| Thưởng thức | Hồ sen nhìn rộng hơn, chừa mặt nước rõ để đặt gợn | Ly cà phê sữa đá và phin trên cùng bàn gỗ | Cỏ và lá ở hai mép, thưa ở vùng ly |

Chuyển từ cảnh rộng đến thao tác trên bàn, tiến sát giọt cà phê, rồi lùi ra ly đá và mặt hồ. Giữ hướng ánh sáng, cao độ mặt bàn và vị trí tương đối của các vật qua các cảnh. Dùng mặt nước để nối gợn trong ly với gợn hồ.

## Pipeline

Chạy từ thư mục project. Đặt `GEMINI_API_KEY` hoặc `GOOGLE_API_KEY` trong môi trường Windows. Đặt file `.env` bên ngoài project nếu dùng `node --env-file`. Các lệnh mẫu dưới đây minh họa cảnh đầu. Tạo thư mục `work/thuong-ca` và `assets/thuong-ca/layers` trước khi chạy.

```powershell
$pipeline = 'tools/demolab/skills/nano-banana-parallax/scripts/layer_pipeline.mjs'
$backgroundPrompt = 'Photoreal editorial dawn at a quiet Vietnamese lotus pond. Landscape 16:9. Soft golden light from upper right, low mist above calm pond, muted olive trees and reeds. Keep left 45 percent calm and dark for tall copy, keep lower center-right open and softly lit for a wooden table composite. No table, coffee props, text, logos, or close foliage.'
node $pipeline generate --background opaque --prompt $backgroundPrompt --out work/thuong-ca/s1-scene.png
node $pipeline export-base --src work/thuong-ca/s1-scene.png --out assets/thuong-ca/layers/s1-scene-3840.webp
```

Xem ảnh nền trước khi tạo trung cảnh và tiền cảnh. Dùng `generate --background transparent --ref work/thuong-ca/s1-scene.png` cho hai lớp, yêu cầu khung alpha trong suốt ngoài vật thể và giữ góc máy, tỷ lệ, ánh sáng như ảnh nền. Xuất bằng `clean-rgba`, kiểm tra bằng `inspect-alpha`, rồi kiểm tra cả lớp ghép trên desktop và mobile. Lặp lại cho các cảnh còn lại. Tham khảo lệnh trong [SKILL.md](demolab/skills/nano-banana-parallax/SKILL.md).

## QA tương phản

Chạy preview cục bộ trên cổng 8764 theo README, sau đó chạy:

```powershell
$capture = 'tools/demolab/skills/nano-banana-parallax/scripts/qa_capture.mjs'
node $capture --url 'http://127.0.0.1:8764/thuong-ca.html' --out-dir "$env:TEMP/thuong-ca-nano-qa" --chapters '0.00,0.06,0.37,0.68,0.98' --transitions '0.099:0.313,0.412:0.626,0.725:0.94'
```

Các mốc là phần trăm quãng cuộn của bản hiện tại. Khi thay vị trí chuyển cảnh, tính lại các mốc và truyền `--transitions` để lấy thêm ảnh hai phía của mỗi điểm chuyển. Giữ ảnh nguồn, repo công cụ và kết quả QA ngoài các tệp tĩnh gửi lên hosting.
