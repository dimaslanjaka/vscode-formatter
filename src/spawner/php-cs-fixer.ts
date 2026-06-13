import fs from 'fs-extra';
import path from 'upath';
import { phpCsFixerInstaller } from '../installer/php-cs-fixer-installer.mjs';
import { log } from '../logs.mjs';
import { getWorkspacePath, resolveExecutablePath, runCommand, spawnAsync } from './shared.js';

export async function execAsyncCsFixer(cmd: string, args: string[]): Promise<void> {
  const targetFile = args[args.length - 1];
  const targetDir = path.dirname(targetFile);
  const cacheFile = path.join(targetDir, '.php-cs-fixer.cache');

  if (!fs.existsSync(cacheFile)) {
    fs.ensureFileSync(cacheFile);
    await log(`Created cache file: ${cacheFile}`);
  }

  const env = { ...process.env, PHP_CS_FIXER_IGNORE_ENV: '1' };
  return runCommand(cmd, args, env);
}

export async function runPhpCsFixer(file: string, options: { config?: string; cwd?: string } = {}) {
  const cwd = options.cwd || (await getWorkspacePath());
  let executablePath: string;
  const resolved = await resolveExecutablePath('php-cs-fixer');
  if (resolved?.path) {
    executablePath = resolved.path;
  } else {
    // find or install phar
    executablePath = await phpCsFixerInstaller(cwd);
  }

  const cacheFile = path.join(cwd, '.php-cs-fixer.cache');
  fs.ensureFileSync(cacheFile);

  await log('php-cs-fixer executable path', resolved);

  if (executablePath.endsWith('.phar')) {
    await spawnAsync('php', [executablePath, 'fix', file], { cwd, timeout: 30_000 });
    return;
  }
  await spawnAsync(executablePath, ['fix', file], { cwd, timeout: 30_000 });
}
