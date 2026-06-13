import { phpcbfInstaller } from '../installer/phpcbf-installer.mjs';
import { log } from '../logs.mjs';
import { getWorkspacePath, resolveExecutablePath, spawnAsync } from './shared.js';

export async function runPhpcbf(file: string, options: { config?: string; cwd?: string } = {}) {
  const cwd = options.cwd || (await getWorkspacePath());
  let executablePath: string;
  const resolved = await resolveExecutablePath('phpcbf');
  if (resolved?.path) {
    executablePath = resolved.path;
  } else {
    // find or install phar
    await phpcbfInstaller(cwd);
    const retryResolved = await resolveExecutablePath('phpcbf');
    if (retryResolved?.path) {
      executablePath = retryResolved.path;
    } else {
      throw new Error('Failed to install or find phpcbf');
    }
  }

  await log('phpcbf executable path', executablePath);

  const args = [file];
  if (options.config) {
    args.push('--standard=' + options.config);
  }

  if (executablePath.endsWith('.phar')) {
    await spawnAsync('php', [executablePath, ...args], { cwd, timeout: 30_000 });
    return;
  }
  await spawnAsync(executablePath, args, { cwd, timeout: 30_000 });
}
