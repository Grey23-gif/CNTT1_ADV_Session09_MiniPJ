const test = require('node:test');
const assert = require('node:assert/strict');
const { withLibrary } = require('./helpers/library');

function checkReturn(library, input, code, date, message) {
  const before = library.snapshot();
  const previousLoans = library.read('loans');
  assert.deepStrictEqual(library.run(['return', input]), {
    code: 0, stdout: message + '\n', stderr: '',
  });
  assert.deepStrictEqual(library.read('loans'), previousLoans.map(loan => (
    loan.code === code ? { ...loan, return_date: date } : loan
  )));
  const after = library.snapshot();
  assert.strictEqual(after.books, before.books);
  assert.strictEqual(after.readers, before.readers);
  assert.notStrictEqual(after.loans, before.loans);
}

function checkError(library, args, message) {
  const before = library.snapshot();
  assert.deepStrictEqual(library.run(args), {
    code: 1, stdout: '', stderr: message + '\n',
  });
  assert.deepStrictEqual(library.snapshot(), before);
}

const SUCCESS_CASES = [
  { name: 'trả trước hạn', input: 'PM004', code: 'PM004',
    message: 'Đã trả phiếu PM004: S03 của BD03' },
  { name: 'trim và chuẩn hóa mã viết thường', input: ' pm004 ', code: 'PM004',
    message: 'Đã trả phiếu PM004: S03 của BD03' },
  { name: 'trả trễ tám ngày', input: 'PM003', code: 'PM003',
    message: 'Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)' },
  { name: 'trả đúng ngày đến hạn không có hậu tố trễ', input: 'PM008', code: 'PM008',
    message: 'Đã trả phiếu PM008: S01 của BD05' },
  { name: 'dùng TODAY khác ngày mẫu để lưu ngày trả và tính trễ', input: 'PM003', code: 'PM003',
    date: '2026-12-19', message: 'Đã trả phiếu PM003: S04 của BD04 (trễ 9 ngày)' },
];

for (const item of SUCCESS_CASES) {
  test(`return: ${item.name}; chỉ thay return_date của phiếu được trả`, async () => {
    const date = item.date || '2026-12-18';
    await withLibrary(library => {
      checkReturn(library, item.input, item.code, date, item.message);
      if (item.code === 'PM004') {
        const result = library.run(['books']);
        assert.strictEqual(result.code, 0);
        assert.strictEqual(result.stderr, '');
        assert.strictEqual(result.stdout.split('\n')[2], 'S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 3/3');
      }
    }, { today: date });
  });
}

const USAGE = 'Cách dùng: node src/app.js return <mã phiếu>';
const ERROR_CASES = [
  ['thiếu mã phiếu', ['return'], USAGE],
  ['mã phiếu chỉ có khoảng trắng', ['return', '   '], USAGE],
  ['phiếu không tồn tại', ['return', 'PM999'], 'Không có phiếu PM999'],
  ['phiếu không tồn tại giữ chữ nhập sau trim', ['return', ' pm999 '], 'Không có phiếu pm999'],
  ['phiếu đã trả', ['return', 'PM001'], 'Phiếu PM001 đã trả ngày 02/12/2026'],
  ['phiếu đã trả nhận mã viết thường và khoảng trắng', ['return', ' pm001 '], 'Phiếu PM001 đã trả ngày 02/12/2026'],
];

for (const [name, args, message] of ERROR_CASES) {
  test(`return: ${name}; không thay đổi dữ liệu`, async () => {
    await withLibrary(library => checkError(library, args, message));
  });
}

test('return: trả phiếu vừa mượn, khôi phục số bản và chặn trả lại lần hai', async () => {
  await withLibrary(library => {
    const originalBooks = library.run(['books']);
    assert.strictEqual(originalBooks.code, 0);
    assert.deepStrictEqual(library.run(['borrow', 'S03', 'BD05']), {
      code: 0,
      stdout: 'Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027\n',
      stderr: '',
    });
    checkReturn(library, ' pm010 ', 'PM010', '2026-12-18', 'Đã trả phiếu PM010: S03 của BD05');
    assert.deepStrictEqual(library.run(['books']), originalBooks);
    checkError(library, ['return', 'PM010'], 'Phiếu PM010 đã trả ngày 18/12/2026');
  });
});
