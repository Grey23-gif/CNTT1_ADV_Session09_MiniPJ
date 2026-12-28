## Lệnh
- Chạy toàn bộ kiểm thử : `npm test`
- Xem danh sách sách: `node scripts/try.js books`
- Thử mượn sách: `node scripts/try.js borrow S03 BD05`.
- Thử trả sách: `node scripts/try.js return PM004`.
- Dùng `scripts/try.js để thử app trên bản sao dữ liệu

## Cấu trúc thư mục
- `src/app.js`: tiếp nhận và xử lí lệnh từ CLI
- `src/store.js`: đọc và ghi dữ liệu JSON
- `src/dates.js`: xử lí ngày tháng
- `data`: chứa dữ liệu sách, người đọc và phiếu mượn
- `docs/contract.md`: hợp đồng của dự án
-  `scripts/try.js`: chạy thử trên bản sao dữ liệu
- `test/contract.test.js`: kiểm thử của hợp đồng
- `package.json`: cấu hình dự án và lệnh kiểm thử

## Quy ước code
- Sử dụng node.js thuần và ConmmonJS
- Đọc và ghi dữ liệu qua readData, writeData
- Lấy ngày hiện tại qua today()
- Sử dụng format để hiển thị ngày theo DD/MM/YYYY
- Mã nhập không phân biệt hoa thường và bỏ khoảng trắng 2 đầu
- Kết quả in ra phải đúng từng chữ theo hợp đồng.
- Thành công dùng console.log và mã thoát 0.
- Lỗi người dùng dùng console.error và mã thoát 1.
- Kiểm tra lỗi theo đúng thứ tự trong hợp đồng.
- Không thay đổi dữ liệu khi lệnh thất bại.
- Chỉ thực hiện công việc thuộc task được giao.
- Chạy các lệnh kiểm thử của task trước khi báo hoàn thành.

## Không được làm
- Không sửa tay dữ liệu trong data/.
- Không sửa test/contract.test.js.
- Không sửa docs/contract.md.
- Không cài thêm gói npm.
- Không tự chạy git commit.
- Không thực hiện task tiếp theo khi chưa được giao.
- Không tự ý thay đổi spec đã được duyệt.
- Không chỉnh sửa các tệp ngoài phạm vi công việc.