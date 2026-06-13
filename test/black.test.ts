import { afterAll, beforeAll, beforeEach, describe, expect, it, jest } from '@jest/globals';
import fs from 'fs-extra';
import * as glob from 'glob';
import { execSync } from 'node:child_process';
import util from 'node:util';
import { writefile } from 'sbg-utility';
import path from 'upath';
import { blackInstaller } from '../src/installer/black-installer.mjs';

const logPath = 'tmp/logs/black.log';
const internalLog = (...data: any[]) =>
  fs.appendFileSync(logPath, data.map((v) => (typeof v === 'object' ? util.inspect(v) : String(v))).join(' ') + '\n');

jest.mock('../src/logs.mjs', () => ({
  log: internalLog
}));

let runBlack: any;

const TEST_DIR = path.resolve(__dirname, '../demo');
const populatePython = () =>
  execSync(
    `node --disable-warning=ExperimentalWarning --experimental-vm-modules "${path.join(__dirname, '../scripts/populate-demo.js')}"`,
    { stdio: 'pipe' }
  );

beforeAll(async () => {
  writefile(logPath, '');
  fs.ensureDirSync(TEST_DIR);
  ({ runBlack } = await import('../src/spawner/black.js'));
});

afterAll(() => fs.emptyDirSync(TEST_DIR));

beforeEach(async () => {
  const testName = expect.getState().currentTestName;
  internalLog('\n' + '='.repeat(5), testName, '='.repeat(5) + '\n');

  populatePython();
});

describe('black.runBlack (integration)', () => {
  it('should auto download black executable', async () => {
    await blackInstaller(TEST_DIR);
    const extension = process.platform === 'win32' ? '.exe' : '';
    expect(fs.existsSync(path.join(TEST_DIR, 'vendor/bin/black' + extension))).toBeTruthy();
  });

  it('should format all python files', async () => {
    const files = glob.globSync('**/*.py', { cwd: TEST_DIR });
    expect(files.length).toBeGreaterThan(0);

    for (const f of files) {
      const file = path.join(TEST_DIR, f);
      const originalContent = fs.readFileSync(file, 'utf-8');
      await runBlack(file);
      const modifiedContent = fs.readFileSync(file, 'utf-8');
      expect(modifiedContent).not.toBe(originalContent);
    }
  }, 60000);
});
