const test = require('node:test');
const assert = require('node:assert/strict');
const { withLibrary } = require('./helpers/library');

const S01 = 'S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2';
const S03 = 'S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3';
const S04 = 'S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2';
const S05 = 'S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1';
const S07 = 'S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1';
const USAGE = [
  'Cách dùng:',
  '  node src/app.js books                           danh sách sách và số bản còn',
  '  node src/app.js borrow <mã sách> <mã bạn đọc>   tạo phiếu mượn, hạn trả sau 14 ngày',
  '  node src/app.js return <mã phiếu>               trả sách',
  '  node src/app.js overdue                         phiếu quá hạn chưa trả',
  '  node src/app.js search "<từ khóa>"                  tìm sách theo tên hoặc tác giả',
];

function checkReadOnly(library, args, code, lines) {
  const before = library.snapshot();
  const output = lines.join('\n') + '\n';
  assert.deepStrictEqual(library.run(args), {
    code, stdout: code === 0 ? output : '', stderr: code === 0 ? '' : output,
  });
  assert.deepStrictEqual(library.snapshot(), before);
}

for (const [keyword, lines] of [
  ['  LAP TRINH  ', [S01]],
  ['hung', [S01]],
  ['do', [S05]],
  ['ĐỖ', [S05]],
  ['mạng máy', [S03]],
  ['mạng máy'.normalize('NFD'), [S03]],
  ['trinh lap', ['Không tìm thấy sách']],
  ['thiên văn', ['Không tìm thấy sách']],
  ['cơ', [S01, S04]],
  ['web', [S07]],
  ['ban nguyen', ['Không tìm thấy sách']],
]) {
  test(`search: ${JSON.stringify(keyword)}; đúng kết quả và chỉ đọc`, async () => {
    await withLibrary(library => checkReadOnly(library, ['search', keyword], 0, lines));
  });
}

for (const args of [['search'], ['search', '   '], ['search', ''], ['search', 'lap', 'trinh']]) {
  test(`search: tham số không hợp lệ ${JSON.stringify(args)}; stderr và mã 1`, async () => {
    await withLibrary(library => checkReadOnly(library, args, 1, [
      'Cách dùng: node src/app.js search "<từ khóa>"',
    ]));
  });
}

for (const args of [[], ['delete-all']]) {
  test(`cách dùng: ${JSON.stringify(args)}; nguyên văn sáu dòng trên stderr`, async () => {
    await withLibrary(library => checkReadOnly(library, args, 1, USAGE));
  });
}

test('search: kết quả giữ thứ tự trong dữ liệu thay vì sắp theo mã', async () => {
  await withLibrary(library => {
    library.write('books', library.read('books').reverse());
    checkReadOnly(library, ['search', 'cơ'], 0, [S04, S01]);
  });
});

test('search: sách khớp cả tên lẫn tác giả chỉ có một dòng, không đổi chữ gốc', async () => {
  await withLibrary(library => {
    const books = library.read('books');
    books.find(book => book.code === 'S01').author = 'Nguyễn Văn Hùng - LẬP TRÌNH';
    library.write('books', books);
    checkReadOnly(library, ['search', 'lap trinh'], 0, [
      'S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng - LẬP TRÌNH | còn 1/2',
    ]);
  });
});

test('search: chuẩn hóa cả dữ liệu Unicode tổ hợp lẫn từ khóa dựng sẵn', async () => {
  await withLibrary(library => {
    const books = library.read('books');
    const book = books.find(item => item.code === 'S03');
    book.name = book.name.normalize('NFD');
    book.author = book.author.normalize('NFD');
    library.write('books', books);
    checkReadOnly(library, ['search', 'MẠNG MÁY'], 0, [
      `S03 | ${book.name} | ${book.author} | còn 2/3`,
    ]);
  });
});
