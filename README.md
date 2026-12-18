# Giáng Sinh cùng CTV OEP

[Đi dạo và mở thiệp](https://azure1709.github.io/noel-doi-ctvoep/)

Cuộn, vuốt lên, bấm vào một cây hoặc dùng các phím mũi tên. Đến mỗi cây, thiệp hiện ra cùng lời chúc, tên người gửi và ảnh. Chạm vào ảnh để phóng to. Nút hình ngôi nhà đưa bạn về đầu đường.

## Gửi lời chúc

Bấm **Gửi lời chúc** để mở Google Form. Tên, ảnh và lời chúc sẽ hiển thị công khai. Chỉ gửi ảnh bạn được phép chia sẻ. Khung ngang 16:9 phù hợp với ảnh 1600 × 900 px. Bạn cũng có thể dùng ảnh dọc.

## Cập nhật cho người quản lý

- Chỉnh lời chúc ở cột C và tên ở cột E của bảng phản hồi. Nếu để trống tên, thiệp sẽ ký “Một bạn OEP”.
- Giữ nguyên tên các cột của Form. Muốn ẩn một thiệp, thêm cột **Ẩn** nếu chưa có rồi nhập **x** vào dòng đó. Xóa chữ **x** để hiện lại.
- Trang đang mở kiểm tra phản hồi mới khoảng 30 giây một lần và giữ vị trí khi có thêm thiệp. Không cần sửa mã mỗi lần có phản hồi mới.
- Apps Script chỉ trả về dữ liệu thiệp và ảnh trong thư mục nhận ảnh của Form. Giao diện không có quyền sửa bảng. Bảng và tệp gốc được quản lý riêng trên Google Drive.

## Chạy trang

Đưa các tệp ở thư mục gốc lên GitHub Pages. Có thể thử tại máy bằng `python -m http.server 8000`. Cần mạng để tải phản hồi. Nhạc lưu ở `assets/noel.mp3` và lặp lại sau khi trình duyệt cho phép phát âm thanh.
