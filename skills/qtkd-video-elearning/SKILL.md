---
name: qtkd-video-elearning
description: Sản xuất video elearning cho các môn ngành Quản trị kinh doanh (QTKD) của Rikkei Education, trọn quy trình cho một Lesson hoặc cả Session - đọc bài đọc, viết kịch bản thu âm giọng giảng bài, tạo giọng thuyết minh Higgs TTS 3 (giọng nam seed 7, chạy trên Google Colab), dựng cảnh hoạt hình Remotion bằng bộ máy KS26 cùng bộ hình kinh doanh (ma trận, phễu, quy trình, KPI, biểu đồ, ảnh quay công cụ), soát khung hình, ghép Intro/Outro. Dùng khi được yêu cầu làm, sửa, lồng tiếng hoặc dựng video bài học cho các môn QTKD như MAN101, MKT101, DA101, BI301, SEL101, PRJ101, SSK101-103, AI101.
---

# Video elearning ngành Quản trị kinh doanh (QTKD)

Skill này gộp ba nguồn đã chạy thật thành một quy trình riêng cho QTKD:

| Nguồn | Lấy gì |
|---|---|
| Bộ máy KS26 (`KS26_video_remotion`, bản cài ở `D:\Video Elearning\KS26_engine`) và chuẩn `video_generator` của gói KS26 | Kịch bản `KICH_BAN_THU_AM.md` → `scenes.tsx` → `make_video.py`; mốc `at('cụm từ')`; khung, màu, cỡ chữ, phụ đề; năm chặng của một bài |
| Skill giọng `KS26_giong_doc_Higgs_TTS3` (chép trọn vào `giong_higgs/`) | Giọng thuyết minh Higgs TTS 3, nhân bản giọng nam seed 7, tạo trên Colab T4 rồi nhận vào lesson |
| Skill `rikkei-video-script` và video DA101 S02 L02 (đã dựng) | Quy ước riêng của QTKD: câu mở có Rikkei Education, phân biệt quan sát / giả thuyết / dự kiến, dữ liệu giả định nói rõ, demo công cụ bằng ảnh quay thật, Intro/Outro |

Phần riêng của skill này: bộ hình kinh doanh `engine_lib/biz.tsx`, công cụ `cong_cu/kiem_tra_kich_ban.py` và `cong_cu/ghep_intro_outro.py`, mẫu `mau/vi_du_MAN101/`.

Khi skill này khác `video_generator` của KS26 thì skill này thắng cho môn QTKD; điều không nói ở đây thì theo `video_generator` (`D:\Video Elearning\.claude\skills\goi_ky_nang_hoc_lieu_KS26\goi_ky_nang_hoc_lieu_KS26\skills\video_generator\SKILL.md`).

## 1. Vị trí tệp

| Thứ | Đường dẫn |
|---|---|
| Bài đọc QTKD (nguồn nội dung) | `D:\Tài nguyên học tập\learning_material\output\pms\QTKD K26\<MÃ> - <Tên>\Session XX - <Tên>\Bai_Doc\<MÃ>_SXX_LXX_Reading.md` (có cả `QTKD K25`; ưu tiên khóa mới nhất và nói rõ đã dùng khóa nào). Nguồn phụ: `C:\Users\Admin\Documents\Codex\MAN101\<MÃ>\readings\Session_XX\` |
| Khung chương trình | `D:\Tài nguyên học tập\learning_material\documents\<MÃ> - <Tên>.xlsx` |
| Slide (tham khảo thứ tự ý) | `C:\Users\Admin\Documents\Codex\Slide\Output\<MÃ>_Theo_Session\<MÃ>_Session_XX.pptx` |
| Bộ máy dựng (đã `npm install`) | `D:\Video Elearning\KS26_engine` |
| Thư mục làm việc của một lesson | `D:\Video Elearning\<MÃ>\Session_XX\Lesson YY\Video\` |
| Video phát hành | `D:\Video Elearning\<MÃ>\Session_XX\<MÃ>_SXX_LYY_Video.mp4` |
| Intro / Outro | `D:\Video Elearning\Intro - Outro\` (2 tệp mp4) |

Chỉ dùng `*_Reading.md`, khung chương trình và slide làm nội dung. Không dùng Quiz, Essay, BTVN, BTTH. Không tìm thấy bài đọc của lesson thì báo đã tìm ở đâu và dừng hỏi, không tự viết nội dung.

Các môn QTKD K26 đã biết: AI101 AI Foundation, BI301 Business Intelligent, DA101 Data Analyst Foundation, MAN101 Quản trị học, MKT101 Digital Marketing, PRJ101 Dự án kinh doanh số 1 (Bán hàng số), SEL101 Kỹ năng bán hàng thực chiến, SSK101 Học tập chủ động và phát triển bản thân, SSK102 Tin học ứng dụng, SSK103 Tư duy phân tích. K25 có thêm AI301, DA301, SKL104, SKL105.

## 2. Cài một lần

1. Chép bộ hình kinh doanh vào bộ máy (chỉ thêm tệp, không sửa tệp cũ):
   ```powershell
   Copy-Item "<skill>\engine_lib\biz.tsx" "D:\Video Elearning\KS26_engine\src\lib\biz.tsx"
   ```
   Sửa `biz.tsx` trong skill thì chép lại. Không đổi tên hay sửa `ui.tsx`, `dsa.tsx`, `theme.ts` của bộ máy.
2. Python 3.10+ có `imageio-ffmpeg` (để ghép Intro/Outro): `python -m pip install imageio-ffmpeg`.
3. Tài khoản Google để chạy Colab (giọng Higgs). Không cần GPU trên máy.

## 3. Quy trình cho một lesson (làm từng lesson theo thứ tự)

| Bước | Việc | Ai | Kết quả |
|---|---|---|---|
| 1. Chuẩn bị | Mở khung chương trình, bài đọc của lesson, kịch bản đã chốt của lesson trước. Ghi danh sách "phải nhất quán": nhân vật và vai, doanh nghiệp tình huống, dữ liệu nhỏ, thuật ngữ, con số | Claude | danh sách nhất quán |
| 2. Dàn ý | Chia lesson thành 8-12 cảnh theo năm chặng (mục 4.1), mỗi cảnh một câu hỏi. Gửi dàn ý kèm dạng hình dự kiến của từng cảnh khi lesson mới mở môn | Claude | dàn ý |
| 3. Kịch bản | Viết `KICH_BAN_THU_AM.md` (mục 5). Người duyệt gửi bản viết lại thì giữ nguyên văn, chỉ sửa tối thiểu để qua kiểm tra và liệt kê từng chỗ sửa | Claude | kịch bản |
| 4. Kiểm kịch bản | `python -X utf8 cong_cu\kiem_tra_kich_ban.py "<Lesson>"` đạt 0 lỗi; báo số tiếng, thời lượng ước tính, danh sách từ tiếng Anh cần nghe thử | Claude | đạt |
| 5. Hình | Viết `scenes.tsx` theo bảng hình (mục 7), chạy lại bước 4 (kiểm cả cụm mốc) và `make_video.py --no-render` (TypeScript) | Claude | `scenes.tsx` |
| 6. Giọng | Tạo giọng Higgs trên Colab, nhận vào lesson (mục 8) | Người dùng (Claude hướng dẫn, hoặc làm qua trình duyệt khi được cho phép) | `Video\voice\` |
| 7. Dựng | `make_video.py "<Lesson>"` trong `KS26_engine` (không `--revoice`) | Người dùng hoặc Claude trên máy người dùng | `Video\video.mp4`, `review\sheet.jpg` |
| 8. Soát khung hình | Xem `review\sheet.jpg` và cắt thêm khung các pha vừa đổi (mục 9); sửa, dựng lại | Claude | không lỗi hình |
| 9. Ghép | `cong_cu\ghep_intro_outro.py` ra video phát hành; ghi nguồn Higgs (mục 10) | Claude hoặc người dùng | mp4 phát hành |
| 10. Báo lại | Nguồn bài đọc đã dùng, chỗ đã sửa trên bản của người duyệt, từ tiếng Anh cần nghe, điểm cần xác nhận, điều chưa kiểm được | Claude | tin nhắn |

Nguyên tắc: lời trước, hình sau (mỗi lần đổi lời phải kiểm lại cụm mốc); sao lưu bản cũ vào `Video\_to_delete\<tên>_<ngày>\` trước khi ghi đè; không xóa tệp của người dùng; báo đúng điều đã kiểm.

## 4. Lời đọc cho môn QTKD

### 4.1. Năm chặng của một lesson (8-12 cảnh, 6-10 phút)

| Chặng | Cảnh | Việc phải làm được |
|---|---|---|
| 1. Hứa | 1 (khung trơn) | Câu mở chuẩn → nhắc một ý bài trước → "Trong Lesson <số chữ> này, mình sẽ làm ba việc. Đầu tiên… Tiếp theo… Cuối cùng…". Ba ý tổng kết ở cuối phải khớp ba việc đã hứa |
| 2. Bài toán | 1 | Một nhân vật trong một doanh nghiệp, một việc kinh doanh cụ thể, một con số ở quy mô thật (doanh thu, số đơn, tỉ lệ chuyển đổi, chi phí), một câu hỏi của nhân vật, chặn lời giải vội ("Mình chưa thể chỉ…, vì…"). Chưa có công thức, khung lý thuyết |
| 3. Xây khái niệm | 3-5 | Mỗi cảnh một ý trên cùng dữ liệu nhỏ: việc cụ thể → tính hoặc phân loại trên dữ liệu nhỏ → nói điều chung → đặt tên khái niệm, mô hình, công thức. Cuối cảnh là câu hỏi mở sang cảnh sau |
| 4. Trả lời và lỗi | 2-4 | Một cảnh quay lại bài toán với con số thật (dùng lại đúng hình của cảnh 2); hai lỗi thường gặp, mỗi lỗi vi phạm đúng một điều vừa dạy: tình huống → vì sao dễ lọt → hậu quả có con số → cách làm đúng → kết quả sau khi sửa |
| 5. Khép | 1 (khung trơn) | Trả lời nhân vật bằng con số → "Qua bài này, các bạn nhớ ba ý. Một,… Hai,… Ba,…" → giới hạn của điều vừa học → việc tiếp theo cụ thể → câu kết chuẩn |

**Lesson đầu môn (Session 01 Lesson 01) bắt buộc có phần giới thiệu môn, 3-4 cảnh, trước cảnh mục tiêu Lesson** (người duyệt chốt 2026-12-10). Nguồn: `00_Tai_Lieu_Chung\<MÃ>_Course_Overview_CLO.md` và khung chương trình `.xlsx`:
1. Môn học là gì và vì sao người học QTKD cần nó: mở bằng một tình huống quen thuộc trong công việc kinh doanh, rồi mới nói tên môn và mục đích.
2. Công cụ chính của môn (ví dụ Google Sheets): dùng để làm gì, vì sao chọn công cụ đó, gặp ở đâu trong công việc thật.
3. Lộ trình các Session theo chặng, kèm doanh nghiệp xuyên suốt từng chặng (nói rõ số liệu là tình huống giả định).
4. Học xong làm được gì (diễn đạt lại các CLO bằng việc làm cụ thể) và cách học (bài đọc, thực hành, bài kiểm tra). Sau đó mới đến cảnh nêu ba việc của Lesson một.
Lesson đầu của một Session (không phải đầu môn) có một cảnh nối: Session trước đã làm được gì, Session này giải quyết thêm điều gì.

### 4.2. Kiểu bài toán mở đầu hợp với QTKD (không lặp một kiểu trong cả Session)

| Kiểu | Ví dụ | Hợp với |
|---|---|---|
| Chỉ số xấu đi mà chưa rõ vì sao | doanh thu giảm 17%, tỉ lệ chuyển đổi rơi, chi phí quảng cáo tăng | phân tích, kiểm tra, KPI, phễu |
| Phải chọn giữa nhiều phương án | mở cửa hàng mới hay bán online, chọn kênh quảng cáo, chọn nhà cung cấp | ra quyết định, so sánh, ma trận |
| Số liệu hai nơi không khớp | báo cáo vận hành lệch kế toán 1,14 tỷ (DA101) | làm sạch dữ liệu, kiểm soát |
| Nhiều yêu cầu, một khung | ba bộ phận xin ngân sách, bốn việc cùng gấp | khung lý thuyết, ưu tiên |
| Kế hoạch đẹp mà không chạy | mục tiêu đặt ra nhưng đội không làm theo | tổ chức, lãnh đạo, động lực |
| Khách hàng nói một đằng, làm một nẻo | khảo sát thích nhưng không mua | hành vi khách hàng, nghiên cứu thị trường |

### 4.3. Quy ước bắt buộc (người dùng đã chốt cho QTKD)

- Câu đầu cảnh 1 đúng nguyên văn: **"Chào mừng các bạn quay trở lại với Rikkei Education."** (khác KS26 IT là không nhắc thương hiệu).
- Câu cuối cảnh cuối: **"Cảm ơn các bạn đã theo dõi, hẹn gặp lại trong các bài học tiếp theo."**
- Người giảng xưng "mình", người nghe là "các bạn". Không "các em", không "chúng ta" (trừ khi người duyệt viết vậy).
- Số Lesson đọc bằng chữ: "Lesson hai". Không có câu hỏi củng cố, trắc nghiệm, bài tập, yêu cầu nộp bài trong lời đọc, trừ khi người dùng muốn popup (mục 6).
- Không dùng từ cấm: nhé, hãy cùng, khám phá, tuyệt vời, thú vị là; không emoji; không gạch đầu dòng trong lời đọc.

### 4.4. Chính xác nội dung kinh doanh

- **Chỉ giảng từ bài đọc, khung chương trình, slide.** Không thêm số liệu, ví dụ, thuật ngữ không có trong nguồn. Cần bổ sung để giải thích thì giữ ở mức khái quát và nói rõ.
- **Tình huống và số liệu giả định phải nói ra** trong lời đọc ("Đây là tình huống giả định.") và hiện nhãn `NatureTag` trên hình. Tên doanh nghiệp thật (Coolmate, Shopee...) chỉ dùng khi bài đọc dùng, và luôn nói rõ là tình huống giả định nếu số liệu không phải của doanh nghiệp đó.
- **Ba loại thông tin không được lẫn:** điều đã quan sát (số liệu có sẵn), giả thuyết cần kiểm chứng (nguyên nhân có thể), kết quả dự kiến (nếu làm thì sẽ…). Không biến giả thuyết thành kết luận. Trên hình dùng `NatureTag kind="quan_sat" | "gia_thuyet" | "du_kien"`.
- **Con số có lý do:** số nào được đọc lên cũng phải được dùng trong cùng cảnh; tỉ lệ phải nói tỉ lệ của cái gì so với cái gì ("giảm gần mười bảy phần trăm so với tháng trước"). Kiểm lại mọi phép tính bằng Python trước khi đưa lên hình.
- **Khung lý thuyết là công cụ, không phải chân lý:** nói phạm vi ("ma trận này giúp sắp thứ tự ưu tiên, không thay cho việc kiểm tra số liệu"). Tên mô hình kèm tác giả, năm chỉ khi bài đọc có.
- **Dữ kiện Việt Nam cập nhật:** Việt Nam có 34 đơn vị hành chính cấp tỉnh từ 1/7/2025 (không dùng 63). Thuế, lương tối thiểu, quy định thì lấy theo bài đọc và hỏi người dùng khi nghi đã cũ. Chỗ bài đọc khác thực tế hoặc khác hành vi thật của công cụ thì video theo thực tế và báo người dùng sửa bài đọc.
- **Hai cỡ dữ liệu:** một dữ liệu nhỏ đếm được bằng mắt (3-8 dòng: ba cửa hàng, năm đơn hàng, bốn kênh) chạy suốt các cảnh khái niệm, và một con số quy mô thật của bài toán. Không đổi dữ liệu nhỏ giữa chừng.

### 4.4b. Dẫn dắt gợi mở và giới thiệu điều mới (người duyệt chốt 2026-12-10)

- **Gợi mở dần, không đi thẳng vào định nghĩa.** Mỗi cảnh khái niệm theo thứ tự: tình huống hoặc câu hỏi quen thuộc ("Các bạn thử hình dung…", "Mỗi lần…, điều gì xảy ra?") → để người học tự nghĩ một nhịp → điều mình quan sát được → lúc đó mới gọi tên khái niệm → định nghĩa ngắn → ví dụ.
- **Mọi điều mới (môn học, công cụ, khái niệm, mô hình, quy trình) phải nêu mục đích và ứng dụng thực tế** ngay khi giới thiệu: "dùng để làm gì", "giải quyết vấn đề gì", "trong công việc thật, ai dùng, lúc nào". Không chỉ liệt kê đặc điểm.
- Danh sách nhiều ý (bốn trụ cột, năm nguồn, ba cặp phân loại) thì mỗi ý kèm một câu ví dụ hoặc ứng dụng, không đọc liền một mạch như mục lục.
- Chi tiết vừa đủ: thà thêm một cảnh còn hơn nén ba ý vào một cảnh. Thời lượng có thể lên khoảng 11-12 phút với lesson đầu môn; báo trước cho người duyệt.

### 4.4c. Demo công cụ: mô phỏng từng bước trên công cụ thật (người duyệt chốt 2026-12-10)

Mỗi khi lesson có thao tác trên một công cụ (Google Sheets, Excel, Canva, trình quản lý quảng cáo, CRM, Power BI...), phải có cảnh demo hướng dẫn đầy đủ, không chỉ mô tả bằng lời:

1. **Làm thật trước khi viết.** Claude tự thao tác trên công cụ thật (Claude in Chrome đúng máy người dùng, hoặc trình duyệt trong app), trên dữ liệu giả định của bài, và chụp ảnh màn hình từng bước (JPG 1568 × 726) vào `Videooice
eal\<mã bước>.jpg`. Ghi lại phiên bản giao diện và ngày chụp. Không vẽ lại giao diện bằng tay.
2. **Mỗi bước một ảnh và một câu lời đọc** theo khuôn: mục đích của bước → vị trí trên màn hình ("ở thanh menu trên cùng", "góc dưới bên phải") → thao tác cụ thể (bấm, chọn, gõ gì, phím tắt nếu có) → kết quả nhìn thấy trên màn hình. Tên nút và menu đọc đúng như trên giao diện (tiếng Việt nếu giao diện tiếng Việt), chữ gốc hiện trên hình.
3. **Trên hình dùng khối `Demo`**: phóng vào vùng đang thao tác (`c`), khung đỏ đúng nút hoặc ô cần bấm (`rects`), thẻ bên phải ghi số bước và thao tác (`tag: 'fix'`, ví dụ "Bước 2 · Dữ liệu → Tạo bộ lọc"), chip ghi công thức hoặc giá trị cần gõ.
4. **Đủ cả kết quả và kiểm tra:** sau thao tác cuối, có một ảnh cho thấy kết quả đúng và một câu nói cách tự kiểm tra (ví dụ "thanh trạng thái hiện tổng 18.526.900"). Có lỗi hay gặp khi làm thì thêm ảnh tái hiện lỗi và cách sửa.
5. **Nhịp:** mỗi bước 1-3 câu, ảnh ở trên màn hình ít nhất 4 giây; demo dài hơn 8 bước thì chia thành hai cảnh.
6. Hành vi thật của công cụ khác bài đọc thì video theo công cụ thật và báo người dùng sửa bài đọc.

### 4.4d. Nêu là phải demo (người duyệt chốt 2026-12-17)

**Mọi thao tác, tính năng, hàm hay công thức được nêu trong bài, kể cả ở phần lý thuyết, đều phải được demo bằng công cụ thật ngay trong video**, không chỉ ở phần thực hành. Ví dụ: cảnh lý thuyết giới thiệu SPLIT và Split text to columns thì cảnh đó (hoặc cảnh ngay sau) phải có màn hình quay thật gõ `=SPLIT(...)` và mở Data → Split text to columns; cảnh nêu DAY, MONTH, YEAR thì phải gõ từng hàm và thấy kết quả.

- Dùng quay màn hình thời gian thực (`RecDemo`, chuẩn của DA101 S09 L01), không dùng ảnh tĩnh, trừ khi công cụ thật không tái hiện được (ghi rõ lý do và báo người duyệt).
- Đồng bộ với lời đọc: câu nào nêu thao tác nào thì màn hình chạy thao tác đó (`steps[].t = at('cụm từ')`), thẻ bên phải ghi đúng hàm hoặc menu và mục đích.
- Trước khi dựng, rà từng cảnh: liệt kê mọi tên hàm, menu, nút, phím tắt, công thức xuất hiện trong lời đọc và đánh dấu cảnh nào đã có demo. Cảnh nào còn thiếu thì quay bổ sung.
- Khái niệm thuần túy (KPI là gì, kể chuyện bằng dữ liệu...) không cần demo; chỉ cần demo khi lời đọc gọi tên một thao tác hay công thức làm được trên công cụ.
- **Thao tác chậm (người duyệt chốt 2026-12-17):** khi quay, gõ công thức từng đoạn 2-4 ký tự, có nghỉ ngắn giữa các đoạn để người học đọc kịp; rê chuột tới nút hoặc mục menu 1-2 giây rồi mới bấm; dừng 2-3 giây sau mỗi kết quả. Không dán hay gõ cả công thức trong một lần.
- Công cụ quay và gắn demo: `cong_cu/quay_demo/` (quay.sh, cat_rec.sh, gan_demo_vao_canh.py, README). Bước cuối của một RecDemo có thể thêm `hold: <giây>` để đóng băng hình, tránh lộ thao tác tiếp theo trong bản quay. Không dùng Ctrl C / Ctrl V khi quay (bộ nhớ tạm dùng chung với người dùng).
- Kỹ thuật dựng: video quay mã hóa CFR 30 fps, keyframe mỗi 15 khung; render dùng `--concurrency=3 --offthreadvideo-cache-size-in-bytes=536870912` để không hết bộ nhớ ở video dài.

### 4.5. Viết để đọc thành tiếng bằng giọng Higgs

- Mọi số viết bằng chữ: "bốn trăm hai mươi triệu đồng", "mười bốn phẩy bảy phần trăm", "năm hai nghìn không trăm hai mươi lăm". Số đầy đủ, đơn vị, ký hiệu nằm trên hình.
- Mỗi câu tối đa 35 tiếng và nên dưới 250 ký tự (Higgs đọc theo cụm hai câu; câu dài dễ bị đọc vội ở cuối). Tách bằng dấu chấm.
- Từ cảnh 2, câu đầu là câu nối: Tiếp theo, Bây giờ, Vậy, Còn, Nhưng, Trước hết, Quay lại, Cuối cùng... hoặc một câu hỏi; mỗi từ nối tối đa 2 lần một video. Cảnh mở bằng lời đáp cho câu hỏi cuối cảnh trước thì ghi `<!-- khong-cau-noi -->` dưới tiêu đề cảnh.
- Thuật ngữ tiếng Anh: lần đầu có nghĩa tiếng Việt đi trước hoặc ngay sau ("chỉ số đo hiệu quả, hay KPI"). Tên một từ quen thuộc (KPI, marketing, sale, data, website) đọc tiếng Anh; cụm dài hoặc khó đọc (Return on Ad Spend, Customer Lifetime Value) nói bằng tiếng Việt, chữ gốc để trên hình. Không đặt hai từ tiếng Anh liền nhau, không quá ba từ tiếng Anh một câu. Viết tắt đọc từng chữ thì viết tách nếu cần ("R O I") và nghe thử.
- Không viết thẻ `<|...|>` vào kịch bản. Muốn đổi sắc thái cả bài thì dùng ô `THE_DIEU_KHIEN` của notebook.
- Chữ **in đậm** chỉ để người duyệt thấy chỗ nhấn, bộ máy bỏ dấu `**`.
- **Ngắt nghỉ rõ ràng:** giọng đọc từng câu một và nghỉ 0,6 giây giữa hai câu (`SO_CAU_MOI_CUM = 1`, `KHOANG_NGHI = 0.6`). Câu nên ngắn (dưới khoảng 25 tiếng), mỗi câu một ý; ý dài thì tách bằng dấu chấm. Dùng dấu phẩy ở chỗ muốn ngừng ngắn trong câu. Sau câu hỏi gợi mở, câu tiếp theo nên là một câu ngắn ("Câu trả lời nằm ở…") để tạo nhịp dừng.
- Giọng đọc khoảng 16-17 ký tự mỗi giây, cộng 0,6 giây mỗi câu: 6-10 phút tương ứng khoảng 5.500-9.000 ký tự lời đọc. Trên 10 phút thì báo người duyệt (lesson đầu môn được phép dài hơn).

## 5. Định dạng `KICH_BAN_THU_AM.md` (bộ máy đọc đúng mẫu này)

```markdown
# Kịch bản thu âm – Lesson 02: <Tên lesson>

Môn: <MÃ> <Tên môn> · <N> phân cảnh · Session XX

Quy ước: người giảng xưng "mình", người nghe là "các bạn". Nhân vật: <tên, vai> (tình huống giả định). Dữ liệu nhỏ: <...>. Con số quy mô thật: <...>.

## Phân cảnh 1 – <Tiêu đề nói điều cảnh trả lời>
File: `canh01`

> <Lời đọc cả cảnh, một đoạn liền, bắt đầu bằng "> ">

Hình: <mô tả hình cho người dựng, theo thứ tự lời đọc>
```

- `<!-- khong-cau-noi -->` (nếu có) đặt ngay dưới dòng tiêu đề phân cảnh, trước `File:`.
- Tiêu đề cảnh thành tiêu đề trên màn hình: nói điều cảnh trả lời ("Khách rơi rụng ở bước nào"), không đặt "Ví dụ", "Lỗi 1".
- Phụ lục (nguồn, điều kiện số liệu) đặt sau cảnh cuối dưới dòng `---`, không bắt đầu bằng `> `.
- Mẫu đầy đủ: `mau/vi_du_MAN101/KICH_BAN_THU_AM.md` (mẫu kỹ thuật 8 cảnh, ngắn hơn chuẩn).

Khi người dùng cần thêm bản Excel kịch bản theo mẫu DA101 Session 01 (cột Mã cảnh, Slide, Bắt đầu, Kết thúc, Thời lượng, Nội dung, Lời thoại, Thao tác màn hình) thì làm theo skill `rikkei-video-script`, cùng lời đọc với tệp `.md`.

## 6. Popup câu hỏi (tùy môn)

Mặc định QTKD không có popup (DA101 đã bỏ). Hỏi người dùng khi bắt đầu một môn mới. Nếu có: theo mục 6 của `video_generator` (`popup.md`, ba câu dự đoán ở ba cảnh khác nhau, cụm `**Mốc:**` nguyên văn trong một câu lời đọc, pha `Predict` riêng không lộ đáp án) và `scripts/tao_popup.py` của bộ máy.

## 7. Hình minh họa

### 7.1. Nguyên tắc (giữ của KS26)

- Màu chỉ từ `theme.ts` qua `C.*` và tông của `biz.tsx`: đỏ là điểm nhấn hoặc vấn đề, xanh lá là đúng hoặc đạt, hổ phách là lưu ý, giả định, mục tiêu, xanh dương là câu hỏi, đang xét, số liệu trung tính, xám là phần đã xong hoặc phụ. Ngoại lệ duy nhất: bảng màu nhận diện đối tượng (ví dụ màu từng kênh bán) khai báo một lần đầu `scenes.tsx`, giữ suốt môn.
- Lời nói tới đâu, hình tới đó: mỗi khối hiện bằng mốc `at('cụm từ')` của câu nhắc tới nó. Mỗi thời điểm một ý sáng (`hot`, `active`).
- Cảnh bài toán là hình người và việc (`Person`, `Speech`, `KpiTile`, dữ liệu nhìn thấy được), không mở bằng công thức hay bảng. Cảnh trả lời bài toán dùng lại đúng bố cục đó.
- Thấy trước, công thức sau: `Formula` chỉ hiện sau khi dữ liệu nhỏ đã được tính trên hình.
- Chữ trên hình là nhãn, không phải câu. Hình mang thứ lời không đọc hết: số đầy đủ, đơn vị, nguồn, nhãn giả định.
- Cỡ chữ tối thiểu 18 px (chỉ số, chú thích), nhãn chính 24-28 px, số trên thẻ 26 px trở lên. Thiếu chỗ thì bớt khối hoặc thêm pha, không hạ cỡ chữ.
- Vùng nội dung khoảng 1728 × 600 px. Cảnh 25-40 giây một pha; 45-70 giây hai đến ba pha; trên 70 giây bốn đến năm pha (`Swap` lồng nhau). Pha mới phải có ít nhất một khối hiện ngay.
- Không pha nào chỉ toàn thẻ chữ khi có thể vẽ dữ liệu. Không Lottie, emoji, 3D, phụ đề từng chữ. Chuyển cảnh chỉ mờ dần (có sẵn).

### 7.1b. Năng động, đồng bộ số liệu, bố cục đều (người duyệt chốt 2026-12-10)

**Số liệu hiện theo lời.** Mỗi con số được đọc lên (700 cửa hàng, quý 1/2025, 45 cửa hàng, 12%, 4,5%...) phải hiện trên màn hình **đúng lúc giọng đọc tới số đó**, từng số một, không hiện trước, không gộp cả câu số vào một lần. Mốc là `at('cụm chứa số')`; số lớn dùng `BigStat` (đếm nhanh, bật lò xo, tia sáng), số phụ dùng chip. Rà mọi câu có số trong lời đọc và kiểm đủ: mỗi số một khối hình có mốc riêng.

**Bố cục đều, không thò thụt.**
- Mọi hàng thẻ song song dùng `EqualRow` + `Tile`: cột bằng nhau, thẻ cao bằng nhau, căn trái thống nhất, cùng cỡ chữ.
- Giữ chỗ từ đầu: khối chưa tới mốc thì chỉ ẩn (opacity), không thay chữ bằng khoảng trắng hay đổi nội dung làm thẻ đổi cao.
- Tiêu đề thẻ ngắn, tối đa 2 dòng, các thẻ trong một hàng nên cùng số dòng (rút chữ cho bằng nhau, ví dụ "Làm sạch dữ liệu" thay vì "Làm quen, làm sạch dữ liệu"). Mô tả tối đa 2 dòng.
- Không để chữ rơi một từ xuống dòng; thiếu chỗ thì tăng bề rộng thẻ hoặc rút chữ.
- Khoảng cách giữa các khối đều (bội số của 8 px), nội dung cảnh căn giữa vùng nội dung.

**Năng động, tươi trẻ (video không được buồn ngủ).**
- Khối vào bằng `Pop` (lò xo có vượt nhẹ), lệch nhịp nhau; hướng vào đổi theo vị trí (trái vào từ trái, phải vào từ phải).
- Mỗi 6-10 giây phải có một chuyển động mới trên màn hình gắn với lời đọc; cảnh dài chia pha (`Swap`).
- Từ khóa được nhấn bằng `Marker` (bút dạ quét); thẻ đang nói được nhấc lên (`active`).
- Nền động nhẹ `Stage`/`Backdrop` cho mọi cảnh; chuyển cảnh trượt: trong `scenes.tsx` xuất `export const TRANSITION = 'slide';` (bộ máy hỗ trợ `slide`, `wipe`, mặc định `fade`).
- Không lạm dụng: không nhấp nháy, không xoay, không emoji; chuyển động phục vụ ý đang nói.

**Trực quan hóa càng nhiều càng tốt (góp ý 2026-12-10).** Mỗi cảnh phải có ít nhất một hình vẽ thật, không chỉ thẻ chữ: sơ đồ luồng (`FlowSteps`, `HubFlow`), biểu đồ (`ChangeBars`, `UpDownBars`, `Donut`, `BarChart`, `TrendLine`), mô hình (`Pyramid`, `Matrix2x2`, `Funnel`, `Stairs`, `Timeline`), mô phỏng công cụ (`MiniSheet`, `Demo`). Đổi dạng hình giữa các cảnh liền nhau để không lặp. **Mô hình có tên (tháp DIKW, ma trận SWOT, phễu AIDA, chuỗi giá trị…) phải được vẽ ra đúng hình dạng của nó**, không chỉ ghi tên bằng chữ.

**Tương tác.** Mỗi câu hỏi gợi mở trong lời đọc ("Các bạn thử đoán xem…?", "Vậy chọn nguồn nào cho đúng?") có khối `ThinkPause`: vòng đếm ngược 3 giây, nhãn "Dừng lại nghĩ một chút", 2-4 phương án gợi ý. Kịch bản nên có 3-5 khoảnh khắc hỏi trong một bài, đặt trước phần giải thích.
- **Đồng hồ chỉ đếm sau khi đọc xong câu hỏi:** `ThinkPause` nhận `start = endOf(sentences, fps, 'cụm câu hỏi')`; trước mốc đó vòng đầy và hiện dấu hỏi.
- **Giọng phải dừng thật trong lúc đếm:** dưới tiêu đề phân cảnh thêm dòng `<!-- dung: "cụm câu hỏi" 3.5 -->`; sau khi nhận giọng chạy `cong_cu/chen_dung_nghi.py "<Lesson>"` để chèn 3,5 giây im lặng sau câu đó và dời mốc timeline (chạy lại nhiều lần không bị chèn trùng). Lớp phủ câu hỏi hiện tới `qe + 3,4 giây`.

**Nhạc nền.** Ghép bằng `ghep_intro_outro.py ... --nhac mac-dinh` (nhạc `nhac/nhac_nen_tuoi_104bpm.wav` do `cong_cu/tao_nhac_nen.py` tổng hợp, không có bản quyền bên thứ ba). Nhạc chỉ chạy trong phần bài học, nhỏ hơn giọng khoảng 20 dB và tự nén xuống khi có giọng (sidechain); Intro/Outro giữ nhạc gốc. Muốn bài khác: `--nhac "<tệp>"`, `--nhac-db -18` để to hơn.

### 7.2. Bộ hình kinh doanh `biz.tsx` (đã dựng thử, TypeScript đạt)

| Khối | Dùng cho | Thuộc tính chính |
|---|---|---|
| `Person`, `Speech` | nhân vật và câu hỏi của họ (cảnh bài toán, cảnh trả lời) | `name`, `role`, `color` (giữ suốt môn), `long`; `Speech` có `tone` |
| `KpiTile` | doanh thu, số đơn, tỉ lệ: số chạy từ 0 tới giá trị | `label`, `value`, `unit`, `at`, `tone`, `delta`, `note`, `digits` |
| `NatureTag` | nhãn "Tình huống giả định", "Số liệu minh họa", "Đã quan sát", "Giả thuyết cần kiểm chứng", "Kết quả dự kiến", "Nguồn" | `kind`, `text` |
| `Matrix2x2` | SWOT, BCG, Ansoff, ma trận ưu tiên, ma trận rủi ro | `quads` (trên trái, trên phải, dưới trái, dưới phải; mỗi ô có `at`), `xAxis`, `yAxis`, `hot` |
| `Funnel` | phễu bán hàng, marketing, tuyển dụng; tỉ lệ chuyển đổi tự tính | `stages` (`label`, `value`, `at`), `unit`, `hot` |
| `FlowSteps` | quy trình, chuỗi giá trị, hành trình khách hàng, vòng PDCA (`loop`) | `steps` (`title`, `sub`, `at`), `active`, `loop` |
| `BarChart` | so sánh cửa hàng, kênh, tháng; đường mục tiêu nét đứt | `bars` (`label`, `value`, `at`, `tone`), `max`, `unit`, `target` |
| `TrendLine` | doanh thu, chi phí theo kỳ; đường vẽ dần; mốc dọc | `periods`, `series`, `at`, `len`, `mark`, `markLabel` |
| `Pyramid` | tháp Maslow, cấp quản trị, tháp mục tiêu | `levels` từ đỉnh xuống, `hot` |
| `CompareTable` | so sánh phương án, đối thủ, kênh | `head`, `rows`, `rowAt`, `hotRow`, `hotCol` |
| `Timeline` | lịch sử doanh nghiệp, lộ trình kế hoạch | `items` (`when`, `title`, `at`), `hot` |
| `Formula` | Lợi nhuận = Doanh thu − Chi phí, ROAS, tỉ lệ chuyển đổi; số ví dụ dưới từng thành phần | `terms` (`name`, `value`, `op`, `tone`, `at`) |
| `NumberedPoints` | ba việc sẽ làm, ba ý tổng kết | `points` (`text`, `at`), `active` |
| `Demo` | ảnh chụp màn hình thật của công cụ (Google Sheets, Excel, Canva, trình quản lý quảng cáo, CRM), phóng vào vùng đang nói, khung đỏ nhấn, thẻ ghi chú "Đã quan sát / Cách làm / Giả thuyết / Kết quả theo bài đọc" | `shots` (`k` tên ảnh trong `voice\real\<k>.jpg`, `t`, `tag`, `text`, `c` vùng cắt, `rects`), `tool` |
| `countUp`, `phaseOf`, `fmtVN` | hàm phụ: số chạy, chỉ số pha hiện tại, định dạng số kiểu Việt Nam | |
| `Pop`, `useSpringIn` | hiện có lò xo (lên, trái, phải, phóng to); giữ chỗ trong bố cục | `at`, `dir` |
| `EqualRow` + `Tile` | hàng thẻ cột đều, cao bằng nhau (lộ trình, nguồn, lý do, sai lầm) | `cols`, `gap`; `Tile`: `k`, `title`, `sub`, `tone`, `at`, `active` |
| `BigStat`, `Burst` | con số lớn đếm nhanh, bật ra đúng lúc đọc số, có tia sáng | `value`, `at`, `unit`, `label`, `digits` |
| `Marker` | gạch bút dạ quét qua từ khóa | `at` |
| `ThinkPause` | khoảnh khắc tương tác: câu hỏi, đếm ngược 3 giây, phương án | `at`, `q`, `options` |
| `Stage`, `Backdrop` | nền động nhẹ phía sau nội dung cảnh | `seed` |
| `Donut` | một tỉ lệ % dạng vòng chạy | `value`, `at`, `label` |
| `ChangeBars` | hai cột trước → sau (giá trị hóa đơn, tỉ lệ, thời gian chờ) | `a`, `b`, `atA`, `atB`, `fmt` |
| `UpDownBars` | cột tăng / giảm quanh đường 0 (+12%, −4,5%) | `items` |
| `MiniSheet` | mô phỏng bảng Google Sheets: dòng hiện dần, thanh công thức, ô kết quả | `cols`, `rows`, `formula`, `formulaAt`, `result` |
| `Stairs` | bậc thang năng lực / lộ trình tăng dần | `steps`, `active` |
| `HubFlow` | sơ đồ hội tụ: nhiều nguồn → khối trung tâm → chuỗi đầu ra | `sources`, `hub`, `hubAt`, `outs` |

Vẫn dùng các khối chung của bộ máy: `Appear`, `Swap`, `Card`, `Chip`, `Kicker`, `Big`, `Small`, `Row` (`ui.tsx`); `CompareBars`, `GrowthChart` (`dsa.tsx`) khi hợp. Một khối mới dùng được cho từ hai lesson trở lên thì thêm vào `biz.tsx` và bảng trên.

### 7.3. Hình theo loại cảnh của QTKD

| Loại cảnh | Hình chuẩn |
|---|---|
| Mở đầu | chip mã bài, tên bài, ba chip lộ trình hiện đúng lúc nhắc (mẫu `S01`) |
| Bài toán | `Person` + `KpiTile` của con số gây thắc mắc + `NatureTag` + `Speech` câu hỏi hiện sau cùng (mẫu `S02`) |
| Khung lý thuyết | `Matrix2x2`, `Pyramid`, `FlowSteps`: từng ô hiện đúng lúc gọi tên, ô đang nói sáng; ví dụ của doanh nghiệp tình huống điền vào ô (mẫu `S03`, `S07`) |
| Công thức, chỉ số | `Formula` với số của dữ liệu nhỏ, rồi `KpiTile` áp vào con số thật (mẫu `S04`) |
| Phân tích số liệu | `Funnel`, `BarChart` với `target`, `TrendLine` với `mark`, `CompareTable`; điểm bất thường tô đỏ; nhãn quan sát / giả thuyết (mẫu `S05`, `S06`) |
| Demo công cụ | `Demo` với ảnh quay thật trên Chrome (JPG 1568 × 726, đặt trong `Video\voice\real\`), mỗi bước một ảnh, khung đỏ chỗ bấm |
| Lỗi thường gặp | cách làm sai và hậu quả có số → cách làm đúng → kết quả sau sửa, cùng bố cục, thay nhau bằng `Swap` |
| Tổng kết | `Person` + câu trả lời có số; `NumberedPoints` ba ý; thẻ "Việc tiếp theo" (mẫu `S08`) |

Gợi ý theo môn: MAN101 (ma trận, tháp, quy trình), MKT101 (phễu, hành trình khách hàng, `BarChart` theo kênh, `Demo` trình quản lý quảng cáo), DA101 và BI301 (`Demo` Google Sheets hoặc công cụ BI, `TrendLine`, `CompareTable`), SEL101 (hội thoại bằng `Person` + `Speech`, quy trình bán hàng `FlowSteps`, `Funnel`), PRJ101 (`Timeline`, `KpiTile`, `Formula` lợi nhuận), SSK (quy trình, ma trận ưu tiên, `NumberedPoints`).

### 7.4. Viết `scenes.tsx`

- Mỗi cảnh N là `export const SNN: React.FC = () => {...}`; cuối tệp xuất `SCENE_COMPONENTS`, `SECTION_LABELS` (nhãn đỏ trên tiêu đề, cảnh trơn để `''`), `PLAIN` (chỉ số 0-based của cảnh mở đầu và tổng kết).
- Import: `../lib/theme`, `../lib/timeline`, `../lib/ui`, `../lib/biz`, `./script` (cho `META`).
- Cụm `at('…')` phải nằm nguyên văn trong **đúng một câu** của lời đọc cảnh đó; `at('cụm', 2.5)` để lùi thêm giây. Trong thân cảnh chỉ dùng chú thích `//`; `/* … */` chỉ đặt trước `export const SNN`.
- Trạng thái chuyển động tính thuần từ `frame` (`phaseOf`, `countUp`, `ease`), không state, không `setTimeout`.
- Tệp dài thì ghi theo từng phần rồi ghép, tránh lỗi lệnh quá dài.
- Mẫu chạy được: `mau/vi_du_MAN101/scenes.tsx`.

## 8. Giọng thuyết minh Higgs TTS 3 (giọng nam seed 7)

Máy người dùng không có GPU, nên giọng tạo trên Google Colab T4 (miễn phí). Chi tiết từng bước cho người dùng: `giong_higgs/HUONG_DAN_SU_DUNG.md`. Thông số đã chốt: nhân bản từ `giong_higgs/giong_mau/giong_seed7.wav` + lời mẫu, `temperature 0.7`, `top_p 0.95`, `top_k 50`, seed 100 mỗi cụm, mỗi cụm 1 câu (chuẩn từ 2026-12-10; trước đó 2 câu), ghép cách 0,6 giây, tự đọc lại cụm có tốc độ ngoài 8-24 ký tự/giây. **Không thay giọng mẫu** giữa các lesson của cùng một môn.

1. Kịch bản đã qua `kiem_tra_kich_ban.py`.
2. Colab (Claude tự làm qua Claude in Chrome đúng máy, xem mục 12): **File > Upload notebook** chọn `giong_higgs\colab\KS26_Higgs_tao_giong.ipynb`; **Runtime > Change runtime type > T4 GPU**; chạy ô 1; ô 3 tải lên `giong_seed7.wav` và kịch bản (đổi tên trước, ví dụ `MAN101_S01_L01.md`); chạy ô 4, 5 (khoảng 2 phút cho 1.000 ký tự); ô 6 nghe thử; cảnh lỗi thì đặt `CHI_CANH = "3,7"` ở ô 5 và chạy lại; ô 7 tải zip.
3. Trên máy:
   ```powershell
   python "<skill>\giong_higgs\may_tinh\nhan_giong_colab.py" "$HOME\Downloads\giong_Higgs_<ngày giờ>.zip" "D:\Video Elearning\<MÃ>\Session_XX\Lesson YY"
   ```
   Zip nhiều lesson thì thêm `--ten <tên tệp kịch bản>`. Giọng cũ được sao lưu vào `Video\_to_delete\`.
4. Nghe các từ tiếng Anh, tên riêng mà `kiem_tra_kich_ban.py` liệt kê ("Rikkei Education", tên doanh nghiệp, tên công cụ). Từ đọc sai thì đổi cách viết trong lời đọc rồi đọc lại đúng cảnh đó.

Quy tắc khi sửa lời sau khi đã có giọng Higgs:

- `make_video.py` tự tạo lại giọng bằng VieNeu khi kịch bản mới hơn `voice\timeline.json`, hoặc khi có `--revoice`, `--only`. Vì vậy **không bao giờ dùng `--revoice`, `--only`, `--voice`** với lesson dùng giọng Higgs.
- Sửa kịch bản xong: chạy `nhan_giong_colab.py --kiem-tra "<Lesson>"`; lệnh in `CHI_CANH = "..."` là các cảnh cần đọc lại trên Colab. Nhận lại giọng rồi mới dựng. Chỉ dựng khi `--kiem-tra` báo khớp.
- Với cụm 1 câu, mốc từng câu là mốc thật nên hình khớp lời chính xác. Nếu đặt `SO_CAU_MOI_CUM = 2` thì mốc trong cụm là ước lượng.
- Khi chưa dùng được Colab, có thể dựng bản nháp bằng giọng VieNeu Hải Đăng (`make_video.py` mặc định) để soát hình; bản phát hành dùng giọng Higgs.

## 9. Dựng và soát khung hình

```powershell
python "<skill>\giong_higgs\may_tinh\nhan_giong_colab.py" --kiem-tra "D:\Video Elearning\<MÃ>\Session_XX\Lesson YY"
```
```powershell
cd "D:\Video Elearning\KS26_engine"; $env:PYTHONUTF8 = "1"; python -X utf8 scripts\make_video.py "D:\Video Elearning\<MÃ>\Session_XX\Lesson YY"
```

- Chỉ kiểm (không dựng): thêm `--no-render`. Bước này nạp kịch bản và `scenes.tsx` vào `src\current`, kiểm cụm mốc và TypeScript.
- Bộ máy cài trên Windows gọi `npx.cmd`; nếu bước render vẫn lỗi thì dựng tay: `npx.cmd remotion render Lesson "<Video>\video.mp4" --public-dir="<Video>\voice"`.
- Ảnh quay thật cho `Demo` phải nằm trong `Video\voice\real\` vì `voice` là public-dir.
- Sau khi dựng: xem `Video\review\sheet.jpg` (khung ở 85% mỗi cảnh) và cắt thêm khung ở khoảng 75% và 97% mỗi pha vừa đổi bằng ffmpeg (mốc lấy từ `voice\timeline.json`, mỗi cảnh cộng 1 giây nghỉ). Soát: chữ tràn thẻ, khối chạm tiêu đề, nhãn đè nhau, số sai so với lời, pha trống, chữ dưới 18 px.

## 10. Ghép Intro/Outro và ghi nguồn

```powershell
python -X utf8 "<skill>\cong_cu\ghep_intro_outro.py" "D:\Video Elearning\<MÃ>\Session_XX\Lesson YY\Video\video.mp4" "D:\Video Elearning\<MÃ>\Session_XX\<MÃ>_SXX_LYY_Video.mp4"
```

Chuẩn hóa 1920 × 1080, 30 fps, AAC 48 kHz stereo, loudnorm từng đoạn rồi nối, in mức âm lượng (mục tiêu trung bình khoảng −20 dB, đỉnh không vượt 0). Tệp đích đã có thì được đổi tên thành `_cu`. Thử nhanh: thêm `--thu 5`.

Giấy phép Higgs (Creator Use Grant, xem `giong_higgs/GIAY_PHEP.md`): video công bố phải ghi nguồn ở phần mô tả bài học trên hệ thống E-learning hoặc màn hình cuối: *This audio was created with Boson AI's Higgs Audio — https://www.boson.ai/higgs-audio*. Không đưa mô hình thành dịch vụ cho người khác. Nhắc người dùng điều này mỗi lần giao video phát hành.

## 11. Soát trước khi báo xong

- [ ] `kiem_tra_kich_ban.py` 0 lỗi; đã báo số tiếng, thời lượng ước tính, từ tiếng Anh cần nghe thử.
- [ ] Câu mở và câu kết đúng nguyên văn; xưng "mình – các bạn"; không câu hỏi bài tập trong lời đọc (trừ popup đã thống nhất).
- [ ] Mọi số liệu, ví dụ truy được về bài đọc; tình huống, số liệu giả định được nói rõ và có nhãn trên hình; phân biệt quan sát / giả thuyết / dự kiến; phép tính đã chạy lại.
- [ ] Nhân vật, doanh nghiệp tình huống, dữ liệu nhỏ, thuật ngữ khớp các lesson đã chốt của môn.
- [ ] Cụm mốc khớp, TypeScript không lỗi (`make_video.py --no-render`).
- [ ] Giọng Higgs: `--kiem-tra` báo khớp trước khi dựng; không dùng `--revoice`.
- [ ] Đã xem khung hình các pha vừa đổi; màu chỉ từ `C.*`; chữ từ 18 px.
- [ ] Video phát hành có Intro/Outro, âm lượng đạt; đã nhắc câu ghi nguồn Higgs.
- [ ] Đã sao lưu bản cũ; đã nói rõ điều chưa kiểm được (ví dụ chưa nghe giọng thật).

## 12. Lỗi đã gặp và cách tránh

| Lỗi | Cách tránh |
|---|---|
| Giọng mất phụ âm đầu câu ("cụ thể" thành "ụ thể"; DA101 bản 3: 28/189 câu, nhiều nhất ở câu mở bằng Th, Ch, C, Tr) | Do mô hình bỏ tiếng đầu, không phải do cắt. `tao_giong_higgs.py` (từ 2026-12-10) đo độ đột ngột 20 ms đầu (`dau_dot_ngot` > 0,25 là lỗi), tự đọc lại với seed khác và dấu ngắt "… " ở đầu, cắt lặng chừa 150 ms, vào dần 8 ms. Sau khi nhận giọng, xem `nhat_ky` có dòng "mất âm đầu" |
| Đồng hồ đếm ngược chạy khi câu hỏi còn đang đọc | `ThinkPause start=` cuối câu hỏi + `<!-- dung: ... -->` và `chen_dung_nghi.py` |
| Dựng lại làm mất giọng Higgs (bị thay bằng VieNeu) | Không `--revoice`/`--only`; sửa lời thì `--kiem-tra` rồi đọc lại cảnh trên Colab |
| Câu dài bị Higgs đọc vội, rơi chữ cuối câu | Câu dưới 250 ký tự; cảnh còn lỗi thì đọc lại với `CHI_CANH`, vẫn lỗi thì tách câu |
| Thẻ `<|...|>` lọt vào phụ đề, lệch mốc | Không viết thẻ vào kịch bản; dùng ô `THE_DIEU_KHIEN` |
| Tên thương hiệu, công cụ bị đọc sai | Nghe danh sách từ tiếng Anh sau khi tạo giọng; đổi cách viết trong lời đọc |
| Số liệu bài đọc cũ (63 tỉnh thành, hành vi công cụ đã đổi) | Video theo thực tế, báo người dùng sửa bài đọc |
| Giả thuyết bị nói như kết luận | Nhãn `NatureTag` và câu "đây mới là điều đã quan sát" |
| `make_video.py` lỗi bước render trên Windows | Bộ máy đã dùng `npx.cmd`; nếu vẫn lỗi thì dựng tay (mục 9) |
| PowerShell in lỗi chữ tiếng Việt | Chạy Python với `-X utf8` |
| `make_video.py` dừng ở bước `tao_giong.py --check` với `UnicodeEncodeError` khi ghi nhật ký ra tệp | Đặt `$env:PYTHONUTF8 = "1"` (bash: `PYTHONUTF8=1`) trước lệnh, vì tiến trình con không nhận `-X utf8` |
| Ảnh demo không hiện khi dựng | Ảnh phải ở `Video\voice\real\` |
| Claude in Chrome điều khiển nhầm Chrome của máy khác (tài khoản có nhiều trình duyệt kết nối), tệp tải về không xuất hiện | Trước khi dùng, `list_connected_browsers` và thử tải một tệp nhỏ rồi kiểm thư mục Downloads của máy này; không thấy thì không dùng trình duyệt đó |
| Máy người dùng DESKTOP-0AMGMML: Claude in Chrome đúng máy là profile Chrome "Claude" (deviceId `d53ef0c0-6299-45b5-bfba-6416239b4cfc`) | `select_browser` deviceId này; dùng `file_upload` vào ô tải lên của khung Files Colab, tải zip về bằng chuột phải → Download |
| Trình duyệt trong app Claude không tải tệp lên/xuống được và không gọi được `127.0.0.1` | Dùng nó để chạy notebook; nhờ người dùng tải 3 tệp lên (giọng mẫu, kịch bản, `tao_giong_higgs.py`) và tải zip về bằng Chrome thường cùng tài khoản Google (cùng phiên Colab) |
| Thẻ trong một hàng cao thấp khác nhau, tiêu đề rơi chữ xuống dòng (DA101 S01 L01 bản 2, cảnh lộ trình) | `EqualRow` + `Tile`, rút tiêu đề cho cùng số dòng, không thay nội dung ẩn bằng khoảng trắng |
| Người duyệt thấy video "chán, buồn ngủ" | Mục 7.1b: `Pop`, `BigStat`, `Marker`, `ThinkPause`, `Stage`, `TRANSITION = 'slide'`, nhạc nền |
| Nhãn giá trị cuối đường xu hướng bị cắt | `TrendLine` đã chừa lề phải 130 px; nhãn mốc giữ ngắn |
| Tầng cuối của phễu quá hẹp, chữ dính số | `Funnel` đặt bề rộng tối thiểu 500 px; nhãn tầng ngắn |
