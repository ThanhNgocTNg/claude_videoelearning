# Hướng dẫn tạo giọng thuyết minh bằng Higgs TTS 3

Giọng: nam, seed 7 (đã chọn ngày 9/12/2026). Chạy trên Google Colab vì máy không có GPU.

## Lần đầu

Không cần cài gì trên máy. Chỉ cần tài khoản Google để dùng Colab.

## Mỗi lesson (khoảng 20 phút, phần lớn là chờ)

### Trên Colab

1. Vào https://colab.research.google.com, chọn **File > Upload notebook**, chọn `colab\KS26_Higgs_tao_giong.ipynb` trong thư mục này.
2. **Runtime > Change runtime type > T4 GPU > Save.**
3. Chạy ô 1 (cài thư viện, khoảng 2 phút).
4. Chạy ô 3, bấm **Choose Files**, chọn cùng lúc:
   - `giong_mau\giong_seed7.wav`
   - kịch bản của lesson, ví dụ `...\Lesson 01 ...\Video\KICH_BAN_THU_AM.md`. Đổi tên trước cho dễ nhận, ví dụ `S01_L01.md`.
5. Chạy ô 4 rồi ô 5. Lần đầu nạp mô hình mất 2 đến 3 phút, sau đó khoảng 1 đến 2 phút mỗi cảnh. Cuối ô 5 có dòng "CẢNH BÁO" nếu có cụm nghi đọc vội hoặc sót chữ.
6. Chạy ô 6 để nghe thử. Cảnh nào chưa ổn: ở ô 5 đặt `CHI_CANH = "3,7"`, chạy lại ô 5 (mô hình đã nạp nên nhanh hơn).
7. Chạy ô 7 để tải `giong_Higgs_<ngày giờ>.zip` về thư mục Tải xuống.

### Trên máy (PowerShell)

8. Đưa giọng vào lesson:

```powershell
python "D:\Claude\Claude for Video Elearning\.claude\skills\qtkd-video-elearning\giong_higgs\may_tinh\nhan_giong_colab.py" "$HOME\Downloads\giong_Higgs_20261209_1530.zip" "D:\...\Lesson 01 - ..."
```

   Zip có nhiều lesson thì thêm `--ten S01_L01`. Giọng cũ trong `Video\voice` được sao lưu vào `Video\_to_delete\`.

9. Dựng video như trước, **không thêm `--revoice`**:

```powershell
cd "D:\Video Elearning\KS26_engine"; python scripts/make_video.py "D:\...\Lesson 01 - ..."
```

## Khi sửa lời đọc sau khi đã có giọng

Chạy kiểm tra trước khi dựng:

```powershell
python "D:\Claude\Claude for Video Elearning\.claude\skills\qtkd-video-elearning\giong_higgs\may_tinh\nhan_giong_colab.py" --kiem-tra "D:\...\Lesson 01 - ..."
```

Lệnh in ra `CHI_CANH = "..."` là các cảnh cần đọc lại trên Colab (làm lại bước 4 đến 8 với `CHI_CANH` đó). Nếu dựng luôn mà không đọc lại, `make_video.py` sẽ tự thay các cảnh đó bằng giọng VieNeu cũ.

## Ghi nguồn

Video công bố cần ghi: *This audio was created with Boson AI's Higgs Audio — https://www.boson.ai/higgs-audio* (xem `GIAY_PHEP.md`).

## Lỗi thường gặp

| Hiện tượng | Cách xử lý |
|---|---|
| "Chưa có GPU" | Runtime > Change runtime type > T4 GPU, chạy lại từ ô 1 |
| Colab báo hết hạn mức GPU | Đợi vài giờ hoặc dùng tài khoản Google khác. Bật ô 2 (lưu Drive) để không mất phần đã đọc |
| Colab bị ngắt giữa chừng | Chạy lại ô 1, 3, 4, 5. Nếu đã bật ô 2, các cảnh đã đọc được bỏ qua |
| Cảnh báo "audio_head.weight MISSING" khi nạp mô hình | Bình thường, bỏ qua |
| Một câu bị đọc vội hoặc thiếu chữ | Đọc lại cảnh đó bằng `CHI_CANH`. Vẫn lỗi thì tách câu đó thành hai câu ngắn trong kịch bản |
