import { runCommand } from './shared.js';

export function execAsyncPhpcbf(cmd: string, args: string[]): Promise<void> {
  return runCommand(cmd, args, process.env);
}
