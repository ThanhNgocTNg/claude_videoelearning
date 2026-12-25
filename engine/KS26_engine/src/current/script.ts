// Sinh tự động từ KICH_BAN_THU_AM.md bởi scripts/build_script_ts.py. Không sửa tay.
export type SceneText = {id: string; title: string; text: string};
export const META = {"lesson": "Lesson 01", "title": "Các thành phần trong tổ chức dữ liệu", "course": "DA101 Data Analyst Foundation", "header": "DA101 Data Analyst Foundation · Lesson 01"};
export const SCENES: SceneText[] = [
  {
    "id": "canh01",
    "title": "Mở đầu",
    "text": "Chào mừng các bạn quay trở lại với Rikkei Education. Ở Session một, các bạn đã biết quy trình phân tích bốn bước, và làm sạch là bước bản lề. Session hai đi sâu vào chính bước đó. Nhưng trước khi làm sạch, các bạn cần biết một bảng dữ liệu \"sạch\" trông như thế nào. Trong Lesson một này, mình sẽ làm ba việc. Đầu tiên, làm quen với Google Sheets và vì sao doanh nghiệp dùng nó. Tiếp theo, gọi tên các thành phần của một bảng dữ liệu và năm kiểu dữ liệu cơ bản. Cuối cùng, áp dụng bốn nguyên tắc tổ chức bảng, và tự tay chuẩn hóa một bảng trên Google Sheets thật."
  },
  {
    "id": "canh02",
    "title": "Bốn trang tính không ghép được với nhau",
    "text": "Trước hết là bài toán của trưởng nhóm dữ liệu Coolmate. Đây là tình huống giả định trong bài đọc. Coolmate bán quần áo nam qua bốn kênh: trang web riêng, Shopee, Lazada và TikTok Shop. Đợt siêu khuyến mãi tháng mười một năm hai nghìn không trăm hai mươi tư, bốn nhân sự phụ trách bốn kênh gửi về bốn trang tính. Trưởng nhóm cần ghép chúng lại để lọc đơn theo kho giao hàng. Nhưng một tệp được trình bày như báo cáo để in. Có hai dòng tiêu đề gộp ô, có dòng trống ngăn giữa các tuần. Có cả dòng tổng cộng nằm giữa bảng, và cột giá trị đơn vừa ghi số, vừa ghi thêm chữ VNĐ. Khi bật bộ lọc hay tạo bảng tổng hợp, mọi công cụ đều báo lỗi hoặc ra kết quả sai. Theo các bạn, vì sao bộ lọc lại báo lỗi? Câu trả lời nằm ở cách tổ chức bảng."
  },
  {
    "id": "canh03",
    "title": "Bảng đẹp khi in chưa chắc dùng được",
    "text": "Vì sao một bảng trông rất ngăn nắp lại không phân tích được? Nhiều nhân viên văn phòng có thói quen trình bày bảng cho đẹp khi in. Họ gộp ô tiêu đề, chèn dòng trống chia nhóm, hoặc viết ghi chú ngay trong cột số. Người làm phân tích khi nhận bảng như vậy phải mất hàng giờ để tách ô, xóa dòng trống và sửa định dạng. Tệ hơn, các hàm thống kê có thể bỏ sót bản ghi, hoặc cộng thêm cả dòng tổng phụ. Doanh thu bị đếm gấp đôi, tỉ lệ đổi trả giữa các kênh bị sai. Nếu quản lý dựa vào đó để nhập thêm hàng hay cắt ngân sách một kênh, doanh nghiệp mất tiền thật. Vì vậy, bảng để lưu và phân tích dữ liệu phải theo những quy tắc riêng."
  },
  {
    "id": "canh04",
    "title": "Google Sheets và bốn ưu thế khi làm việc nhóm",
    "text": "Vậy công cụ để làm việc với những bảng đó là gì? Trong môn này, các bạn dùng Google Sheets, ứng dụng bảng tính chạy trên trình duyệt, thuộc bộ công cụ văn phòng của Google. Doanh nghiệp thương mại điện tử ưa dùng Google Sheets vì bốn ưu thế. Một, nhiều bộ phận cùng làm trên một tệp duy nhất, cùng lúc. Hai, tệp tự lưu lịch sử phiên bản, thao tác nhầm thì khôi phục lại được. Ba, có đủ hàm xử lý văn bản, ngày tháng, điều kiện và bảng tổng hợp cho dữ liệu vừa và nhỏ. Bốn, kết nối thẳng với Google Forms và công cụ báo cáo, nên số liệu tự cập nhật."
  },
  {
    "id": "canh05",
    "title": "Một bảng dữ liệu gồm ba thành phần",
    "text": "Thử nhìn kỹ một bảng đơn hàng. Bảng được ghép từ những mảnh nào? Mảnh đầu tiên là dòng tiêu đề, hay Header. Đây là dòng đầu tiên và là dòng duy nhất chứa tên cột. Tên cột nên ngắn gọn, rõ nghĩa, không trùng nhau và không gộp ô, ví dụ mã đơn, ngày đặt, kênh bán. Mảnh thứ hai là trường thông tin, hay Field, chính là mỗi cột dọc. Mỗi cột chỉ mô tả một thuộc tính, và mọi ô trong cột phải cùng ý nghĩa, cùng kiểu dữ liệu. Mảnh thứ ba là bản ghi, hay Record, là mỗi hàng ngang bên dưới tiêu đề. Mỗi bản ghi là một đơn hàng, hoặc một sự kiện đơn lẻ."
  },
  {
    "id": "canh06",
    "title": "Năm kiểu dữ liệu và quy tắc căn lề",
    "text": "Tiếp theo là kiểu dữ liệu, thứ quyết định Google Sheets tính toán ra sao. Có năm kiểu cơ bản. Kiểu văn bản dùng cho mã đơn, tên sản phẩm, trạng thái, và mặc định căn lề trái. Kiểu số dùng cho số lượng hay tỉ lệ, và mặc định căn lề phải. Kiểu tiền tệ thực chất vẫn là số, chỉ được định dạng thêm ký hiệu đồng. Kiểu ngày giờ cũng căn phải, vì bên trong nó là một con số đếm ngày, nhờ vậy mới trừ được hai ngày cho nhau. Cuối cùng là kiểu luận lý, chỉ có hai giá trị đúng hoặc sai, như đã giao hay chưa giao. Nếu lưu số dưới dạng chữ, các hàm tính tổng, tính trung bình và sắp xếp theo ngày đều cho kết quả sai."
  },
  {
    "id": "canh07",
    "title": "Mẹo kiểm tra kiểu dữ liệu trong vài giây",
    "text": "Làm sao biết một ô đang ở kiểu gì? Cách nhanh nhất là nhìn lề. Khi chưa ai chỉnh căn lề, số và ngày nằm sát bên phải, chữ nằm sát bên trái. Một ô số mà lại nằm bên trái, gần như chắc chắn nó đang bị lưu thành chữ. Cách thứ hai là dùng hàm kiểm tra. Hàm kiểm tra là số trả về đúng khi ô chứa số thật. Hàm kiểm tra là chữ trả về đúng khi ô chứa văn bản. Hai mẹo này giúp các bạn phát hiện lỗi kiểu dữ liệu trước khi nó làm sai cả báo cáo."
  },
  {
    "id": "canh08",
    "title": "Bốn nguyên tắc của bảng dữ liệu sạch",
    "text": "Có thành phần và kiểu dữ liệu rồi, một bảng sạch cần tuân theo bốn nguyên tắc, gọi là chuẩn Tidy Data. Nguyên tắc một, chỉ có một dòng tiêu đề, nằm gọn ở dòng một. Nhờ vậy bộ lọc và bảng tổng hợp nhận đúng từng cột. Nguyên tắc hai, không gộp ô. Mỗi ô chỉ chứa một giá trị, giá trị nhóm phải lặp lại ở từng dòng. Nếu gộp ô, vùng chọn sẽ bị đứt khi sắp xếp hoặc kéo công thức. Nguyên tắc ba, không chèn dòng trống hay dòng tổng phụ vào giữa bảng, để không bị cộng doanh thu hai lần. Nguyên tắc bốn, mỗi cột chỉ một kiểu dữ liệu. Cột tiền chỉ chứa số thuần, không gõ tay chữ VNĐ vào ô."
  },
  {
    "id": "canh09",
    "title": "Thực hành trên Google Sheets: tạo bản sao và bỏ gộp ô",
    "text": "Bây giờ, mình làm thật trên Google Sheets với một bảng báo cáo bị trình bày kiểu in ấn. Bảng này dựng từ dữ liệu thực hành Coolmate, số liệu là giả định. Bước một, giữ nguyên bảng gốc. Các bạn bấm chuột phải vào thẻ trang tính ở góc dưới, chọn Duplicate để tạo bản sao, rồi đổi tên thành Structured Data. Làm vậy để nếu lỡ thao tác sai, các bạn vẫn còn nguyên dữ liệu gốc để đối chiếu. Từ giờ mình chỉ thao tác trên bản sao. Bước hai, bỏ gộp ô. Các bạn bấm vào ô vuông ở góc trên bên trái để chọn cả bảng, nhờ vậy thao tác tiếp theo áp dụng cho mọi ô cùng lúc. Trên thanh menu, chọn Format, rồi Merge cells, rồi Unmerge. Lệnh Unmerge tách mỗi ô gộp về thành từng ô riêng, vì ô gộp khiến bộ lọc và công thức đọc sai dữ liệu. Các ô gộp tách ra, để lại những ô trống. Các bạn điền lại giá trị nhóm vào từng ô trống đó, để mỗi dòng tự mang đủ thông tin của mình, và rút gọn tiêu đề về đúng một dòng."
  },
  {
    "id": "canh10",
    "title": "Thực hành: xóa dòng nhiễu, đặt kiểu dữ liệu, khóa tiêu đề",
    "text": "Tiếp theo là bước ba, xóa các dòng nhiễu. Các bạn chọn các dòng tiêu đề báo cáo phía trên, các dòng trống và dòng tổng cộng nằm giữa bảng. Bấm chuột phải vào số dòng ở bên trái, chọn Delete selected rows để xóa. Những dòng này không phải dữ liệu, nếu để lại sẽ bị cộng nhầm vào kết quả. Bước bốn, đặt đúng kiểu cho từng cột. Ô nào còn dính chữ VNĐ thì xóa phần chữ đó trước, cách xóa hàng loạt các bạn sẽ học ở Lesson ba. Sau đó chọn cột giá trị đơn, vào Format, chọn Number, rồi Currency. Định dạng này giúp Google Sheets hiểu cột là số tiền, vừa tính toán được, vừa hiện ký hiệu tiền. Chọn cột ngày đặt, vào Format, Number, rồi Date, để sắp xếp và lọc theo thời gian cho đúng. Cuối cùng, vào View, chọn Freeze, rồi chọn một dòng, để dòng tiêu đề luôn đứng yên khi cuộn xuống. Để kiểm tra, các bạn bấm vào biểu tượng phễu, Create a filter. Nếu mọi cột đều có nút lọc và lọc được bình thường, bảng đã sẵn sàng để phân tích."
  },
  {
    "id": "canh11",
    "title": "Kết quả ở Coolmate: ba phút thay vì nhiều giờ",
    "text": "Quay lại bài toán của Coolmate. Áp dụng đúng quy trình này, nhóm phân tích gộp bốn trang tính thành một bảng phẳng duy nhất, gồm mười cột chuẩn trên dòng một. Đó là mã đơn, ngày đặt, kênh bán, kho xuất, nhóm sản phẩm, số lượng, giá trị đơn, phí vận chuyển, đã giao, và yêu cầu đổi trả. Mã đơn và kênh bán là văn bản, ngày đặt là ngày, số lượng là số. Giá trị đơn là tiền tệ, còn yêu cầu đổi trả là đúng hoặc sai. Sau khi chuẩn hóa, trưởng nhóm chỉ mất chưa đầy ba phút để gộp hơn bốn mươi tám nghìn đơn của cả bốn kênh. Bộ lọc chạy được, bảng tổng hợp đo đúng tỉ lệ đổi trả theo từng kho và từng dòng sản phẩm."
  },
  {
    "id": "canh12",
    "title": "Hai lỗi cấu trúc người mới hay mắc",
    "text": "Nhưng ngay cả khi đã biết bốn nguyên tắc, người mới vẫn hay mắc hai lỗi. Lỗi thứ nhất là trộn bảng lưu dữ liệu với bảng báo cáo. Ví dụ, tô màu vàng cho đơn ưu tiên thay vì thêm một cột mức ưu tiên. Google Sheets không lọc hay tính tổng theo màu ô bằng hàm thông thường, nên thông tin đó coi như mất. Lỗi thứ hai là nhập số điện thoại hay mã có số không ở đầu dưới dạng số. Hệ thống sẽ tự xóa mất số không đó. Cách làm đúng là tách riêng trang dữ liệu phẳng và trang báo cáo. Với mã và số điện thoại, đặt định dạng Plain text trước khi nhập. Với tiền tệ, dùng định dạng hiển thị thay vì gõ chữ kèm số."
  },
  {
    "id": "canh13",
    "title": "Tổng kết",
    "text": "Trở lại câu hỏi ban đầu. Bộ lọc báo lỗi vì bảng có tiêu đề gộp ô, dòng trống, dòng tổng giữa bảng và chữ lẫn trong cột số. Qua bài này, các bạn nhớ ba ý. Một, mọi bảng phân tích gồm một dòng tiêu đề, các cột thuộc tính và các hàng bản ghi đơn lẻ. Hai, phân biệt đúng năm kiểu dữ liệu: văn bản, số, tiền tệ, ngày giờ và luận lý, và nhìn lề để phát hiện ô sai kiểu. Ba, bảng sạch theo bốn nguyên tắc. Một dòng tiêu đề, không gộp ô, không dòng trống hay dòng tổng giữa bảng, và mỗi cột một kiểu dữ liệu. Ở Lesson hai, các bạn sẽ học cách nhận diện các lỗi dữ liệu thường gặp ngay bằng mắt. Bây giờ, các bạn mở bài đọc và thử chuẩn hóa một bảng báo cáo theo bốn bước vừa làm. Cảm ơn các bạn đã theo dõi, hẹn gặp lại trong các bài học tiếp theo."
  }
];
