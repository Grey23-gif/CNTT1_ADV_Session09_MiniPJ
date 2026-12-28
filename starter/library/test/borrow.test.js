const test = require('node:test');
const assert = require('node:assert/strict');
const { withLibrary } = require('./helpers/library');

function checkError(library, args, message) {
  const before = library.snapshot();
  assert.deepStrictEqual(library.run(args), { code: 1, stdout: '', stderr: message + '\n' });
  assert.deepStrictEqual(library.snapshot(), before);
}

function checkBorrow(library, args, expectedLoan, message) {
  const before = library.snapshot();
  const previousLoans = library.read('loans');
  assert.deepStrictEqual(library.run(args), { code: 0, stdout: message + '\n', stderr: '' });
  assert.deepStrictEqual(library.read('loans'), [...previousLoans, expectedLoan]);
  const after = library.snapshot();
  assert.strictEqual(after.books, before.books);
  assert.strictEqual(after.readers, before.readers);
  assert.notStrictEqual(after.loans, before.loans);
}

const SAMPLE_LOAN = {
  code: 'PM010',
  book: 'S03',
  reader: 'BD05',
  borrow_date: '2026-12-18',
  due_date: '2027-01-01',
  return_date: null,
};

for (const [name, args] of [
  ['mượn hợp lệ, hạn đúng hôm nay chưa quá hạn', ['borrow', 'S03', 'BD05']],
  ['trim và chuẩn hóa mã viết thường', ['borrow', ' s03 ', ' bd05 ']],
]) {
  test(`borrow: ${name}`, async () => {
    await withLibrary(library => {
      checkBorrow(library, args, SAMPLE_LOAN, 'Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027');
      const result = library.run(['books']);
      assert.strictEqual(result.code, 0);
      assert.strictEqual(result.stderr, '');
      assert.strictEqual(result.stdout.split('\n')[2], 'S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3');
    });
  });
}

const USAGE = 'Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>';
const ERROR_CASES = [
  ['thiếu cả hai mã', ['borrow'], USAGE],
  ['thiếu mã bạn đọc', ['borrow', 'S01'], USAGE],
  ['mã sách trống được xét trước tra cứu bạn đọc', ['borrow', '   ', 'BD09'], USAGE],
  ['mã bạn đọc trống được xét trước tra cứu sách', ['borrow', 'S99', '   '], USAGE],
  ['sách không tồn tại trước bạn đọc, giữ chữ sau trim', ['borrow', ' s99 ', 'BD09'], 'Không có sách s99'],
  ['bạn đọc không tồn tại', ['borrow', 'S01', 'BD09'], 'Không có bạn đọc BD09'],
  ['lỗi bạn đọc giữ chữ sau trim', ['borrow', 'S01', ' bd09 '], 'Không có bạn đọc bd09'],
  ['quá hạn được xét trước sách hết bản', ['borrow', 'S02', ' bd04 '], 'BD04 có sách quá hạn, cần trả trước khi mượn'],
  ['giới hạn ba cuốn được xét trước sách hết bản', ['borrow', 'S02', ' bd03 '], 'BD03 đang mượn 3 cuốn, không mượn thêm được'],
  ['sách hết bản', ['borrow', ' s02 ', 'BD05'], 'Sách S02 đã hết bản'],
];

for (const [name, args, message] of ERROR_CASES) {
  test(`borrow: ${name}; không thay đổi dữ liệu`, async () => {
    await withLibrary(library => checkError(library, args, message));
  });
}

test('borrow: mã mới lấy số lớn nhất kể cả phiếu đã trả, không phụ thuộc thứ tự hoặc độ dài', async () => {
  await withLibrary(library => {
    const loans = library.read('loans');
    library.write('loans', [
      { ...loans[0], code: 'PM042' },
      ...loans.reverse(),
    ]);
    checkBorrow(library, ['borrow', 'S03', 'BD05'], { ...SAMPLE_LOAN, code: 'PM043' },
      'Đã tạo phiếu PM043: S03 cho BD05, hạn trả 01/01/2027');
  });
});

test('borrow: dùng TODAY khác ngày mẫu để lưu ngày mượn và tính hạn', async () => {
  await withLibrary(library => {
    checkBorrow(library, ['borrow', 'S03', 'BD01'], {
      ...SAMPLE_LOAN,
      reader: 'BD01',
      borrow_date: '2026-12-19',
      due_date: '2027-01-02',
    }, 'Đã tạo phiếu PM010: S03 cho BD01, hạn trả 02/01/2027');
  }, { today: '2026-12-19' });
});

test('borrow: phiếu đã trả không chặn quá hạn hoặc tính vào giới hạn ba cuốn', async () => {
  await withLibrary(library => {
    const loans = library.read('loans');
    library.write('loans', [
      ...loans,
      ...['PM010', 'PM011', 'PM012'].map(code => ({
        code, book: 'S05', reader: 'BD05', borrow_date: '2026-11-01',
        due_date: '2026-11-15', return_date: '2026-11-10',
      })),
    ]);
    checkBorrow(library, ['borrow', 'S03', 'BD05'], { ...SAMPLE_LOAN, code: 'PM013' },
      'Đã tạo phiếu PM013: S03 cho BD05, hạn trả 01/01/2027');
  });
});

test('borrow: lỗi quá hạn được xét trước cả giới hạn ba cuốn và sách hết bản', async () => {
  await withLibrary(library => {
    const loans = library.read('loans');
    loans.find(loan => loan.code === 'PM004').reader = 'BD04';
    loans.find(loan => loan.code === 'PM005').reader = 'BD04';
    library.write('loans', loans);
    checkError(library, ['borrow', 'S02', 'BD04'], 'BD04 có sách quá hạn, cần trả trước khi mượn');
  });
});

test('borrow: giữ hơn ba cuốn vẫn bị chặn', async () => {
  await withLibrary(library => {
    const loans = library.read('loans');
    loans.find(loan => loan.code === 'PM008').reader = 'BD03';
    library.write('loans', loans);
    checkError(library, ['borrow', 'S05', 'BD03'], 'BD03 đang mượn 3 cuốn, không mượn thêm được');
  });
});

test('borrow: chuỗi mượn dùng trạng thái đã lưu, cho mượn cuốn thứ ba rồi chặn cuốn thứ tư', async () => {
  await withLibrary(library => {
    checkBorrow(library, ['borrow', 'S03', 'BD05'], SAMPLE_LOAN,
      'Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027');
    checkBorrow(library, ['borrow', 'S03', 'BD05'], { ...SAMPLE_LOAN, code: 'PM011' },
      'Đã tạo phiếu PM011: S03 cho BD05, hạn trả 01/01/2027');
    checkError(library, ['borrow', 'S05', 'BD05'], 'BD05 đang mượn 3 cuốn, không mượn thêm được');
  });
});
