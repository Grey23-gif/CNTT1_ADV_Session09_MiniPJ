const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..', '..');
const FILES = ['books', 'readers', 'loans'];
const STORE_COMMAND = `
  const fs = require('fs');
  const { readData, writeData } = require('./src/store');
  const [action, name] = process.argv.slice(1);
  if (action === 'read') process.stdout.write(JSON.stringify(readData(name)));
  else writeData(name, JSON.parse(fs.readFileSync(0, 'utf8')));
`;

async function withLibrary(callback, { today = '2026-12-18' } = {}) {
  const clone = fs.mkdtempSync(path.join(os.tmpdir(), 'library-test-'));
  try {
    fs.cpSync(path.join(ROOT, 'data'), clone, { recursive: true });
    // Chỉ truyền môi trường cho tiến trình con; không sửa process.env của bộ test.
    const env = { ...process.env, APP_DATA: clone, TODAY: today };

    function spawn(args, input) {
      const result = spawnSync(process.execPath, args, {
        cwd: ROOT,
        env,
        input,
        encoding: 'utf8',
        timeout: 20000,
      });
      if (result.error) throw result.error;
      return { code: result.status, stdout: result.stdout, stderr: result.stderr };
    }

    function store(action, name, rows) {
      if (!FILES.includes(name)) throw new Error(`Tệp dữ liệu không hợp lệ: ${name}`);
      const result = spawn(['-e', STORE_COMMAND, action, name], action === 'write' ? JSON.stringify(rows) : undefined);
      if (result.code !== 0) throw new Error(result.stderr || 'Không thể truy cập bản sao dữ liệu');
      return result.stdout;
    }

    return await callback({
      run: args => spawn([path.join(ROOT, 'src', 'app.js'), ...args]),
      read: name => JSON.parse(store('read', name)),
      write: (name, rows) => { store('write', name, rows); },
      snapshot: () => Object.fromEntries(FILES.map(name => [
        name, fs.readFileSync(path.join(clone, name + '.json'), 'utf8'),
      ])),
    });
  } finally {
    fs.rmSync(clone, { recursive: true, force: true });
  }
}

module.exports = { withLibrary };
