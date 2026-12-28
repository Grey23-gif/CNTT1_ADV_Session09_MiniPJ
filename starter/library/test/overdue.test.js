const test = require('node:test');
const assert = require('node:assert/strict');
const { withLibrary } = require('./helpers/library');

function checkOverdue(library, lines) {
  const before = library.snapshot();
  assert.deepStrictEqual(library.run(['overdue']), {
    code: 0, stdout: lines.join('\n') + '\n', stderr: '',
  });
  assert.deepStrictEqual(library.snapshot(), before);
}

test('overdue: chỉ phiếu chưa trả có hạn trước hôm nay, hạn sớm trước, không đổi dữ liệu', async () => {
  await withLibrary(library => checkOverdue(library, [
    'PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày',
    'PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày',
  ]));
});

test('overdue: trả hết phiếu quá hạn rồi tra lại', async () => {
  await withLibrary(library => {
    assert.deepStrictEqual(library.run(['return', 'PM003']), {
      code: 0, stdout: 'Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)\n', stderr: '',
    });
    assert.deepStrictEqual(library.run(['return', 'PM009']), {
      code: 0, stdout: 'Đã trả phiếu PM009: S07 của BD02 (trễ 3 ngày)\n', stderr: '',
    });
    checkOverdue(library, ['Không có phiếu quá hạn']);
  });
});

test('overdue: cùng hạn theo mã phiếu, loại phiếu đã trả, hạn hôm nay và tương lai', async () => {
  await withLibrary(library => {
    const loans = library.read('loans');
    loans.find(loan => loan.code === 'PM009').due_date = '2026-12-10';
    library.write('loans', loans.reverse());
    checkOverdue(library, [
      'PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày',
      'PM009 | S07 | BD02 | hạn 10/12/2026 | trễ 8 ngày',
    ]);
  });
});

test('overdue: dùng ngày hiện tại khác ngày mẫu', async () => {
  await withLibrary(library => checkOverdue(library, [
    'PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 9 ngày',
    'PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 4 ngày',
    'PM008 | S01 | BD05 | hạn 18/12/2026 | trễ 1 ngày',
  ]), { today: '2026-12-19' });
});
