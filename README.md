# Giáng Sinh cùng CTV OEP

Trang công khai này có cảnh rừng, nhạc lưu sẵn và hai lối vào. Nút **Gửi lời chúc** mở Google Form. Nút **Đọc thiệp riêng** đưa bạn tới trang Google Apps Script riêng. Hãy đăng nhập bằng tài khoản sở hữu bản triển khai đó. Google kiểm tra quyền xem trên máy chủ.

## Chỉnh thiệp trong Google Sheets

Trong bảng phản hồi của Form, mở tab **Form Responses 1**. Bắt đầu từ hàng 2, chọn đúng dòng cần sửa và giữ nguyên tiêu đề ở hàng 1.

| Cột | Dùng để làm gì |
| --- | --- |
| C · Gửi lời chúc ở đây nhé | Sửa nội dung và lỗi chính tả của lời chúc. |
| D · Gửi cho mình 1 bức ảnh xinh đẹp nhất nhé | Giữ nguyên liên kết ảnh do Form tạo. |
| E · Tên bạn là gì nè | Sửa tên hoặc biệt danh hiển thị dưới lời chúc. Để trống nếu muốn ký là “Một bạn OEP”. |

Phiên bản 2 của trang đọc riêng nhận diện cột tên theo tiêu đề. Nếu bạn di chuyển cột, hãy di chuyển cả tiêu đề và dữ liệu bên dưới. Câu trả lời về việc tham gia không xuất hiện trên thiệp.

Khi bạn sửa nội dung hoặc tên trong Sheet, trang riêng tự đọc lại sau khoảng 30 giây. Bạn có thể tải lại trang để xem ngay. Những lần sửa này không yêu cầu cập nhật GitHub. Gói GitHub chỉ mở trang riêng qua đường dẫn triển khai Apps Script hiện có.

## Đăng lên GitHub Pages

1. Giải nén và đưa nội dung thư mục này lên kho GitHub. Đặt `index.html` ngay ở thư mục gốc, cùng cấp với `assets/` và các tệp JavaScript.
2. Vào Settings → Pages. Chọn Deploy from a branch, nhánh main và thư mục / (root), sau đó bấm Save.
3. Mở link Pages sau khi GitHub triển khai xong và thử nút **Gửi lời chúc**. Bạn cũng có thể gửi trực tiếp link Form cho bạn bè.

## Dữ liệu và nhạc

- Gói công khai không chứa phản hồi, email, ảnh bạn bè, địa chỉ Sheet hoặc khóa truy cập. Giữ quyền Google Apps Script ở **Only myself**. Hãy giữ tệp giao diện trong My Drive để web riêng hoạt động.
- Mỗi phản hồi có ảnh hoặc lời chúc tạo một cây trên trang riêng. Trang kiểm tra phản hồi mới khoảng 30 giây một lần khi đang mở. Khung ảnh ngang 16∶9, gợi ý 1600 × 900 px.
- Nhạc là bản phối không lời của We Wish You a Merry Christmas và Silent Night. Nếu trình duyệt chặn tự phát, chạm vào cảnh rừng hoặc nút nhạc. Muốn đổi nhạc trang công khai, thay `assets/noel.mp3` bằng tệp cùng tên mà bạn có quyền sử dụng. Trang riêng có bản nhạc đóng gói độc lập.
