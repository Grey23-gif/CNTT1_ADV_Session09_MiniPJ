const test = require('node:test');
const assert = require('node:assert/strict');
const { withLibrary } = require('./helpers/library');

const BOOK_LINES = [
  'S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2',
  'S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1',
  'S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3',
  'S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2',
  'S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1',
  'S06 | Git cho người mới | Vũ Đức Anh | còn 1/2',
  'S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1',
  'S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2',
];

function checkBooks(library, expectedLines) {
  const before = library.snapshot();
  assert.deepStrictEqual(library.run(['books']), {
    code: 0,
    stdout: expectedLines.join('\n') + '\n',
    stderr: '',
  });
  assert.deepStrictEqual(library.snapshot(), before);
}

test('books: tám dòng đúng nguyên văn, đúng luồng và không đổi dữ liệu', async () => {
  await withLibrary(library => {
    checkBooks(library, BOOK_LINES);
  });
});

test('books: phiếu đã trả không làm giảm số bản còn', async () => {
  await withLibrary(library => {
    const loans = library.read('loans');
    loans.find(loan => loan.code === 'PM008').return_date = '2026-12-18';
    library.write('loans', loans);
    checkBooks(library, [
      'S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 2/2',
      ...BOOK_LINES.slice(1),
    ]);
  });
});

test('books: giữ thứ tự sách trong bản sao dữ liệu', async () => {
  await withLibrary(library => {
    library.write('books', library.read('books').reverse());
    checkBooks(library, [...BOOK_LINES].reverse());
  });
});
