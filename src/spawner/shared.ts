import { spawn, type SpawnOptionsWithoutStdio } from 'node:child_process';
import fs from 'fs-extra';
import path from 'upath';
import { log } from '../logs.mjs';
import { getWorkspace } from '../utils/getWorkspace.mjs';

interface SpawnAsyncResult {
  code: number;
  signal: NodeJS.Signals | null;
  stdout: string;
  stderr: string;
}

interface SpawnAsyncOptions extends SpawnOptionsWithoutStdio {
  input?: string | Buffer;
  timeout?: number;
  rejectOnNonZeroExit?: boolean;
}

class SpawnAsyncError extends Error {
  code: number | null;
  signal: NodeJS.Signals | null;
  stdout: string;
  stderr: string;

  constructor(message: string, result: Omit<SpawnAsyncResult, 'code'> & { code: number | null }) {
    super(message);
    this.name = 'SpawnAsyncError';
    this.code = result.code;
    this.signal = result.signal;
    this.stdout = result.stdout;
    this.stderr = result.stderr;
  }
}

function spawnAsyncInternal(
  command: string,
  args: string[] = [],
  options: SpawnAsyncOptions = {}
): Promise<SpawnAsyncResult> {
  const { input, timeout = 0, rejectOnNonZeroExit = true, signal, ...spawnOptions } = options;

  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      ...spawnOptions,
      stdio: ['pipe', 'pipe', 'pipe'],
      shell: spawnOptions.shell ?? false,
      windowsHide: true
    });

    let stdout = '';
    let stderr = '';
    let settled = false;
    let timer: NodeJS.Timeout | undefined;

    const cleanup = () => {
      if (timer) clearTimeout(timer);

      child.removeAllListeners();
      child.stdout?.removeAllListeners();
      child.stderr?.removeAllListeners();
      child.stdin?.removeAllListeners();

      child.stdout?.destroy();
      child.stderr?.destroy();
      child.stdin?.destroy();

      // Force kill on Windows to clear handles
      if (process.platform === 'win32' && !child.killed) {
        child.kill('SIGKILL');
      }
    };

    const finish = (
      err: Error | null,
      result?: SpawnAsyncResult | (Omit<SpawnAsyncResult, 'code'> & { code: number | null })
    ) => {
      if (settled) return;
      settled = true;
      cleanup();

      if (err) {
        reject(err);
        return;
      }

      resolve(result as SpawnAsyncResult);
    };

    child.stdout?.setEncoding('utf8');
    child.stderr?.setEncoding('utf8');

    child.stdout?.on('data', (chunk) => {
      stdout += chunk;
    });

    child.stdout?.on('end', () => {
      child.stdout?.destroy();
    });

    child.stderr?.on('data', (chunk) => {
      stderr += chunk;
    });

    child.stderr?.on('end', () => {
      child.stderr?.destroy();
    });

    child.on('error', (error) => {
      finish(error);
    });

    child.on('close', (code, childSignal) => {
      const result = {
        code: code ?? 0,
        signal: childSignal,
        stdout,
        stderr
      };

      if (rejectOnNonZeroExit && code !== 0) {
        finish(
          new SpawnAsyncError(`Command failed: ${command} ${args.join(' ')}`, {
            code,
            signal: childSignal,
            stdout,
            stderr
          })
        );
        return;
      }

      finish(null, result);
    });

    if (timeout > 0) {
      timer = setTimeout(() => {
        child.kill('SIGTERM');

        setTimeout(() => {
          if (!child.killed) child.kill('SIGKILL');
        }, 1000).unref();
      }, timeout);

      timer.unref();
    }

    if (signal) {
      if (signal.aborted) {
        child.kill('SIGTERM');
      } else {
        signal.addEventListener(
          'abort',
          () => {
            child.kill('SIGTERM');
          },
          { once: true }
        );
      }
    }

    if (input) {
      child.stdin?.end(input);
    } else {
      child.stdin?.end();
    }
  });
}

export interface ResolvedExecutable {
  type: 'native' | 'phar';
  path: string;
  args: string[];
}

export const SEARCH_DIRS = ['vendor/bin', 'venv/bin', '.venv/bin'];
export const PHAR_EXT = '.phar';

export function getSearchExtensions(): string[] {
  return process.platform === 'win32' ? ['.bat', '.cmd', '.exe', ''] : [''];
}

export async function getWorkspacePath(): Promise<string> {
  const ws = await getWorkspace();
  return ws.workspaceFolders?.[0]?.uri.fsPath || process.cwd();
}

export const resolvedCache = new Map<string, ResolvedExecutable | null>();

export async function resolveAndCache(cmd: string, args: string[]): Promise<ResolvedExecutable | null> {
  const rawName = path.basename(cmd);
  const execName = rawName.replace(/\.phar$/i, '');
  const wsPath = await getWorkspacePath();
  const extensions = getSearchExtensions();
  const hasPharExt = rawName.toLowerCase().endsWith('.phar');

  if (hasPharExt) {
    const candidatePath = path.join(wsPath, 'vendor/bin', rawName);
    if (fs.existsSync(candidatePath)) {
      const filteredArgs = args.filter((arg) => arg !== '--no-patch');
      return { type: 'phar', path: candidatePath, args: filteredArgs };
    }
  } else {
    for (const dir of SEARCH_DIRS) {
      for (const ext of extensions) {
        const candidatePath = path.join(wsPath, dir, execName + ext);
        if (fs.existsSync(candidatePath)) {
          return { type: 'native', path: candidatePath, args };
        }
      }
    }

    const pharPath = path.join(wsPath, 'vendor/bin', execName + PHAR_EXT);
    if (fs.existsSync(pharPath)) {
      const filteredArgs = args.filter((arg) => arg !== '--no-patch');
      return { type: 'phar', path: pharPath, args: filteredArgs };
    }
  }

  return null;
}

export async function resolveExecutablePath(cmd: string, args: string[] = []): Promise<ResolvedExecutable | null> {
  const rawName = path.basename(cmd);
  const cacheKey = rawName.replace(/\.phar$/i, '').replace(/\.bat$|\.cmd$|\.exe$/i, '');
  if (!resolvedCache.has(cacheKey)) {
    const result = await resolveAndCache(cmd, args);
    resolvedCache.set(cacheKey, result);
  }
  return resolvedCache.get(cacheKey) ?? null;
}

export async function spawnAsync(
  cmd: string,
  args: string[],
  options: { timeout?: number; cwd?: string; env?: typeof process.env } = {}
): Promise<null> {
  const start = Date.now();
  await spawnAsyncInternal(cmd, args, {
    env: options.env,
    cwd: options.cwd,
    timeout: options.timeout,
    shell: true,
    rejectOnNonZeroExit: false
  });
  const duration = Date.now() - start;
  log(`execution completed in ${duration}ms`);
  return null;
}

export async function runCommand(cmd: string, args: string[], env: typeof process.env): Promise<void> {
  const resolved = await resolveExecutablePath(cmd, args);

  if (resolved) {
    if (resolved.type === 'phar') {
      const pharArgs = args.filter((arg) => arg !== '--no-patch');
      log(`Running (cached): php "${resolved.path}" ${pharArgs.join(' ')}`);
      const start = Date.now();
      return spawnAsyncInternal('php', [resolved.path, ...pharArgs], {
        env,
        shell: true
      }).then(() => {
        const duration = Date.now() - start;
        log(`phar completed in ${duration}ms`);
      });
    } else {
      log(`Running (cached): ${resolved.path} ${args.join(' ')}`);
      const start = Date.now();
      return spawnAsyncInternal(resolved.path, args, {
        env,
        shell: true
      }).then(() => {
        const duration = Date.now() - start;
        log(`native completed in ${duration}ms`);
      });
    }
  } else {
    log(`spawn: ${cmd} ${args.join(' ')}`);
    const start = Date.now();
    return spawnAsyncInternal(cmd, args, {
      env,
      shell: true
    }).then(() => {
      const duration = Date.now() - start;
      log(`spawn completed in ${duration}ms`);
    });
  }
}
