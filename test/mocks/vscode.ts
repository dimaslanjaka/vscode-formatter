import { jest } from '@jest/globals';

/**
 * Manual mock for the VS Code API for unit tests.
 * ModuleNameMapper in jest.config.mjs maps '^vscode$' to this file.
 */

const mockOutputChannel = {
  name: 'VSCodeFormatter',
  append: jest.fn(),
  appendLine: jest.fn(),
  clear: jest.fn(),
  dispose: jest.fn(),
  hide: jest.fn(),
  show: jest.fn(),
  replace: jest.fn(),
};

export const window = {
  createOutputChannel: jest.fn().mockReturnValue(mockOutputChannel),
  showErrorMessage: jest.fn(),
  showInformationMessage: jest.fn(),
  showWarningMessage: jest.fn(),
  activeTextEditor: undefined,
  visibleTextEditors: [],
};

export const workspace = {
  workspaceFolders: [],
  getConfiguration: jest.fn().mockReturnValue({
    get: jest.fn(),
    has: jest.fn(),
    inspect: jest.fn(),
    update: jest.fn(),
  }),
  workspaceFile: undefined,
  name: 'test-workspace',
};

export class Position {
  line: number;
  character: number;
  constructor(line: number, character: number) {
    this.line = line;
    this.character = character;
  }
}

export class Range {
  start: { line: number; character: number };
  end: { line: number; character: number };
  constructor(
    startLine: number,
    startCol: number,
    endLine: number,
    endCol: number
  ) {
    this.start = { line: startLine, character: startCol };
    this.end = { line: endLine, character: endCol };
  }
}

export const TextEdit = {
  replace: jest.fn(),
  delete: jest.fn(),
  insert: jest.fn(),
};

export const languages = {
  registerDocumentFormattingEditProvider: jest
    .fn()
    .mockReturnValue({ dispose: jest.fn() }),
  registerCompletionItemProvider: jest.fn(),
  registerHoverProvider: jest.fn(),
};

export class ExtensionContext {
  subscriptions: { dispose: () => void }[] = [];
  extensionPath = '/test/extension';
  extensionUri = { fsPath: '/test/extension' };
  storagePath = '/test/storage';
  globalStoragePath = '/test/global-storage';
}
