# Công cụ quay demo thật cho RecDemo

Quy trình đã dùng cho DA101 (xem SKILL.md mục 4.4c, 4.4d):

1. Mở công cụ (Google Sheets…) trong Chrome ở **màn hình phụ** (máy gốc dùng màn trái, toạ độ x = -1920). Chuẩn bị dữ liệu mẫu trước khi quay.
2. Chạy `bash quay.sh <ten> <số giây>` trong thư mục làm việc. Trong lúc quay, Claude thao tác qua Claude in Chrome và **ghi mốc** mỗi bước bằng `Date.now()` (javascript_tool) vào tệp `rec_<ten>.marks`. Thao tác chậm: gõ công thức từng đoạn 2–4 ký tự, rê chuột 1–2 giây trước khi bấm, nghỉ 2–3 giây sau mỗi kết quả. **Không dùng Ctrl C / Ctrl V** (bộ nhớ tạm dùng chung với người dùng, có thể dán nhầm nội dung khác).
3. Chụp một khung thử để đo vùng trang web (y_top, cao), rồi `bash cat_rec.sh <ten> "<Lesson>\Video\voice\real" <y_top> <cao>`. Trên máy gốc: y_top = 178, cao = 868 (có thanh "Claude started debugging" và thanh dấu trang), khung trang 1568 × 709.
4. Viết spec JSON cho từng cảnh: `{"S04": {"cue": "cụm mở cảnh demo", "title": "...", "steps": [["cụm từ trong lời đọc", ms_bat_dau, ms_ket_thuc|null, [x,y]|null, "click|move|none", [x,y,w]|null, "thẻ bên phải"|null], ...]}}` và chạy
   `python -X utf8 gan_demo_vao_canh.py "<Lesson>\Video" rec_<ten>.mp4 709 <epoch bắt đầu> spec.json`.
   Công cụ giữ hình lý thuyết cũ (đổi tên `SNN_lt`) rồi Swap sang RecDemo tại `cue`; tự dời mốc video để luôn thấy kết quả khi lời đọc ngắn hơn thao tác. Thứ tự bước phải theo đúng thứ tự lời đọc **và** thứ tự đã quay.
5. Bước cuối của một cảnh có thể thêm `hold: <giây>` trong `scenes.tsx` để đóng băng hình sau vài giây, tránh lộ thao tác tiếp theo.
