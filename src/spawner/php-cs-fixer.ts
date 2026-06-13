import fs from 'fs-extra';
import path from 'upath';
import { phpCsFixerInstaller } from '../installer/php-cs-fixer-installer.mjs';
import { log } from '../logs.mjs';
import { getWorkspacePath, resolveExecutablePath, spawnAsync } from './shared.js';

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

  await log('php-cs-fixer executable path', executablePath);

  const args = ['fix', '--quiet', file];
  if (options.config) {
    args.push('--config', options.config);
  }

  if (executablePath.endsWith('.phar')) {
    await spawnAsync('php', [executablePath, ...args], { cwd, timeout: 30_000 });
    return;
  }
  await spawnAsync(executablePath, args, { cwd, timeout: 30_000 });
}
