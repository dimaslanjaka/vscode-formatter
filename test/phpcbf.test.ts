import { afterAll, beforeAll, beforeEach, describe, expect, it, jest } from '@jest/globals';
import fs from 'fs-extra';
import * as glob from 'glob';
import { execSync } from 'node:child_process';
import util from 'node:util';
import { writefile } from 'sbg-utility';
import path from 'upath';
import { phpcbfInstaller } from '../src/installer/phpcbf-installer.mjs';

const logPath = 'tmp/logs/phpcbf.log';
const internalLog = (...data: any[]) =>
  fs.appendFileSync(logPath, data.map((v) => (typeof v === 'object' ? util.inspect(v) : String(v))).join(' ') + '\n');

jest.mock('../src/logs.mjs', () => ({
  log: internalLog
}));

let runPhpcbf: any;

const TEST_DIR = path.resolve(__dirname, '../demo');
const populatePhp = () =>
  execSync(
    `node --disable-warning=ExperimentalWarning --experimental-vm-modules "${path.join(__dirname, '../scripts/populate-demo.js')}"`,
    { stdio: 'pipe' }
  );

beforeAll(async () => {
  writefile(logPath, '');
  fs.ensureDirSync(TEST_DIR);
  ({ runPhpcbf } = await import('../src/spawner/phpcbf.js'));
});

afterAll(() => fs.emptyDirSync(TEST_DIR));

beforeEach(async () => {
  const testName = expect.getState().currentTestName;
  internalLog('\n' + '='.repeat(5), testName, '='.repeat(5) + '\n');

  populatePhp();
});

describe('phpcbf.runPhpcbf (integration)', () => {
  it('should auto download phpcbf.phar', async () => {
    await phpcbfInstaller(TEST_DIR);
    expect(fs.existsSync(path.join(TEST_DIR, 'vendor/bin/phpcbf.phar'))).toBeTruthy();
  });

  it('should format all php files', async () => {
    const files = glob.globSync('**/*.php', { cwd: TEST_DIR });
    expect(files.length).toBeGreaterThan(0);

    for (const f of files) {
      const file = path.join(TEST_DIR, f);
      const originalContent = fs.readFileSync(file, 'utf-8');
      await runPhpcbf(file);
      const modifiedContent = fs.readFileSync(file, 'utf-8');
      expect(modifiedContent).not.toBe(originalContent);
    }
  });
});
