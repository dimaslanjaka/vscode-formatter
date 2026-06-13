let outputChannel;

async function initializeOutputChannel() {
  try {
    const vscode = await import('vscode');
    outputChannel = vscode.window.createOutputChannel('VSCodeFormatter');
  } catch {
    //
  }
}

export async function log(...args) {
  if (!outputChannel) {
    await initializeOutputChannel().catch(() => {
      outputChannel = {
        appendLine: (msg) => console.log(msg)
      };
    });
  }
  outputChannel.appendLine(args.map((a) => (typeof a === 'string' ? a : JSON.stringify(a))).join(' '));
}
