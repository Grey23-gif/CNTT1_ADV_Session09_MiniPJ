// Thư viện câu lạc bộ đọc sách. Chạy: node src/app.js <lệnh> [tham số]
// Hợp đồng các lệnh (kết quả in ra, câu lỗi, mã thoát): docs/contract.md.
const { readData, writeData } = require('./store');
const { today, addDays, daysBetween, formatDate } = require('./dates');

const USAGE = [
  'Cách dùng:',
  '  node src/app.js books                           danh sách sách và số bản còn',
  '  node src/app.js borrow <mã sách> <mã bạn đọc>   tạo phiếu mượn, hạn trả sau 14 ngày',
  '  node src/app.js return <mã phiếu>               trả sách',
  '  node src/app.js overdue                         phiếu quá hạn chưa trả',
  '  node src/app.js search "<từ khóa>"                  tìm sách theo tên hoặc tác giả',
];

function remainingCopies(book, loans) {
  const borrowed = loans.filter(loan => loan.book === book.code && loan.return_date === null).length;
  return book.copies - borrowed;
}

function formatBookLine(book, loans) {
  return `${book.code} | ${book.name} | ${book.author} | còn ${remainingCopies(book, loans)}/${book.copies}`;
}

function normalizeCode(value = '') {
  const input = value.trim();
  return { input, code: input.toUpperCase() };
}

function borrow(params) {
  const bookCode = normalizeCode(params[1]);
  const readerCode = normalizeCode(params[2]);
  if (!bookCode.input || !readerCode.input) {
    return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
  }

  const books = readData('books');
  const book = books.find(item => item.code === bookCode.code);
  if (!book) return { code: 1, errors: [`Không có sách ${bookCode.input}`] };

  const readers = readData('readers');
  const reader = readers.find(item => item.code === readerCode.code);
  if (!reader) return { code: 1, errors: [`Không có bạn đọc ${readerCode.input}`] };

  const loans = readData('loans');
  const currentDate = today();
  const activeLoans = loans.filter(loan => loan.reader === reader.code && loan.return_date === null);
  if (activeLoans.some(loan => loan.due_date < currentDate)) {
    return { code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] };
  }
  if (activeLoans.length >= 3) {
    return { code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] };
  }
  if (remainingCopies(book, loans) <= 0) {
    return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
  }

  const nextNumber = loans.reduce((max, loan) => Math.max(max, Number(loan.code.slice(2))), 0) + 1;
  const loan = {
    code: 'PM' + String(nextNumber).padStart(3, '0'),
    book: book.code,
    reader: reader.code,
    borrow_date: currentDate,
    due_date: addDays(currentDate, 14),
    return_date: null,
  };
  loans.push(loan);
  writeData('loans', loans);
  return {
    code: 0,
    lines: [`Đã tạo phiếu ${loan.code}: ${loan.book} cho ${loan.reader}, hạn trả ${formatDate(loan.due_date)}`],
  };
}

function returnLoan(params) {
  const loanCode = normalizeCode(params[1]);
  if (!loanCode.input) {
    return { code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] };
  }

  const loans = readData('loans');
  const loan = loans.find(item => item.code === loanCode.code);
  if (!loan) return { code: 1, errors: [`Không có phiếu ${loanCode.input}`] };
  if (loan.return_date !== null) {
    return { code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] };
  }

  const currentDate = today();
  const lateDays = daysBetween(loan.due_date, currentDate);
  const suffix = lateDays > 0 ? ` (trễ ${lateDays} ngày)` : '';
  loan.return_date = currentDate;
  writeData('loans', loans);
  return {
    code: 0,
    lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}${suffix}`],
  };
}

function overdue() {
  const currentDate = today();
  const loans = readData('loans')
    .filter(loan => loan.return_date === null && loan.due_date < currentDate)
    .sort((a, b) => a.due_date.localeCompare(b.due_date) || a.code.localeCompare(b.code));
  const lines = loans.map(loan => (
    `${loan.code} | ${loan.book} | ${loan.reader} | hạn ${formatDate(loan.due_date)} | trễ ${daysBetween(loan.due_date, currentDate)} ngày`
  ));
  return { code: 0, lines: lines.length ? lines : ['Không có phiếu quá hạn'] };
}

function normalizeSearchText(text) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd');
}

function search(params) {
  if (params.length !== 2 || !params[1].trim()) {
    return { code: 1, errors: ['Cách dùng: node src/app.js search "<từ khóa>"'] };
  }
  const keyword = normalizeSearchText(params[1].trim());
  const books = readData('books');
  const loans = readData('loans');
  const matches = books.filter(book => (
    normalizeSearchText(book.name).includes(keyword) || normalizeSearchText(book.author).includes(keyword)
  ));
  return {
    code: 0,
    lines: matches.length ? matches.map(book => formatBookLine(book, loans)) : ['Không tìm thấy sách'],
  };
}

// Chạy một lệnh. params: mảng chữ sau "node src/app.js", ví dụ ['borrow', 'S03', 'BD05'].
// Trả { code: mã thoát, lines: các dòng in ra màn hình (console.log), errors: các dòng báo lỗi (console.error) }.
function run(params) {
  if (params[0] === 'borrow') return borrow(params);
  if (params[0] === 'return') return returnLoan(params);
  if (params[0] === 'overdue') return overdue();
  if (params[0] === 'search') return search(params);
  if (params[0] === 'books') {
    const books = readData('books');
    const loans = readData('loans');
    return { code: 0, lines: books.map(book => formatBookLine(book, loans)) };
  }
  return { code: 1, errors: USAGE };
}

if (require.main === module) {
  const result = run(process.argv.slice(2));
  if (result.lines) console.log(result.lines.join('\n'));
  if (result.errors) console.error(result.errors.join('\n'));
  process.exitCode = result.code;
}

module.exports = { run, USAGE };
