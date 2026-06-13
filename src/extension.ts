import * as vscode from 'vscode';
import fs from 'fs-extra';
import { runPhpCsFixer } from './spawner/php-cs-fixer.js';
import { runPhpcbf } from './spawner/phpcbf.js';
import { runBlack } from './spawner/black.js';
import { log } from './logs.mjs';

export async function activate(context: vscode.ExtensionContext) {
  await log('Extension activating...');

  context.subscriptions.push(
    vscode.languages.registerDocumentFormattingEditProvider('php', {
      async provideDocumentFormattingEdits(document) {
        log(`Formatting PHP: ${document.fileName}`);

        const config = vscode.workspace.getConfiguration('VSCodeFormatter');
        const tool: string = config.get('phpToolFormatter')!;
        log(`Tool: ${tool}`);

        const filePath = document.fileName;

        try {
          log('Executing PHP formatter...');
          if (tool === 'phpcbf') {
            await runPhpcbf(filePath);
          } else {
            await runPhpCsFixer(filePath);
          }

          const newText = fs.readFileSync(filePath, 'utf8');
          log('PHP Formatting complete.');

          return [vscode.TextEdit.replace(fullDocumentRange(document), newText)];
        } catch (e) {
          log(`Error: ${e}`);
          vscode.window.showErrorMessage('PHP Formatter error: ' + e);
          return [];
        }
      }
    }),
    vscode.languages.registerDocumentFormattingEditProvider('python', {
      async provideDocumentFormattingEdits(document) {
        log(`Formatting Python: ${document.fileName}`);

        const filePath = document.fileName;

        try {
          log('Executing Python formatter (black)...');
          await runBlack(filePath);

          const newText = fs.readFileSync(filePath, 'utf8');
          log('Python Formatting complete.');

          return [vscode.TextEdit.replace(fullDocumentRange(document), newText)];
        } catch (e) {
          log(`Error: ${e}`);
          vscode.window.showErrorMessage('Python Formatter error: ' + e);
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
