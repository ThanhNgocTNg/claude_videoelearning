# Bộ làm video elearning QTKD bằng Claude

Gói này dùng để làm video bài học cho các môn Quản trị kinh doanh (QTKD) của Rikkei Education với Claude Code. Quy trình đi từ bài đọc đến video phát hành. Đây là bản đang dùng để làm môn DA101 (tháng 12/2026).

## Trong gói có gì

| Thư mục | Nội dung |
|---|---|
| `skills/qtkd-video-elearning/` | Skill cho Claude (`SKILL.md`): quy trình, quy ước kịch bản, bộ hình kinh doanh (`engine_lib/biz.tsx`), công cụ kiểm tra kịch bản, ghép Intro/Outro, chèn nhịp dừng, quay demo thật (`cong_cu/quay_demo/`), giọng Higgs TTS 3 kèm mẫu giọng nam seed 7 (`giong_higgs/`), nhạc nền, ví dụ MAN101 |
| `engine/KS26_engine/` | Bộ máy dựng video Remotion (mã nguồn, chưa có `node_modules` và `models/`) |
| `intro_outro/` | Hai video Intro và Outro của Rikkei Education |

## Cần có trên máy

- Windows 10/11 (các lệnh trong skill viết cho PowerShell và Git Bash).
- Node.js 18 trở lên, Python 3.10 trở lên, Git.
- `python -m pip install imageio-ffmpeg soundfile` (có ffmpeg đi kèm, không cần cài riêng).
- Claude Code (ứng dụng desktop hoặc CLI) và tiện ích Claude in Chrome, để Claude tự thao tác Colab và quay demo trên Google Sheets.
- Một tài khoản Google để chạy Colab (giọng Higgs chạy trên GPU T4 miễn phí của Colab, máy không cần GPU).
- Nên có hai màn hình: Claude quay demo ở một màn, người dùng làm việc ở màn còn lại.

## Cài đặt

1. Chép skill vào chỗ Claude Code đọc được, ví dụ `%USERPROFILE%\.claude\skills\qtkd-video-elearning` (dùng cho mọi dự án), hoặc `.claude\skills\` trong thư mục dự án của bạn.
2. Chép `engine\KS26_engine` ra nơi làm việc. Máy gốc dùng `D:\Video Elearning\KS26_engine`. Sau đó cài thư viện:
   ```powershell
   cd "D:\Video Elearning\KS26_engine"; npm install
   ```
3. Chép bộ hình kinh doanh mới nhất vào bộ máy:
   ```powershell
   Copy-Item "<skill>\engine_lib\biz.tsx" "D:\Video Elearning\KS26_engine\src\lib\biz.tsx"
   ```
4. Chép `intro_outro\*.mp4` vào `D:\Video Elearning\Intro - Outro\`. Bạn cũng có thể đặt biến môi trường `VIDEO_INTRO_OUTRO` trỏ tới thư mục chứa hai tệp này. Nếu không đặt gì, `ghep_intro_outro.py` sẽ tự tìm thư mục `intro_outro` của repo.
5. (Không bắt buộc) Nếu muốn dựng bản nháp bằng giọng VieNeu trên máy, lần chạy `make_video.py` đầu tiên sẽ tải mô hình vào `KS26_engine\models\` (khoảng 540 MB). Bản phát hành dùng giọng Higgs trên Colab.

## Đường dẫn

`SKILL.md` (mục 1) ghi đường dẫn của máy gốc:

- Bộ máy dựng: `D:\Video Elearning\KS26_engine`
- Video theo môn: `D:\Video Elearning\<MÃ>\Session_XX\Lesson YY\Video\`
- Bài đọc nguồn: `D:\Tài nguyên học tập\learning_material\...`

Cách đơn giản nhất là dùng đúng các thư mục này. Nếu bạn để ở chỗ khác, sửa bảng ở mục 1 của `SKILL.md` cho khớp máy mình, hoặc nói với Claude ngay từ đầu bài nằm ở đâu.

Bài đọc, khung chương trình và slide của môn **không có trong gói**. Bạn cần tự có bản của mình rồi chỉ cho Claude chỗ để.

`SKILL.md` có nhắc tới chuẩn `video_generator` trong gói kỹ năng KS26. Mọi quy ước cần cho QTKD đã được ghi trong `SKILL.md`, nên không có gói KS26 vẫn làm được.

## Dùng thế nào

Mở Claude Code trong thư mục làm việc rồi nhắn, ví dụ: *"Làm video DA101 Session 2 Lesson 1 theo skill qtkd-video-elearning"*. Claude sẽ tự làm lần lượt các bước sau:

1. Viết kịch bản `KICH_BAN_THU_AM.md` và kiểm tra bằng `cong_cu/kiem_tra_kich_ban.py`.
2. Tạo giọng Higgs trên Colab rồi nhận về bằng `giong_higgs/may_tinh/nhan_giong_colab.py`, sau đó chèn nhịp dừng.
3. Quay demo thật trên Google Sheets, thao tác chậm, gắn đúng câu lời đọc (xem `cong_cu/quay_demo/README.md`).
4. Dựng bằng `engine/KS26_engine/scripts/make_video.py`, rồi ghép Intro/Outro.

Các quy tắc người duyệt đã chốt nằm trong `SKILL.md`:

- Mọi thao tác hay công thức được nêu trong bài đều phải có demo quay thật.
- Thao tác chậm, gõ công thức từng đoạn.
- Tiếng Anh đọc nguyên gốc.
- Xuất video 1080p.

## Giấy phép giọng Higgs

Giọng Higgs dùng theo Creator Use Grant (xem `skills/qtkd-video-elearning/giong_higgs/GIAY_PHEP.md`). Mỗi video công bố phải ghi nguồn ở mô tả bài học hoặc màn hình cuối:

> This audio was created with Boson AI's Higgs Audio — https://www.boson.ai/higgs-audio

Không đưa mô hình thành dịch vụ cho người khác dùng.
