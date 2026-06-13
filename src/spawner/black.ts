import { blackInstaller } from '../installer/black-installer.mjs';
import { log } from '../logs.mjs';
import { getWorkspacePath, resolveExecutablePath, spawnAsync } from './shared.js';

/**
 * Run black formatter
 * @param file file path to format
 * @param options options
 * @returns
 */
export async function runBlack(file: string, options: { config?: string; cwd?: string } = {}) {
  const cwd = options.cwd || (await getWorkspacePath());
  let executablePath: string;
  const resolved = await resolveExecutablePath('black');

  if (resolved?.path) {
    executablePath = resolved.path;
  } else {
    // find or install
    await blackInstaller(cwd);
    const retryResolved = await resolveExecutablePath('black');
    if (retryResolved?.path) {
      executablePath = retryResolved.path;
    } else {
      throw new Error('Failed to install or find black');
    }
  }

  await log('black executable path', executablePath);

  const args = [file];
  if (options.config) {
    args.push('--config', options.config);
  }

  await spawnAsync(executablePath, args, { cwd, timeout: 30_000 });
}
