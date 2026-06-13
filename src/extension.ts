import * as vscode from 'vscode';
import fs from 'fs-extra';
import { execAsyncCsFixer } from './spawner/php-cs-fixer.js';
import { execAsyncPhpcbf } from './spawner/phpcbf.js';
import { log } from './logs.mjs';

export async function activate(context: vscode.ExtensionContext) {
  await log('Extension activating...');

  context.subscriptions.push(
    vscode.languages.registerDocumentFormattingEditProvider('php', {
      async provideDocumentFormattingEdits(document) {
        log(`Formatting: ${document.fileName}`);

        const config = vscode.workspace.getConfiguration('VSCodeFormatter');
        const tool: string = config.get('phpToolFormatter')!;
        log(`Tool: ${tool}`);

        const filePath = document.fileName;
        const tmpFile = filePath;

        let cmd = '';
        let args: string[] = [];

        if (tool === 'phpcbf') {
          // phpcbf
          cmd = config.get('phpcbfPath') || 'phpcbf';
          cmd = cmd.replace('${workspaceFolder}', vscode.workspace.workspaceFolders?.[0]?.uri.fsPath || '');
          args = ['--no-patch', tmpFile];
          log(`Command: ${cmd} ${args.join(' ')}`);
        } else {
          // php-cs-fixer
          cmd = config.get('phpCsFixerPath') || 'php-cs-fixer';
          cmd = cmd.replace('${workspaceFolder}', vscode.workspace.workspaceFolders?.[0]?.uri.fsPath || '');
          args = ['fix', '--quiet', tmpFile];
          log(`Command: ${cmd} ${args.join(' ')}`);
        }

        try {
          log('Executing formatter...');
          if (tool === 'phpcbf') {
            await execAsyncPhpcbf(cmd, args);
          } else {
            await execAsyncCsFixer(cmd, args);
          }

          const newText = fs.readFileSync(tmpFile, 'utf8');
          log('Formatting complete.');

          return [vscode.TextEdit.replace(fullDocumentRange(document), newText)];
        } catch (e) {
          log(`Error: ${e}`);
          vscode.window.showErrorMessage('Formatter error: ' + e);
          return [];
        }
      }
    })
  );

  await log('Extension activated. Use Ctrl+Shift+U and select "VSCodeFormatter" to view logs.');
}

function fullDocumentRange(doc: vscode.TextDocument): vscode.Range {
  const lastLine = doc.lineCount - 1;
  return new vscode.Range(0, 0, lastLine, doc.lineAt(lastLine).text.length);
}
