const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { withLibrary } = require('./helpers/library');

const ROOT = path.join(__dirname, '..');
const SCENARIOS = [
  {
    name: '28: tìm kiếm cập nhật sau mượn',
    newLoan: {
      code: 'PM010', book: 'S03', reader: 'BD05', borrow_date: '2026-12-18',
      due_date: '2027-01-01', return_date: null,
    },
    steps: [
      { args: ['borrow', 'S03', 'BD05'], code: 0, output: 'Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027', writes: true },
      { args: ['search', 'mang'], code: 0, output: 'S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3' },
    ],
  },
  {
    name: '29: tìm kiếm cập nhật sau trả',
    returnedLoan: 'PM009',
    steps: [
      { args: ['return', 'PM009'], code: 0, output: 'Đã trả phiếu PM009: S07 của BD02 (trễ 3 ngày)', writes: true },
      { args: ['search', 'web'], code: 0, output: 'S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 1/1' },
    ],
  },
  {
    name: '30: tìm lặp không làm đổi số bản',
    steps: [
      { args: ['search', 'web'], code: 0, output: 'S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1' },
      { args: ['search', 'web'], code: 0, output: 'S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1' },
    ],
  },
  {
    name: '31: mượn thất bại rồi tìm kiếm không đổi dữ liệu',
    steps: [
      { args: ['borrow', 'S02', 'BD05'], code: 1, output: 'Sách S02 đã hết bản' },
      { args: ['search', 'giai thuat'], code: 0, output: 'S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1' },
    ],
  },
];

for (const scenario of SCENARIOS) {
  test(`tích hợp tiêu chí ${scenario.name}`, async () => {
    await withLibrary(library => {
      const originalLoans = library.read('loans');
      for (const step of scenario.steps) {
        const before = library.snapshot();
        assert.deepStrictEqual(library.run(step.args), {
          code: step.code,
          stdout: step.code === 0 ? step.output + '\n' : '',
          stderr: step.code === 0 ? '' : step.output + '\n',
        });
        const after = library.snapshot();
        if (step.writes) {
          const expectedLoans = scenario.newLoan
            ? [...originalLoans, scenario.newLoan]
            : originalLoans.map(loan => loan.code === scenario.returnedLoan
              ? { ...loan, return_date: '2026-12-18' } : loan);
          assert.deepStrictEqual(library.read('loans'), expectedLoans);
          assert.notStrictEqual(after.loans, before.loans);
          assert.strictEqual(after.books, before.books);
          assert.strictEqual(after.readers, before.readers);
        } else {
          assert.deepStrictEqual(after, before);
        }
      }
    });
  });
}

test('tích hợp: mọi truy vấn và nhánh lỗi giữ nguyên cả ba tệp trên cùng bản sao', async () => {
  await withLibrary(library => {
    const before = library.snapshot();
    const cases = [
      { args: ['books'], code: 0 },
      { args: ['overdue'], code: 0 },
      { args: ['search', 'web'], code: 0 },
      { args: ['search', 'thiên văn'], code: 0 },
      { args: ['search', 'web'], code: 0 },
      { args: ['borrow'], code: 1 },
      { args: ['borrow', 'S99', 'BD09'], code: 1 },
      { args: ['borrow', 'S01', 'BD09'], code: 1 },
      { args: ['borrow', 'S02', 'BD04'], code: 1 },
      { args: ['borrow', 'S02', 'BD03'], code: 1 },
      { args: ['borrow', 'S02', 'BD05'], code: 1 },
      { args: ['return'], code: 1 },
      { args: ['return', 'PM999'], code: 1 },
      { args: ['return', 'PM001'], code: 1 },
      { args: ['search'], code: 1 },
      { args: ['search', '   '], code: 1 },
      { args: ['search', 'lap', 'trinh'], code: 1 },
      { args: [], code: 1 },
      { args: ['delete-all'], code: 1 },
    ];
    for (const item of cases) {
      const result = library.run(item.args);
      const label = JSON.stringify(item.args);
      assert.strictEqual(result.code, item.code, label);
      assert.strictEqual(item.code === 0 ? result.stderr : result.stdout, '', label);
      assert.notStrictEqual(item.code === 0 ? result.stdout : result.stderr, '', label);
      assert.deepStrictEqual(library.snapshot(), before, label);
    }
  });
});

function realDataSnapshot() {
  return Object.fromEntries(['books', 'readers', 'loans'].map(name => [
    name, fs.readFileSync(path.join(ROOT, 'data', name + '.json'), 'utf8'),
  ]));
}

const SCRIPT_SCENARIOS = [
  ...SCENARIOS,
  {
    name: 'mã thoát script bằng 1 khi lệnh cuối thất bại',
    steps: [
      { args: ['search', 'web'], code: 0, output: 'S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1' },
      { args: ['borrow', 'S02', 'BD05'], code: 1, output: 'Sách S02 đã hết bản' },
    ],
  },
];

for (const scenario of SCRIPT_SCENARIOS) {
  test(`scripts/try.js: ${scenario.name}; đúng wrapper và dữ liệu thật không đổi`, () => {
    const before = realDataSnapshot();
    const args = scenario.steps.flatMap((step, index) => index ? ['+', ...step.args] : step.args);
    const expected = scenario.steps.flatMap(step => [
      '$ node src/app.js ' + step.args.join(' '), step.output, 'mã thoát ' + step.code,
    ]).join('\n') + '\n';
    const env = { ...process.env };
    delete env.TODAY;
    try {
      const result = spawnSync(process.execPath, ['scripts/try.js', ...args], {
        cwd: ROOT, env, encoding: 'utf8', timeout: 20000,
      });
      if (result.error) throw result.error;
      assert.strictEqual(result.status, scenario.steps[scenario.steps.length - 1].code);
      assert.strictEqual(result.stdout, expected);
      assert.strictEqual(result.stderr, '');
    } finally {
      assert.deepStrictEqual(realDataSnapshot(), before);
    }
  });
}
