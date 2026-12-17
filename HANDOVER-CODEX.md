# Bàn giao cho Codex · MỘC RANG PHÁT TÀI — Mở rộng Thưởng Cà (Thêm 10 ảnh + Chuẩn 2.5D Google DemoLab)

## 1. Mục tiêu dành cho Codex

Mở rộng trang **Thưởng Cà** (`thuong-ca.html`, `thuong-ca.css`, `thuong-ca.js`) bằng cách **tạo và tách thêm 10 ảnh mới** (nâng chiều sâu câu chuyện pha cà phê sữa đá bên hồ lên chuẩn đầy đủ 6–7 nhịp / bổ sung lớp `z-mid`, `z-near` và `z-wipe` chuyển cảnh vật lý một chiều như `tools/demolab/skills/nano-banana-parallax/SKILL.md`), nhưng **không cần Gemini API key**.

Sau khi hoàn tất:
- Toàn bộ cảnh mới chạy mượt trên sân khấu cố định `16:9` (`.taste-stage` + `.taste-stage169`).
- Mỗi cảnh có đủ 3 lớp chuyển động khác tốc độ (`z-scene`, `z-mid`, `z-near`), chuyển cảnh một chiều (`clip-path`), phản hồi chuột (`pointer: fine`), và giữ nguyên giọt cà phê + gợn trong ly chạy theo cuộn kể cả khi bật `prefers-reduced-motion: reduce`.
- Đạt **100% PASS** kiểm thử tương phản pixel (`qa_capture.mjs`) ở cả `1440×900` và `1366×768`, kiểm tra hiển thị `390×844` mobile, `0` lỗi console/ảnh vỡ.

---

## 2. Phạm vi & Ràng buộc bất di bất dịch

- **Thư mục được phép sửa:** `D:\03. Ca Nhan\03. NBS\030. Thiết kế giao diện website\moc-rang-phat-tai-thuong-ca`.
- **TUYỆT ĐỐI KHÔNG SỬA:**
  - Hai thư mục bài nộp 2D, 3D và hai file ZIP trong `D:\03. Ca Nhan\03. NBS\030. Thiết kế giao diện website\Bai nộp cuối khóa\` (`MOC-RANG-PHAT-TAI-NHOM-6.zip` SHA-256: `093AB25B728AC100EAA6FB40B59089A2E2F2E1FA3C2512F5445E8B5BADBCD0C2`; `MOC-RANG-PHAT-TAI-NHOM-6-3D.zip` SHA-256: `941ACAC5A86826F88A05422E2289707AF18B30E38235072C44E553B9C07D438D`).
  - Các thư mục/bản web cũ nằm cạnh project này.
- **Giữ nguyên trên trang chủ (`index.html`) & liên kết chéo:**
  - Thương hiệu **MỘC RANG PHÁT TÀI**, menu **Thưởng Cà** (trên mobile nằm trong **Menu**), liên kết `Xem Robusta Đậm` (`index.html#robusta-dam`), chức năng phin 3D (`Xem-pha-phin-3D.html`), xoay túi và đổi bao bì.
- **Giữ nguyên 9 ảnh gốc:** Không xóa `assets/thuong-ca/{pond,milk,drip,finish,foliage}*.webp`. Toàn bộ lớp mới lưu trong `assets/thuong-ca/layers/`.
- **Không lưu file tạm `work/` hoặc kết quả QA vào thư mục project** khi bàn giao.

---

## 3. Hiện trạng đã hoàn thành trước bàn giao

| Thành phần | Vị trí & Tình trạng |
|---|---|
| Trang câu chuyện | `thuong-ca.html`, `thuong-ca.css?v=5`, `thuong-ca.js?v=5`. Đã chuyển sang kiến trúc **fixed stage** (`.taste-stage` `position: fixed; inset: 0;`) + **shared `16:9` overscan** (`.taste-stage169`) + scroll-spacer `.taste-track`. |
| Bộ 24 ảnh lớp hiện có | `assets/thuong-ca/layers/s{1..4}-{scene,mid,near}-{3840,1280}.webp` (12 ảnh 4K `3840×2160` + 12 ảnh mobile `1280×720`). |
| Nguồn dữ liệu lớp hiện tại | `z-scene` (nền vẽ bù bằng `SimpleLaMa` CPU), `z-mid` (tách chủ thể bằng `rembg` `birefnet-general-lite`), `z-near` (4 lớp tiền cảnh RGBA qua `layer_pipeline.mjs clean-rgba`). |
| Chuyển động & Tương tác | Ẩn header ở `p = 0` (`inert`), hiện khi cuộn; chữ bìa `THƯỞNG CÀ` kẹp giữa `z-scene` và `z-mid`/`z-near`; parallax 3 tốc độ + theo chuột (`pointer: fine`) + rack-focus ở Cảnh 2–3; giọt & gợn `#pha-phin` khóa trong `s3-mid` (`64.2%`, `52.8%`) chạy cả tiến/lùi khi cuộn và dưới `prefers-reduced-motion: reduce`. |
| Môi trường đã cài sẵn trên máy | Node `v22.17.0`, Python `3.12.10` (`rembg[cpu]`, `birefnet-general-lite`, `simple-lama-inpainting`, `opencv-python`, `pillow`), `tools/demolab/skills/nano-banana-parallax/scripts/node_modules` (`sharp`, `playwright` + Chromium). |
| QA gần nhất | Đạt **10/10** kiểm tra tương phản pixel (`1440×900` và `1366×768`), **33** ảnh chụp, **0** lỗi runtime/ảnh (`%TEMP%\thuong-ca-free-3plane-qa\qa_report.json`). |

> **Lưu ý môi trường Windows của chủ dự án:** Windows trên máy đang tắt *Animation effects* (`MinAnimate = 0`), nên trình duyệt mặc định có `prefers-reduced-motion: reduce = true`. Giữ nguyên quy tắc barem (tắt parallax nền/lá khi OS bật giảm chuyển động, vẫn giữ giọt & gợn theo cuộn) và nhắc chủ dự án bật *Animation effects* nếu muốn xem hiệu ứng trên trình duyệt cá nhân.

---

## 4. Kế hoạch bổ sung 10 ảnh mới (Không cần Gemini API key)

Codex sử dụng công cụ sinh ảnh của mình (hoặc ảnh dựng 16:9 kết hợp quy trình tách lớp offline bên dưới) để tạo **10 ảnh mới** theo đúng **Style Anchor** thống nhất của bộ ảnh hiện tại:
> *"Photorealistic 35mm editorial dawn photograph at a Vietnamese lotus pond garden, warm golden morning sunlight from upper-right, low mist over calm olive-green water, weathered dark teak wood, natural depth of field. Keep left 45% dark and calm for Vietnamese typography."*

### Phân bổ 10 ảnh đề xuất (bám sát quy trình `SKILL.md`):
1. **Thêm 2 cảnh câu chuyện mới (6 ảnh = 2 cảnh × 3 lớp `scene` / `mid` / `near`):**
   - **Cảnh A — Ủ cà phê (`#u-ca-phe`, chèn giữa `Rót sữa` và `Pha phin`):**
     - `s2b-scene`: Nền hồ sen sương sớm (cùng góc nhìn gần bàn).
     - `s2b-mid` (RGBA): Tay rót 20 ml nước sôi từ ấm cổ ngỗng vào phin inox đặt trên ly đã có sữa đặc (giữ làn hơi ấm nhẹ tự nhiên, không vẽ khói giả bằng CSS).
     - `s2b-near` (RGBA): Nhánh lá cà phê/lá vườn mờ nhẹ sát mép phải.
   - **Cảnh B — Khuấy đều & Thêm đá (`#them-da`, chèn giữa `Pha phin` và `Thưởng thức`):**
     - `s3b-scene`: Nền hồ sen ánh nắng sáng rõ hơn.
     - `s3b-mid` (RGBA): Ly cà phê sữa đang khuấy xoáy cùng muỗng inox và vài viên đá trong đặt trên bàn gỗ.
     - `s3b-near` (RGBA): Cụm cỏ/lá sen sát viền dưới-phải, chừa vùng chữ bên trái.
2. **Thêm 2 lớp chuyển cảnh vật lý `z-wipe` (2 ảnh RGBA) để nâng cấp chuyển cảnh một chiều:**
   - `wipe-column-3840.webp` (RGBA): Cột gỗ / thân cây vườn Việt Nam đứng dọc toàn chiều cao ở dải giữa 30% khung hình, hai bên trái/phải trong suốt hoàn toàn — dùng cho chuyển cảnh quét ngang (`clip-path` khóa theo cạnh cột gỗ, không double-exposure).
   - `wipe-leaves-3840.webp` (RGBA): Cặp tán lá sen/lá vườn đối xứng tách đôi từ giữa ra hai mép trái/phải 25%, giữa 50% trong suốt — dùng mở màn sang cảnh cuối `Thưởng thức`.
3. **Thêm 2 ảnh chi tiết/biến thể `z-mid` nâng cao (2 ảnh RGBA):**
   - `s1-mid-kettle-3840.webp` (RGBA): Đĩa/muỗng & hạt Robusta Đậm rang mộc đặt tách lớp cạnh phin ở Cảnh 1 để tăng chiều sâu khi rê chuột.
   - `s4-mid-lotus-3840.webp` (RGBA): Bông sen hồng nổi gần mặt nước ở trung cảnh Cảnh 4 tạo thêm bậc độ sâu giữa mặt hồ (`z-scene`) và bàn cà phê.

*(Tổng cộng: `6 + 2 + 2 = 10 ảnh`, toàn bộ xuất đủ 2 độ phân giải `3840×2160` và `1280×720` WebP.)*

---

## 5. Quy trình kỹ thuật bắt buộc cho 10 ảnh mới

### Bước 1 — Tách lớp RGBA & Vẽ bù nền (miễn phí, offline)
- Tách chủ thể (`z-mid`, `z-near`, `z-wipe`) thành PNG RGBA bằng `rembg` (`birefnet-general-lite`) hoặc key nền chroma `#FF00FF` + khử viền màu bằng OpenCV.
- Nếu tách từ ảnh tổng hợp có nền phía sau, dùng `SimpleLaMa` (nhớ ép `torch.jit.load(..., map_location=torch.device("cpu"))` vì máy dùng CPU) để xóa chủ thể khỏi `z-scene` nhằm tránh bóng ma khi parallax.

### Bước 2 — Chạy qua Pipeline của Google DemoLab (`layer_pipeline.mjs`)
Chạy từ thư mục project:
```powershell
$pipe = 'tools/demolab/skills/nano-banana-parallax/scripts/layer_pipeline.mjs'
# Ảnh nền kín 16:9:
node $pipe export-base --src "<work>\s2b-scene.png" --out "assets/thuong-ca/layers/s2b-scene-3840.webp"
# Lớp RGBA trong suốt:
node $pipe clean-rgba --src "<work>\s2b-mid.png" --bleed 12,16,14 --out "assets/thuong-ca/layers/s2b-mid-3840.webp"
node $pipe inspect-alpha --src "assets/thuong-ca/layers/s2b-mid-3840.webp"
```
- Xác nhận `inspect-alpha` đạt độ trong suốt sạch, các lớp mép màn hình bám đúng biên (`anchored outer borders`) và không bị cắt lơ lửng giữa khung hình.
- Xuất thêm bản `1280×720` WebP (`quality: 82`, `alphaQuality: 95, exact: true`) cho mobile bằng `sharp`.

### Bước 3 — Tích hợp vào `thuong-ca.html`, `thuong-ca.css`, `thuong-ca.js`
1. Đặt toàn bộ cảnh mới vào `.taste-stage` dùng chung `.taste-stage169` (`max(106cqw, 188.444cqh)` × `max(106cqh, 59.625cqw)`).
2. Cập nhật `TRANSITIONS` trong `thuong-ca.js` tương ứng với số cảnh mới và `.taste-track` (`height: ...svh`) cùng các anchor `#u-ca-phe`, `#pha-phin`, `#them-da`, `#thuong-thuc`.
3. Chuyển cảnh bằng `z-wipe` phải khóa `incoming.style.clipPath` đúng vào thân cột gỗ (`solid X band` từ `inspect-alpha`) hoặc mở hai tán lá đối xứng, tuyệt đối không để cảnh sau chớp trước khi wipe bắt đầu (`start - 0.001` và `start`).
4. Chỉ giữ tối đa `<= 6` texture 4K active cùng lúc (`visibility: hidden` cho cảnh ngoài cửa sổ hiển thị).
5. Cập nhật `nguon-anh.txt` ghi rõ nguồn 10 ảnh mới và công cụ xử lý.

---

## 6. Kiểm thử QA bắt buộc trước khi bàn giao lại

1. Đảm bảo preview HTTP cục bộ đang chạy:
   ```powershell
   python -m http.server 8764 --bind 127.0.0.1
   ```
2. Tính lại đúng các mốc `--chapters` và `--transitions` theo `TRANSITIONS` mới rồi chạy:
   ```powershell
   $capture = 'tools/demolab/skills/nano-banana-parallax/scripts/qa_capture.mjs'
   node $capture --url "http://127.0.0.1:8764/thuong-ca.html" --out-dir "$env:TEMP\thuong-ca-codex-qa" --chapters "<các mốc nghỉ>" --transitions "<các cặp start:end>" --cover-allow-busy-bg
   ```
3. **Điều kiện đạt:**
   - Tất cả kiểm tra tương phản desktop (`1440×900` và `1366×768`) **PASS 100%** (không lỗi `last_line` hay `bg_std`).
   - Ảnh biên chuyển cảnh (`pre`, `start`, `25%`, `50%`, `95%`) không chớp khung, không bóng ma hai lớp.
   - Kiểm tra `390×844` mobile không đè chữ, không đè nút header lên vật thể chính.
   - Kiểm tra mở trực tiếp `file://` với `reducedMotion: 'reduce'` xác nhận giọt và gợn `#pha-phin` vẫn chạy tiến/lùi theo cuộn, `0` lỗi JS, `0` ảnh vỡ.
   - Xác nhận SHA-256 hai file ZIP trong `Bai nộp cuối khóa\` không thay đổi.
