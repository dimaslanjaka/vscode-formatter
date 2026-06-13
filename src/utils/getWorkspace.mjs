let workspace;

/**
 * Get the cached VS Code workspace instance.
 * Lazily initializes the workspace on first call via dynamic `vscode` import.
 *
 * @returns {Promise<import('vscode').Workspace>}
 */
export async function getWorkspace() {
  if (!workspace) {
    const moduleName = 'vscode';
    const vscode = await import(moduleName);
    workspace = vscode.workspace;
  }
  return workspace;
}
