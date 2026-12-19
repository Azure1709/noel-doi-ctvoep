# Giáng Sinh cùng CTV OEP

Chào mừng bạn đến với khu rừng Giáng Sinh của đội CTV OEP! 🎄

[Đi dạo và mở thiệp](https://azure1709.github.io/noel-doi-ctvoep/)

Chọn **Bắt đầu dạo bước** rồi cuộn chuột, vuốt lên hoặc dùng phím mũi tên để ghé thăm từng cây thông. Bạn cũng có thể chọn trực tiếp một cây để mở thiệp, nhấn vào ảnh để phóng to hoặc nhấn biểu tượng ngôi nhà để về đầu đường.

Khung thiệp tự mở rộng theo độ dài lời chúc. Nếu thư vẫn dài hơn màn hình, dùng **‹** và **›** trong thiệp để lật trang mà không cần cuộn.

Chọn **Gửi lời chúc** để gửi vài dòng và một tấm ảnh qua Google Forms. **Tên, ảnh và lời chúc sẽ hiển thị công khai**, nên hãy chọn ảnh bạn được phép chia sẻ.

## Chạy trên máy (local)

Đây là trang web tĩnh viết bằng HTML, CSS và JavaScript, không cần bước build. Chọn một trong hai cách sau:

### Cách 1: Dùng Live Server trong VS Code

1. Mở thư mục dự án trong VS Code.
2. Cài tiện ích [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) của Ritwick Dey.
3. Nhấp chuột phải vào [index.html](./index.html) và chọn **Open with Live Server**. Trình duyệt sẽ tự mở trang.

### Cách 2: Dùng terminal với Node.js

Nếu máy đã cài [Node.js](https://nodejs.org/), mở terminal tại thư mục chứa `index.html` và chạy:

```sh
npx http-server . -a 127.0.0.1 -p 8080
```

Mở [http://127.0.0.1:8080](http://127.0.0.1:8080) trong trình duyệt. Nhấn `Ctrl+C` trong terminal để dừng máy chủ.

Nếu PowerShell chặn `npx.ps1`, thay `npx` bằng `npx.cmd` trong lệnh trên.

### Lưu ý khi chạy local

- Nếu nhạc không tự phát, nhấn biểu tượng nốt nhạc ở góc trên bên phải.
- Cần kết nối Internet để tải thiệp, ảnh và mở Google Forms. Trang tự kiểm tra lời chúc mới khoảng 30 giây một lần.
