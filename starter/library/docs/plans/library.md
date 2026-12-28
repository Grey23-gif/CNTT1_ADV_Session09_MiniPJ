**Spec:** `docs/specs/library.md`

# Kế hoạch triển khai thư viện câu lạc bộ

Các đường dẫn và lệnh bên dưới tính từ `SS9/starter/library/`. Đây là kế hoạch để duyệt; chỉ thực hiện từng task khi được giao. Mỗi task kết thúc bằng việc dừng để người dùng đọc diff, không tự chuyển task và không commit.

Đã đối chiếu spec đã duyệt, `docs/contract.md`, `AGENTS.md` và mã nguồn hiện có. `src/app.js` mới có `run(params)` trả cách dùng; `src/store.js`, `src/dates.js`, `scripts/try.js` và 18 ca kiểm thử hợp đồng đã có sẵn. Dùng Node thuần, CommonJS; giữ nguyên các tệp này trừ `src/app.js`. Không sửa `data/`, spec, contract, bộ test hợp đồng hoặc `package.json`; không cài gói npm.

Quy ước kiểm tra:

- Các ví dụ `scripts/try.js` dùng ngày mặc định 18/12/2026; khi đối chiếu, biến `TODAY` phải chưa được đặt từ bên ngoài. Mỗi lần gọi script dùng bản sao mới; dấu `+` nối các lệnh trên cùng bản sao.
- Mỗi Run bên dưới có Expected tương ứng. Kết quả ghi là dòng app in ra; script còn in `mã thoát N` sau mỗi lệnh và `$ node src/app.js ...` trước từng lệnh trong chuỗi. Mã thoát script là mã của lệnh cuối, kể cả chuỗi có lệnh lỗi ở giữa.
- Kiểm thử tự động gọi CLI bằng `spawnSync`, tách stdout/stderr và kiểm mã thoát thực. `scripts/try.js` gộp hai luồng khi hiển thị nên không dùng nó để kết luận app đã xuất đúng luồng.
- Thành công: stdout đúng toàn bộ các dòng dự kiến, stderr rỗng, mã 0. Lỗi: stdout rỗng, stderr đúng thông báo, mã 1; dữ liệu trước/sau bằng nhau theo nội dung từng tệp.
- Mọi kiểm thử có ghi dữ liệu dùng thư mục tạm và `APP_DATA`, dọn bản sao sau ca kiểm. Dữ liệu của app chỉ đọc/ghi qua `readData`/`writeData`; fixture riêng trong bản sao có thể chuẩn bị bằng hai hàm này. Không chạy lệnh mượn/trả trực tiếp trên dữ liệu thật.

### Task 1: Hiển thị danh sách sách và dựng bộ hỗ trợ kiểm thử trên bản sao

**Files:**

- Modify: `src/app.js`
- Create: `test/helpers/library.js`
- Create: `test/books.test.js`

**Interfaces:**

- Consumes: Không có task trước; dùng giao diện sẵn có `run(params)`, `readData(name)` và `writeData(name, data)`.
- Produces: Nhánh `books` trong `run(params)` trả `{ code: 0, lines: string[] }`; hàm nội bộ dùng chung `remainingCopies(book, loans)` và `formatBookLine(book, loans)`; helper `withLibrary(callback, { today } = {})` cấp cho callback `run(args)`, `read(name)`, `write(name, rows)`, `snapshot()`. `run` trả `{ code, stdout, stderr }` với nguyên văn luồng ra. Helper tạo bản sao mới, mặc định `TODAY=2026-12-18`, phục hồi môi trường và dọn bản sao trong `finally`; `snapshot()` trả nội dung ba tệp JSON.

1. Tạo helper bằng thư viện chuẩn Node; đặt `APP_DATA` cho bản sao, chạy app ở tiến trình con. Tránh thay đổi môi trường dùng chung giữa các ca chạy song song.
2. Thêm nhánh `books`, đọc sách và phiếu qua `readData`; chỉ đếm phiếu có `return_date === null`. Tách cách tính số bản và định dạng dòng để `search` dùng lại sau này, giữ thứ tự `books.json` và không ghi dữ liệu.
3. Viết kiểm thử so toàn bộ tám dòng, stdout/stderr, mã thoát và snapshot không đổi; kiểm tra phiếu đã trả không làm giảm số bản.
4. Kiểm tra tiêu chí 1:

   Run: `node scripts/try.js books`

   Expected: App in đúng tám dòng sau, mã 0:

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

   Run: `node --test test/books.test.js`

   Expected: 0 ca thất bại; tám dòng khớp nguyên văn, stderr rỗng, mã 0 và snapshot ba tệp không đổi.
5. Dừng để người dùng đọc diff của task này; chờ được giao task tiếp theo.

### Task 2: Ghi nhận mượn sách và kiểm tra lỗi theo thứ tự hợp đồng

**Files:**

- Modify: `src/app.js`
- Create: `test/borrow.test.js`

**Interfaces:**

- Consumes: Task 1 cung cấp `remainingCopies`, nhánh `books` và `withLibrary` cùng các thao tác kiểm dữ liệu trên bản sao.
- Produces: Nhánh `borrow` trả `{ code: 0, lines: [message] }` hoặc `{ code: 1, errors: [message] }`; lưu phiếu mới đúng schema khi hợp lệ. Hàm nội bộ chuẩn hóa mã giữ cả giá trị trim để báo lỗi và giá trị viết hoa để tra cứu.

1. Chuẩn hóa mã bằng trim và đối chiếu không phân biệt hoa thường; thông báo thành công dùng mã trong dữ liệu, lỗi không tồn tại dùng đúng chữ nhập sau trim.
2. Kiểm lần lượt: thiếu tham số → không có sách → không có bạn đọc → có phiếu quá hạn → đang giữ ít nhất 3 cuốn → sách hết bản. Chỉ xét phiếu chưa trả; hạn đúng hôm nay chưa quá hạn. Không gọi `writeData` trên nhánh lỗi.
3. Dùng `today()`, `addDays` và `formatDate` sẵn có. Mã mới lấy số lớn nhất trong tất cả phiếu cộng 1, không dựa vào độ dài mảng hoặc thứ tự phiếu. Lưu `borrow_date`, `due_date` dạng ISO, `return_date: null`, chỉ thêm phiếu vào `loans` sau mọi kiểm tra.
4. Viết test cho tiêu chí 2–9, kiểm schema phiếu lưu, thứ tự ưu tiên lỗi và snapshot không đổi cho từng lỗi. Thêm fixture chỉ trong bản sao: phiếu không theo thứ tự mã, mã lớn nhất thuộc phiếu đã trả; người đọc có hạn đúng hôm nay; ngày thử khác ngày mẫu để xác nhận lấy ngày qua `today()`.
5. Kiểm từng tiêu chí:

   Run: `node scripts/try.js borrow S03 BD05`

   Expected: Tiêu chí 2: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, mã 0.

   Run: `node scripts/try.js borrow " s03 " " bd05 "`

   Expected: Tiêu chí 3: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, mã 0.

   Run: `node scripts/try.js borrow S01`

   Expected: Tiêu chí 4: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`, mã 1.

   Run: `node scripts/try.js borrow " s99 " BD09`

   Expected: Tiêu chí 5: `Không có sách s99`, mã 1; lỗi sách xuất hiện trước lỗi bạn đọc.

   Run: `node scripts/try.js borrow S01 BD09`

   Expected: Tiêu chí 6: `Không có bạn đọc BD09`, mã 1.

   Run: `node scripts/try.js borrow S02 BD04`

   Expected: Tiêu chí 7: `BD04 có sách quá hạn, cần trả trước khi mượn`, mã 1.

   Run: `node scripts/try.js borrow S02 BD03`

   Expected: Tiêu chí 8: `BD03 đang mượn 3 cuốn, không mượn thêm được`, mã 1.

   Run: `node scripts/try.js borrow S02 BD05`

   Expected: Tiêu chí 9: `Sách S02 đã hết bản`, mã 1.

   Run: `node --test test/borrow.test.js test/books.test.js`

   Expected: 0 ca thất bại; trên bản sao mẫu, PM010 có `book=S03`, `reader=BD05`, `borrow_date=2026-12-18`, `due_date=2027-01-01`, `return_date=null`; `books` sau mượn có S03 `còn 1/3`. Từng nhánh lỗi giữ nguyên cả ba tệp. Với fixture ngày `2026-12-19`, phiếu mới lưu hạn `2027-01-02`; hạn bằng hôm nay không chặn mượn.
6. Dừng để người dùng đọc diff của task này; chờ được giao task tiếp theo.

### Task 3: Ghi nhận trả sách và số ngày trả trễ

**Files:**

- Modify: `src/app.js`
- Create: `test/return.test.js`

**Interfaces:**

- Consumes: Task 1 cung cấp helper bản sao và `books`; Task 2 cung cấp chuẩn hóa mã và nhánh `borrow` để kiểm chuỗi mượn/trả.
- Produces: Nhánh `return` trả kết quả theo cùng cấu trúc của `run`; cập nhật duy nhất `return_date` của phiếu hợp lệ bằng `today()`, giữ nguyên các trường còn lại và các phiếu khác.

1. Kiểm lỗi theo thứ tự thiếu mã → phiếu không tồn tại → phiếu đã trả; dùng chuẩn hóa mã của Task 2.
2. Tính trễ bằng `daysBetween(due_date, today())`; chỉ thêm hậu tố khi lớn hơn 0. Hiển thị ngày đã trả bằng `formatDate`; ghi dữ liệu sau kiểm tra, không ghi lại phiếu đã trả.
3. Viết test tiêu chí 10–14, chuẩn hóa mã phiếu, trả đúng ngày đến hạn, ngày thử khác ngày mẫu; kiểm dữ liệu lưu và snapshot từng trường hợp lỗi.
4. Kiểm từng tiêu chí:

   Run: `node scripts/try.js return PM004`

   Expected: Tiêu chí 10: `Đã trả phiếu PM004: S03 của BD03`, mã 0.

   Run: `node scripts/try.js return PM003`

   Expected: Tiêu chí 11: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`, mã 0.

   Run: `node scripts/try.js return`

   Expected: Tiêu chí 12: `Cách dùng: node src/app.js return <mã phiếu>`, mã 1.

   Run: `node scripts/try.js return PM999`

   Expected: Tiêu chí 13: `Không có phiếu PM999`, mã 1.

   Run: `node scripts/try.js return PM001`

   Expected: Tiêu chí 14: `Phiếu PM001 đã trả ngày 02/12/2026`, mã 1.

   Run: `node --test test/return.test.js test/borrow.test.js test/books.test.js`

   Expected: 0 ca thất bại; trả PM004 lưu `return_date=2026-12-18`, S03 thành `còn 3/3`; trả PM003 chỉ cập nhật phiếu đó, không thay `books` hoặc `readers`. Đầu vào `" pm004 "` trả cùng kết quả PM004; `" pm999 "` báo `Không có phiếu pm999`. Trả đúng hạn không có hậu tố trễ; các lỗi không thay nội dung ba tệp.
5. Dừng để người dùng đọc diff của task này; chờ được giao task tiếp theo.

### Task 4: Liệt kê phiếu quá hạn và hoàn tất bốn lệnh hợp đồng

**Files:**

- Modify: `src/app.js`
- Create: `test/overdue.test.js`

**Interfaces:**

- Consumes: Task 1 cung cấp helper kiểm thử; Task 2 cung cấp quy tắc phiếu chưa trả và ngày hiện tại; Task 3 cung cấp nhánh `return` để kiểm trạng thái sau trả.
- Produces: Nhánh `overdue` chỉ đọc, trả `{ code: 0, lines: string[] }`, sắp theo `due_date` tăng dần rồi mã phiếu tăng dần; cả bốn lệnh đáp ứng bộ test hợp đồng gốc.

1. Lọc `return_date === null` và `due_date < today()`; không đưa hạn đúng hôm nay hoặc phiếu đã trả vào kết quả.
2. Sắp xếp trên danh sách kết quả, định dạng bằng `formatDate`/`daysBetween`; danh sách rỗng in đúng `Không có phiếu quá hạn`, không ghi dữ liệu.
3. Viết test tiêu chí 15–16 và fixture bản sao có phiếu cùng hạn nhưng đảo thứ tự mã, phiếu đã trả có hạn cũ, hạn hôm nay và hạn tương lai. Kiểm snapshot không đổi sau `overdue`.
4. Kiểm từng tiêu chí:

   Run: `node scripts/try.js overdue`

   Expected: Tiêu chí 15: đúng hai dòng sau, mã 0; không có PM008:

   ```text
   PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày
   PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày
   ```

   Run: `node scripts/try.js return PM003 + return PM009 + overdue`

   Expected: Tiêu chí 16: lần lượt `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`, `Đã trả phiếu PM009: S07 của BD02 (trễ 3 ngày)`, `Không có phiếu quá hạn`; mã từng lệnh 0, 0, 0; mã script 0.

   Run: `node --test test/overdue.test.js`

   Expected: 0 ca thất bại; fixture cùng hạn xuất mã nhỏ trước mã lớn, không có phiếu đã trả/hạn hôm nay/hạn tương lai; snapshot trước/sau truy vấn bằng nhau.

   Run: `npm test`

   Expected: 18/18 ca trong `test/contract.test.js` đạt, các test bổ sung của Task 1–4 có 0 ca thất bại; mã tiến trình 0.
5. Dừng để người dùng đọc diff của task này; chờ được giao task tiếp theo.

### Task 5: Tìm sách theo tên hoặc tác giả và bổ sung cách dùng

**Files:**

- Modify: `src/app.js`
- Create: `test/search.test.js`

**Interfaces:**

- Consumes: Task 1 cung cấp `formatBookLine`, `remainingCopies` và helper bản sao; Task 4 cung cấp app đã qua hợp đồng bốn lệnh.
- Produces: Nhánh `search` nhận đúng một chuỗi từ khóa không rỗng sau trim; trả `{ code: 0, lines: string[] }` hoặc `{ code: 1, errors: [message] }`. Hàm nội bộ `normalizeSearchText(text)` chuẩn hóa chữ để so khớp; export `USAGE` hiện có được thêm đúng dòng của spec, giữ nguyên bốn dòng lệnh cũ.

1. Kiểm số tham số bằng 1 và từ khóa sau trim không rỗng; nếu sai trả đúng câu cách dùng search bằng stderr, mã 1, không ghi dữ liệu.
2. Chuẩn hóa từ khóa và từng trường bằng Unicode NFD, bỏ dấu kết hợp, chuyển chữ thường và đổi `đ` thành `d`; giữ nguyên tên/tác giả gốc để in. Không đổi quy tắc chuẩn hóa mã của các lệnh khác.
3. So khớp cụm liên tiếp bằng phép kiểm chuỗi con trên tên HOẶC tác giả riêng rẽ; không ghép trường, không đảo từ, không tìm gần đúng. Lọc mỗi sách một lần theo thứ tự dữ liệu, dùng `formatBookLine`, kể cả sách còn 0 bản. Rỗng in `Không tìm thấy sách`, mã 0.
4. Thêm đúng dòng search của tiêu chí 32 vào `USAGE`; nhánh không lệnh và lệnh lạ dùng cùng khối stderr, mã 1. Không thay CLI wrapper hay `scripts/try.js`.
5. Viết test tiêu chí 17–27 và 32, so nguyên văn từng dòng, luồng ra và mã thoát. Bổ sung fixture trên bản sao cho sách cùng khớp cả tên lẫn tác giả (chỉ một dòng), đảo thứ tự dữ liệu (kết quả giữ thứ tự), cùng từ khóa dạng Unicode tổ hợp và dựng sẵn. Dùng mẫu hiện có `"ban nguyen"` để kiểm không ghép đuôi tên S01 với đầu tên tác giả; kết quả phải không tìm thấy.
6. Kiểm từng tiêu chí:

   Run: `node scripts/try.js search "  LAP TRINH  "`

   Expected: Tiêu chí 17: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, mã 0.

   Run: `node scripts/try.js search hung`

   Expected: Tiêu chí 18: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, mã 0.

   Run: `node scripts/try.js search do`

   Expected: Tiêu chí 19: `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1`, mã 0.

   Run: `node scripts/try.js search "mạng máy"`

   Expected: Tiêu chí 20: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, mã 0.

   Run: `node scripts/try.js search "trinh lap"`

   Expected: Tiêu chí 21: `Không tìm thấy sách`, mã 0.

   Run: `node scripts/try.js search "thiên văn"`

   Expected: Tiêu chí 22: `Không tìm thấy sách`, mã 0.

   Run: `node scripts/try.js search "cơ"`

   Expected: Tiêu chí 23: đúng hai dòng sau theo thứ tự S01, S04, mã 0:

   ```text
   S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2
   S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2
   ```

   Run: `node scripts/try.js search web`

   Expected: Tiêu chí 24: `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1`, mã 0.

   Run: `node scripts/try.js search`

   Expected: Tiêu chí 25: `Cách dùng: node src/app.js search "<từ khóa>"`, mã 1.

   Run: `node scripts/try.js search "   "`

   Expected: Tiêu chí 26: `Cách dùng: node src/app.js search "<từ khóa>"`, mã 1.

   Run: `node scripts/try.js search lap trinh`

   Expected: Tiêu chí 27: `Cách dùng: node src/app.js search "<từ khóa>"`, mã 1.

   Run: `node scripts/try.js delete-all`

   Expected: Tiêu chí 32: khối dưới đây đúng cả khoảng trắng, mã 1:

   ```text
   Cách dùng:
     node src/app.js books                           danh sách sách và số bản còn
     node src/app.js borrow <mã sách> <mã bạn đọc>   tạo phiếu mượn, hạn trả sau 14 ngày
     node src/app.js return <mã phiếu>               trả sách
     node src/app.js overdue                         phiếu quá hạn chưa trả
     node src/app.js search "<từ khóa>"                  tìm sách theo tên hoặc tác giả
   ```

   Run: `node --test test/search.test.js`

   Expected: 0 ca thất bại; `"ban nguyen"` không tìm thấy; sách khớp cả hai trường chỉ xuất hiện một lần; thứ tự kết quả theo fixture. Gọi CLI không tham số và lệnh `delete-all` đều có stdout rỗng, stderr bằng nguyên văn khối cách dùng sáu dòng ở trên, mã 1. Thiếu/rỗng/thừa từ khóa xuất đúng một dòng lỗi, dữ liệu không đổi.
7. Dừng để người dùng đọc diff của task này; chờ được giao task tiếp theo.

### Task 6: Kiểm tra tích hợp, tính chỉ đọc và bảo toàn dữ liệu

**Files:**

- Create: `test/library-integration.test.js`

**Interfaces:**

- Consumes: Task 1 cung cấp helper `withLibrary`, snapshot và định dạng sách; Task 2 cung cấp `borrow`; Task 3 cung cấp `return`; Task 4 cung cấp `overdue`; Task 5 cung cấp `search` và cách dùng đầy đủ.
- Produces: Bộ test tích hợp tiêu chí 28–31 và kiểm tra bảo toàn dữ liệu cho cả năm lệnh; kết quả hồi quy đầy đủ của hợp đồng và spec. Task này chỉ thêm kiểm thử; nếu phát hiện lỗi triển khai, ghi nhận và dừng để người dùng giao sửa task tương ứng.

1. Viết các ca chuỗi trên cùng bản sao; kiểm từng bước thay vì chỉ kết quả cuối. So stdout, stderr và mã thoát riêng cho từng lệnh.
2. Kiểm phiếu mới và ngày trả thực sự được lưu; số bản tìm kiếm được tính lại từ phiếu sau mượn/trả, không dùng số còn đã lưu hoặc cache qua các lần gọi.
3. Với tìm thấy, không tìm thấy, truy vấn lặp, `books`, `overdue`, mọi nhánh lỗi borrow/return/search và cách dùng: snapshot trước/sau phải bằng nhau. Với lệnh ghi thành công: chỉ `loans` đổi đúng phiếu, `books` và `readers` không đổi.
4. Thêm ca gọi script từ tiến trình con để kiểm wrapper chuỗi: các dòng `$ node src/app.js ...`, `mã thoát N` và mã thoát cuối; chụp dữ liệu thật trước/sau chạy script để xác nhận nội dung không đổi. Không sửa script.
5. Kiểm từng tiêu chí:

   Run: `node scripts/try.js borrow S03 BD05 + search mang`

   Expected: Tiêu chí 28: lần lượt `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`; mã từng lệnh 0, 0; mã script 0.

   Run: `node scripts/try.js return PM009 + search web`

   Expected: Tiêu chí 29: lần lượt `Đã trả phiếu PM009: S07 của BD02 (trễ 3 ngày)` và `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 1/1`; mã từng lệnh 0, 0; mã script 0.

   Run: `node scripts/try.js search web + search web`

   Expected: Tiêu chí 30: hai lần cùng in `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1`; mã từng lệnh 0, 0; mã script 0.

   Run: `node scripts/try.js borrow S02 BD05 + search "giai thuat"`

   Expected: Tiêu chí 31: lần lượt `Sách S02 đã hết bản` và `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`; mã từng lệnh 1, 0; mã script 0. Trong test gọi CLI trực tiếp, bước đầu chỉ có stderr, bước sau chỉ có stdout.

   Run: `node --test test/library-integration.test.js`

   Expected: 0 ca thất bại; truy vấn và mọi nhánh lỗi giữ nguyên nội dung cả ba tệp; hai chuỗi ghi chỉ đổi `loans` đúng phiếu; các lần chạy script không thay nội dung dữ liệu thật.

   Run: `npm test`

   Expected: Mã tiến trình 0; 18 ca hợp đồng gốc và toàn bộ ca bổ sung đều đạt, 0 ca thất bại. Tiêu chí 1 được kiểm ở Task 1; 2–9 ở Task 2; 10–14 ở Task 3; 15–16 ở Task 4; 17–27 và 32 ở Task 5; 28–31 ở Task 6.

   Run: `git diff --check`

   Expected: Không có dòng báo lỗi khoảng trắng, mã thoát 0.
6. Dừng để người dùng đọc diff của task này; không thực hiện thêm công việc hoặc commit.
