# Nhật ký Mini project 1

Đề đã chọn (`library`, `expenses` hoặc `room-booking`): `library` — quản lý thư viện câu lạc bộ đọc sách.
Công cụ thực tế: Codex (không dùng Antigravity; chưa cung cấp số phiên bản Codex).
Mô hình agent đã dùng: Sol 6.1 (theo thông tin người làm bài cung cấp).
Preset quyền: Ask to approve.
Hạn mức: Theo người làm bài, tiêu tốn khoảng 20% token; chưa ghi nhận lượt phải tự làm do hết hạn mức.

Nhật ký được tổng hợp từ các yêu cầu, kết quả chạy lệnh trong hội thoại và lịch sử Git của `library/`. Các lệnh bên dưới tính từ thư mục `library/`. Chưa có lịch sử Brainstorm trước khi duyệt spec nên không dựng lại các lượt đó. Phần AI-0 cần người làm bài tự xác nhận: kết quả do agent chạy không thay thế việc tự chạy lệnh và đọc diff.

## 1. Nhật ký làm việc với agent (AI-2)

Đánh số theo các lượt có trong hội thoại hiện có, bắt đầu từ yêu cầu lập plan. Chưa có thông tin xác nhận việc mở hội thoại mới cho từng bước. Task 4–6 được giao chung một lượt; lượt cập nhật nhật ký được ghi riêng vì nằm ngoài các bước triển khai app.

| Lượt | Bước | Mình gửi gì (tóm tắt) | Agent đáp: hỏi gì, đề xuất gì, làm gì | Quyết định chốt |
|---|---|---|---|---|
| 1 | Plan | Đọc lại spec đã duyệt, contract và AGENTS.md; chỉ lập plan có task nhỏ, Files, Interfaces, Run/Expected, dừng đọc diff, không commit. | Đọc các tệp, tạo `docs/plans/library.md` gồm 6 task; gắn lệnh kiểm cho đủ 32 tiêu chí. Không viết mã triển khai. | Dùng plan này để giao Task 1; giữ yêu cầu không sửa dữ liệu thật, không tự commit. |
| 2 | Task 1 | Chỉ làm Task 1, chạy các lệnh Run và báo kết quả; không sửa `data/`, không commit. | Sửa `src/app.js`; tạo `test/helpers/library.js`, `test/books.test.js`. Lệnh `books` in đúng 8 dòng; 3/3 test đạt; hash dữ liệu không đổi. | Tiếp tục giao Task 2; chưa có lượt yêu cầu sửa Task 1 trong lịch sử hiện có. |
| 3 | Task 2 | Tiếp tục Task 2 với cùng yêu cầu như Task 1. | Thêm `borrow`, tạo `test/borrow.test.js`; 8 lệnh thử đúng thông báo và mã thoát; test borrow + books đạt 21/21. | Tiếp tục giao Task 3; giữ phạm vi task, dữ liệu thật và yêu cầu không commit. |
| 4 | Task 3 | Tiếp tục Task 3 với cùng yêu cầu như task trước. | Thêm `return`, tạo `test/return.test.js`; 5 lệnh thử đúng kết quả; test return + borrow + books đạt 33/33. | Giao làm nốt các task còn lại; chưa có lượt yêu cầu sửa Task 3. |
| 5 | Task 4, Task 5, Task 6 | Làm nốt các task còn lại. | Thêm `overdue`, `search`, dòng cách dùng search; tạo `test/overdue.test.js`, `test/search.test.js`, `test/library-integration.test.js`. Test riêng đạt 4/4, 20/20, 10/10; toàn bộ đạt 86/86. PowerShell chặn `npm.ps1`, dùng `npm.cmd test` thành công. | Hoàn tất triển khai theo plan; không sửa `data/`, không sửa test hợp đồng, không tự commit. |
| 6 | Nhật ký | Hoàn thiện `starter/work-log.md`. | Đọc mẫu nhật ký, plan, spec và lịch sử Git; hỏi thông tin công cụ, mô hình, preset quyền và hạn mức. Người làm bài cung cấp Codex, Sol 6.1, Ask to approve, khoảng 20% token. Điền các phần có bằng chứng, đánh dấu phần AI-0 chưa xác nhận. | Chỉ cập nhật nhật ký; không sửa app hoặc lịch sử commit. |

## 2. Duyệt spec và plan (AI-0)

Người làm bài cho biết đã sửa trực tiếp và duyệt spec trước khi giao lập plan. Không có nội dung trước/sau của những lần sửa đó trong hội thoại. Các dòng sau là điểm đối chiếu để người làm bài tự duyệt; cột Quyết định chưa điền khi chưa có xác nhận cụ thể, không coi là bằng chứng đã hoàn thành AI-0.

| STT | Tài liệu | Chỗ | Quyết định | Lý do |
|---|---|---|---|---|
| 1 | Spec | Tiêu chí 1–16: bốn lệnh `books`, `borrow`, `return`, `overdue` | | Giữ hợp đồng về định dạng, ngày tháng, thứ tự lỗi, stdout/stderr và mã thoát; bộ test hợp đồng gốc đã đạt 18/18 khi agent chạy ở Task 4. |
| 2 | Spec | Tiêu chí 17–24: tìm kiếm tên sách hoặc tác giả | | Cụm liên tiếp, không phân biệt hoa thường/dấu, đổi `đ` thành `d`, không ghép hai trường; kết quả giữ thứ tự dữ liệu và hiện sách hết bản. Các lệnh `search "  LAP TRINH  "`, `search hung`, `search do`, `search web` cho kết quả theo spec. |
| 3 | Spec | Tiêu chí 25–27 và 32: tham số và cách dùng | | Search nhận đúng một từ khóa không rỗng; thiếu/rỗng/thừa tham số báo cách dùng, mã 1. Không lệnh và lệnh lạ in đủ khối cách dùng có search bằng stderr. |
| 4 | Spec | Tiêu chí 28–31: cập nhật số bản và tính chỉ đọc | | Chuỗi mượn rồi tìm S03 còn 1/3; trả PM009 rồi tìm S07 còn 1/1; tìm lặp hoặc mượn thất bại không đổi dữ liệu. Kiểm thử tích hợp đạt 10/10. |
| 5 | Plan | Chia thành 6 task; Files và Interfaces | | Thứ tự triển khai books → borrow → return → overdue → search → tích hợp; Consumes chỉ nhắc task đứng trước, tệp sửa/tạo được nêu rõ. |
| 6 | Plan | Lệnh Run/Expected và điểm dừng cuối task | | Có lệnh kiểm cho đủ 32 tiêu chí; kết quả ghi cụ thể. Mỗi task có bước dừng đọc diff, không có bước commit. Task 4–6 sau đó được người làm bài giao chung một lượt. |
| 7 | Plan | Phạm vi dữ liệu và kiểm thử | | Dùng bản sao qua `APP_DATA`, ngày mẫu 18/12/2026 và helper ngày tháng có sẵn; không sửa dữ liệu thật, contract, test hợp đồng hoặc cài gói. Hash ba tệp dữ liệu trước/sau các task không đổi. |

Thông tin Git cần tự đối chiếu: commit `3c78251` có tiêu đề `Plan: plan library` đứng trước commit `fd7a2e7` có tiêu đề `Done Specs` trong lịch sử hiện tại. Nhật ký ghi theo lịch sử thực tế, không thay đổi thứ tự commit để khớp quy trình mẫu.

## 3. Kiểm từng task (AI-0)

Mã commit được tra bằng `git log`; các kết quả dưới đây là kết quả agent đã chạy trong quá trình triển khai. Chưa có xác nhận người làm bài tự chạy lại và đọc diff trước từng commit, nên để trống cột Quyết định để tự điền `Giữ`, `Sửa` hoặc `Loại bỏ` sau khi kiểm. Agent không tạo các commit này.

| Task | Commit | Ai làm | Lệnh kiểm đã chạy | Kết quả | Quyết định | Ghi chú |
|---|---|---|---|---|---|---|
| Task 1 | `98e261e` | Agent | `node scripts/try.js books`; `node --test test/books.test.js` | Đúng 8 dòng, mã 0; 3/3 test đạt. | | Tính số bản bằng tổng bản trừ phiếu chưa trả, giữ thứ tự dữ liệu. Có helper bản sao và kiểm snapshot. |
| Task 2 | `11a4895` | Agent | `node scripts/try.js borrow S03 BD05`; `node scripts/try.js borrow " s03 " " bd05 "`; `node scripts/try.js borrow S01`; `node scripts/try.js borrow " s99 " BD09`; `node scripts/try.js borrow S01 BD09`; `node scripts/try.js borrow S02 BD04`; `node scripts/try.js borrow S02 BD03`; `node scripts/try.js borrow S02 BD05`; `node --test test/borrow.test.js test/books.test.js` | 8 lệnh đúng thông báo; mã lần lượt 0, 0, 1, 1, 1, 1, 1, 1; 21/21 test đạt. | | Phiếu mẫu PM010 có hạn 01/01/2027; kiểm chuẩn hóa mã, thứ tự lỗi, không đổi dữ liệu khi lỗi, mã lớn nhất và ngày thử khác ngày mẫu. |
| Task 3 | `b0d16a1` | Agent | `node scripts/try.js return PM004`; `node scripts/try.js return PM003`; `node scripts/try.js return`; `node scripts/try.js return PM999`; `node scripts/try.js return PM001`; `node --test test/return.test.js test/borrow.test.js test/books.test.js` | 5 lệnh đúng thông báo; mã lần lượt 0, 0, 1, 1, 1; 33/33 test đạt. | | Chỉ cập nhật return_date của phiếu hợp lệ; PM003 trễ 8 ngày; kiểm ngày đến hạn, chuẩn hóa mã, ngày thử khác và trả lặp. |
| Task 4 | `cb05e89` | Agent | `node scripts/try.js overdue`; `node scripts/try.js return PM003 + return PM009 + overdue`; `node --test test/overdue.test.js`; `npm.cmd test` | Đúng PM003, PM009; trả hết thì báo không có phiếu quá hạn; 4/4 test riêng đạt. Toàn bộ ở thời điểm Task 4: 56/56 đạt, gồm 18 ca hợp đồng gốc. | | Cùng hạn sắp theo mã; không lấy phiếu đã trả/hạn hôm nay/hạn tương lai. Commit chung Task 4–6. `npm test` bị PowerShell chặn npm.ps1; dùng npm.cmd chạy cùng script test. |
| Task 5 | `cb05e89` | Agent | `node scripts/try.js search "  LAP TRINH  "`; `node scripts/try.js search hung`; `node scripts/try.js search do`; `node scripts/try.js search "mạng máy"`; `node scripts/try.js search "trinh lap"`; `node scripts/try.js search "thiên văn"`; `node scripts/try.js search "cơ"`; `node scripts/try.js search web`; `node scripts/try.js search`; `node scripts/try.js search "   "`; `node scripts/try.js search lap trinh`; `node scripts/try.js delete-all`; `node --test test/search.test.js` | 12 lệnh đúng kết quả/mã thoát; 20/20 test riêng đạt. | | Kiểm Unicode tổ hợp/dựng sẵn, không ghép trường, không trùng dòng và giữ thứ tự dữ liệu. Commit chung Task 4–6. |
| Task 6 | `cb05e89` | Agent | `node scripts/try.js borrow S03 BD05 + search mang`; `node scripts/try.js return PM009 + search web`; `node scripts/try.js search web + search web`; `node scripts/try.js borrow S02 BD05 + search "giai thuat"`; `node --test test/library-integration.test.js`; `npm.cmd test`; `git diff --check` | 4 chuỗi khớp spec, mã cuối 0; 10/10 test tích hợp và toàn bộ 86/86 đạt; không có lỗi khoảng trắng. | | Kiểm từng bước, tách stdout/stderr; script lấy mã lệnh cuối. Nội dung ba tệp data/ không đổi. Commit chung Task 4–6. |

Lưu ý khi kiểm trước khi nộp:

- Các commit Task 1, Task 2, Task 3 và commit chung Task 4–6 hiện chỉ chứa thay đổi `src/app.js`.
- `git status --short` trong repo `library/` hiện ghi các tệp `test/books.test.js`, `test/borrow.test.js`, `test/return.test.js`, `test/overdue.test.js`, `test/search.test.js`, `test/library-integration.test.js` và `test/helpers/library.js` là chưa được theo dõi. Các test đã chạy từ working tree; chưa có trong những commit task nêu trên.
- Số 56 và 86 là tổng mục kiểm mà `node --test` tự phát hiện, có tính cả mục nạp helper; test hợp đồng gốc vẫn là 18 ca. Không sửa bộ test hợp đồng để đạt kết quả.
- Người làm bài cần tự xác nhận phần AI-0 và xử lý việc đưa các tệp test cần nộp vào Git. Lượt cập nhật nhật ký này không thêm tệp vào staging, không commit và không sửa lịch sử.

## 4. Yêu cầu đã gửi

Các lượt dưới đây chép theo hội thoại hiện có. Chưa có nguyên văn các lượt Brainstorm trước đó.

### Lượt 1

```text
Lập plan cho spec đã duyệt docs/specs/library.md (mình đã sửa trực tiếp trong tệp và đã commit). Đọc lại spec, docs/contract.md và AGENTS.md rồi lưu plan vào docs/plans/library.md.\
Đầu plan ghi một dòng \*\*Spec:\*\* \`docs/specs/library.md\`. Chia thành các task nhỏ, mỗi task có tiêu đề "### Task N: tên", mục \*\*Files:\*\* (Create hoặc Modify từng tệp), mục \*\*Interfaces:\*\* (Consumes chỉ nhắc task đứng trước; Produces), rồi các bước. Task nào cũng có dòng Run: với lệnh trong dấu backtick và dòng Expected: với kết quả cụ thể; không viết "chạy ổn", "đảm bảo...". Mỗi tiêu chí của spec phải có lệnh kiểm ở một task nào đó. Bước cuối của mỗi task là dừng để mình đọc diff, không có bước commit.\
Không viết mã, không sửa tệp nào khác, không commit. Viết plan xong thì dừng, chưa làm theo plan.
```

### Lượt 2

```text
Làm Task 1 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```

### Lượt 3

```text
Tiếp tục làm task 2 và giữ nguyên yêu cầu như task 1
```

### Lượt 4

```text
Tiếp tục với task 3 và giữ nguyên yêu cầu như task trên
```

### Lượt 5

```text
Làm nốt các task còn lại
```

### Lượt 6

```text
Giups tôi hoàn hiện file [work-log.md](SS9/starter/work-log.md)
```

Trả lời bổ sung thông tin công cụ cho lượt cập nhật nhật ký:

```text
Dùng Codex, mô hình Sol 6.1, Ask to approve và tiêu tốn khoảng 20% token
```
