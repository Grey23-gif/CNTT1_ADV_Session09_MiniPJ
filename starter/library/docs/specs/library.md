# Đặc tả thư viện câu lạc bộ
Người duyệt: Nguyễn Trọng Đăng Dương · Trạng thái: Đã duyệt

## User story

- Là chị Ngọc phụ trách thư viện, mình muốn ghi nhận mượn và trả sách theo quy định của câu lạc bộ, để theo dõi số bản còn và người đang giữ sách.
- Là chị Ngọc phụ trách thư viện, mình muốn xem các phiếu quá hạn, để biết ai cần trả sách mà không phải dò sổ cuối tuần.
- Là chị Ngọc phụ trách thư viện, mình muốn tìm sách bằng một cụm trong tên sách hoặc tên tác giả, kể cả khi gõ không dấu hay khác hoa thường, để trả lời nhanh thư viện có sách và còn bản hay không.

## Tiêu chí chấp nhận

Giữ nguyên toàn bộ hợp đồng bốn lệnh trong `docs/contract.md`, gồm quy định dữ liệu, ngày tháng, chuẩn hóa mã, thứ tự kiểm tra lỗi và nội dung in ra. Các ví dụ dưới đây dùng dữ liệu mẫu và ngày 18/12/2026 mặc định của `scripts/try.js`; không đặt biến môi trường `TODAY` khác khi đối chiếu. Mỗi lần gọi script dùng bản sao mới; các lệnh nối bằng `+` dùng chung một bản sao.

Trong mỗi tiêu chí, khối kết quả ghi chính xác các dòng app in ra. Script còn in dòng `mã thoát N` sau mỗi lệnh (N là mã thoát ghi bên dưới); với chuỗi lệnh, script còn in dòng `$ node src/app.js ...` trước từng lệnh theo cách hoạt động sẵn có. Kết quả thành công dùng stdout; lỗi người dùng dùng stderr, không có stdout từ app và không thay đổi dữ liệu. Không sửa dữ liệu thật khi chạy thử.

1. Xem đủ sách theo thứ tự trong dữ liệu, số bản còn bằng tổng bản trừ số phiếu chưa trả: `node scripts/try.js books` →

   ```text
   S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2
   S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1
   S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3
   S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2
   S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1
   S06 | Git cho người mới | Vũ Đức Anh | còn 1/2
   S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1
   S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2
   ```

   → mã thoát 0.

2. Mượn hợp lệ tạo mã phiếu kế tiếp, hạn sau 14 ngày, lưu phiếu chưa trả: `node scripts/try.js borrow S03 BD05` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.

3. Mã nhập bỏ khoảng trắng hai đầu và không phân biệt hoa thường: `node scripts/try.js borrow " s03 " " bd05 "` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.

4. Thiếu tham số mượn: `node scripts/try.js borrow S01` → `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.

5. Kiểm tra sách trước bạn đọc; câu lỗi giữ chữ nhập sau khi bỏ khoảng trắng hai đầu: `node scripts/try.js borrow " s99 " BD09` → `Không có sách s99` → mã thoát 1.

6. Bạn đọc không tồn tại: `node scripts/try.js borrow S01 BD09` → `Không có bạn đọc BD09` → mã thoát 1.

7. Chặn người có sách quá hạn trước khi kiểm tra sách hết bản: `node scripts/try.js borrow S02 BD04` → `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.

8. Chặn người giữ đủ 3 cuốn trước khi kiểm tra sách hết bản: `node scripts/try.js borrow S02 BD03` → `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.

9. Sách hết bản: `node scripts/try.js borrow S02 BD05` → `Sách S02 đã hết bản` → mã thoát 1.

10. Trả đúng hạn: `node scripts/try.js return PM004` → `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.

11. Trả trễ có số ngày trễ: `node scripts/try.js return PM003` → `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.

12. Thiếu mã phiếu: `node scripts/try.js return` → `Cách dùng: node src/app.js return <mã phiếu>` → mã thoát 1.

13. Phiếu không tồn tại: `node scripts/try.js return PM999` → `Không có phiếu PM999` → mã thoát 1.

14. Phiếu đã trả: `node scripts/try.js return PM001` → `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.

15. Chỉ liệt kê phiếu chưa trả có hạn trước hôm nay; hạn sớm trước, cùng hạn theo mã phiếu. Phiếu PM008 đến hạn đúng hôm nay không quá hạn: `node scripts/try.js overdue` →

    ```text
    PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày
    PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày
    ```

    → mã thoát 0.

16. Trả hết phiếu quá hạn rồi tra lại: `node scripts/try.js return PM003 + return PM009 + overdue` → app lần lượt in:

    ```text
    Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)
    Đã trả phiếu PM009: S07 của BD02 (trễ 3 ngày)
    Không có phiếu quá hạn
    ```

    → mã thoát từng lệnh 0, 0, 0; mã thoát script 0.

17. Thêm lệnh `search "<từ khóa>"`, nhận đúng một tham số từ khóa. Tìm cụm liên tiếp trong tên sách HOẶC tên tác giả, không ghép hai trường để tìm; bỏ khoảng trắng hai đầu từ khóa, không phân biệt hoa thường và dấu tiếng Việt, coi `đ` như `d`. Từ khóa nhiều từ cần đặt trong dấu ngoặc kép. `node scripts/try.js search "  LAP TRINH  "` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` → mã thoát 0.

18. Tìm theo tên tác giả không dấu: `node scripts/try.js search hung` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` → mã thoát 0.

19. Chuẩn hóa chữ đ: `node scripts/try.js search do` → `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1` → mã thoát 0.

20. Tìm cụm có dấu: `node scripts/try.js search "mạng máy"` → `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0.

21. Không đảo thứ tự từ để tìm: `node scripts/try.js search "trinh lap"` → `Không tìm thấy sách` → mã thoát 0.

22. Không tìm thấy là kết quả thành công: `node scripts/try.js search "thiên văn"` → `Không tìm thấy sách` → mã thoát 0.

23. Kết quả giữ thứ tự trong `books.json`, dùng định dạng của `books`, hiện cả sách hết bản và mỗi sách chỉ một dòng: `node scripts/try.js search "cơ"` →

    ```text
    S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2
    S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2
    ```

    → mã thoát 0.

24. Sách hết bản vẫn hiện: `node scripts/try.js search web` → `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1` → mã thoát 0.

25. Thiếu từ khóa: `node scripts/try.js search` → `Cách dùng: node src/app.js search "<từ khóa>"` → mã thoát 1.

26. Từ khóa chỉ có khoảng trắng: `node scripts/try.js search "   "` → `Cách dùng: node src/app.js search "<từ khóa>"` → mã thoát 1.

27. Thừa tham số: `node scripts/try.js search lap trinh` → `Cách dùng: node src/app.js search "<từ khóa>"` → mã thoát 1.

28. Số bản trong kết quả tìm cập nhật sau khi mượn: `node scripts/try.js borrow S03 BD05 + search mang` → app lần lượt in:

    ```text
    Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027
    S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3
    ```

    → mã thoát từng lệnh 0, 0; mã thoát script 0.

29. Số bản trong kết quả tìm cập nhật sau khi trả: `node scripts/try.js return PM009 + search web` → app lần lượt in:

    ```text
    Đã trả phiếu PM009: S07 của BD02 (trễ 3 ngày)
    S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 1/1
    ```

    → mã thoát từng lệnh 0, 0; mã thoát script 0.

30. Tìm kiếm chỉ đọc, không thay đổi số bản còn: `node scripts/try.js search web + search web` → app lần lượt in:

    ```text
    S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1
    S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1
    ```

    → mã thoát từng lệnh 0, 0; mã thoát script 0.

31. Lệnh thất bại không thay đổi dữ liệu: `node scripts/try.js borrow S02 BD05 + search "giai thuat"` → app lần lượt in:

    ```text
    Sách S02 đã hết bản
    S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1
    ```

    → mã thoát từng lệnh 1, 0; mã thoát script 0.

32. Khối cách dùng giữ các dòng hiện có và thêm dòng cho `search`. Khi không truyền lệnh hoặc nhập lệnh không tồn tại, app in khối này bằng stderr, mã thoát 1 theo hợp đồng. Kiểm tra bằng lệnh không tồn tại: `node scripts/try.js delete-all` →

    ```text
    Cách dùng:
      node src/app.js books                           danh sách sách và số bản còn
      node src/app.js borrow <mã sách> <mã bạn đọc>   tạo phiếu mượn, hạn trả sau 14 ngày
      node src/app.js return <mã phiếu>               trả sách
      node src/app.js overdue                         phiếu quá hạn chưa trả
      node src/app.js search "<từ khóa>"                  tìm sách theo tên hoặc tác giả
    ```

    → mã thoát 1.

## Ngoài phạm vi

- Thay đổi hợp đồng bốn lệnh, sửa dữ liệu mẫu bằng tay hoặc sửa bộ kiểm thử hợp đồng.
- Phân loại chủ đề bằng trường dữ liệu mới, tìm theo nghĩa, từ đồng nghĩa, sửa lỗi chính tả hoặc tìm gần đúng.
- Tìm riêng từng trường bằng tùy chọn, bộ lọc chỉ sách còn bản, phân trang hoặc sắp xếp kết quả mới.
- Lệnh thêm/sửa/xóa sách và bạn đọc; nhập dữ liệu từ sổ tay; giao diện web, đăng nhập hoặc phân quyền.
- Gia hạn, đặt trước, tính tiền phạt và tự gửi thông báo nhắc quá hạn.
- Lập plan, viết mã triển khai hoặc commit trong bước ghi spec này.
