import { beforeAll, beforeEach, describe, expect, it, jest } from '@jest/globals';
import fs from 'fs-extra';
import * as glob from 'glob';
import path from 'upath';
import { writefile } from 'sbg-utility';
import util from 'node:util';

const logPath = 'tmp/logs/php-cs-fixer.log';
const internalLog = (...data: any[]) =>
  fs.appendFileSync(logPath, data.map((v) => (typeof v === 'object' ? util.inspect(v) : String(v))).join(' ') + '\n');

jest.mock('../src/logs.mjs', () => ({
  log: internalLog
}));

let execAsyncCsFixer: any;
let runPhpCsFixer: any;

const TEST_DIR = path.resolve(__dirname, '../demo');

beforeAll(async () => {
  writefile(logPath, '');
  fs.ensureDirSync(TEST_DIR);
  ({ execAsyncCsFixer, runPhpCsFixer } = await import('../src/spawner/php-cs-fixer.js'));
});

beforeEach(async () => {
  const testName = expect.getState().currentTestName;
  internalLog('\n' + '='.repeat(5), testName, '='.repeat(5) + '\n');

  await execAsyncCsFixer('node', [
    '--disable-warning',
    'ExperimentalWarning',
    '--experimental-vm-modules',
    path.join(__dirname, '../scripts/populate-demo.js')
  ]);
});

describe('php-cs-fixer.execAsync (integration)', () => {
  const files = glob.globSync('**/*.php', { cwd: TEST_DIR });
  for (const f of files) {
    const file = path.join(TEST_DIR, f);
    it(`runPhpCsFixer should format ${file}`, async () => {
      const originalContent = fs.readFileSync(file, 'utf-8');
      await runPhpCsFixer(file);
      const modifiedContent = fs.readFileSync(file, 'utf-8');
      expect(modifiedContent).not.toBe(originalContent);
    });

    it(`execAsyncCsFixer should format ${file}`, async () => {
      const originalContent = fs.readFileSync(file, 'utf-8');
      const ext = process.platform === 'win32' ? '.bat' : '';
      await execAsyncCsFixer(path.join(process.cwd(), 'vendor/bin/php-cs-fixer' + ext), ['fix', file]);
      const modifiedContent = fs.readFileSync(file, 'utf-8');
      const logContent = fs.readFileSync(logPath, 'utf-8');
      expect(logContent).not.toContain('SpawnAsyncError');
      expect(modifiedContent).not.toBe(originalContent);
    });
  }
});
