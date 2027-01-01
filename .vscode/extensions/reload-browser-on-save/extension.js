const vscode = require('vscode');

const RELOAD = 'workbench.action.browser.reload';
const ORDINALS = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth'];

const focusGroup = (column) =>
  vscode.commands.executeCommand(`workbench.action.focus${ORDINALS[column - 1]}EditorGroup`);

// The stable API has no browser tab type: browser tabs have an undefined input.
// So do a few built-in pages such as Settings, where the reload command does nothing.
const mayBeBrowser = (group) =>
  group.activeTab !== undefined &&
  group.activeTab.input === undefined &&
  group.viewColumn <= ORDINALS.length;

// The reload command only acts on the active editor, so each browser group has to
// be focused first. Focus then goes back to where it was.
async function reloadVisibleBrowsers() {
  const original = vscode.window.tabGroups.activeTabGroup.viewColumn;
  const columns = vscode.window.tabGroups.all.filter(mayBeBrowser).map((g) => g.viewColumn);
  if (columns.length === 0) return;

  try {
    for (const column of columns) {
      await focusGroup(column);
      await vscode.commands.executeCommand(RELOAD);
    }
  } finally {
    if (original <= ORDINALS.length) await focusGroup(original);
  }
}

async function activate(context) {
  if (!(await vscode.commands.getCommands(true)).includes(RELOAD)) {
    vscode.window.showWarningMessage(
      'Reload Browser on Save: this version of VS Code has no integrated browser reload command. Try updating VS Code.'
    );
    return;
  }

  const delayedAutoSaves = new Set();
  let timer;
  let queue = Promise.resolve();

  context.subscriptions.push(
    vscode.workspace.onWillSaveTextDocument(({ document, reason }) => {
      const key = document.uri.toString();
      if (reason === vscode.TextDocumentSaveReason.AfterDelay) delayedAutoSaves.add(key);
      else delayedAutoSaves.delete(key);
    }),
    vscode.workspace.onDidSaveTextDocument((document) => {
      const wasDelayedAutoSave = delayedAutoSaves.delete(document.uri.toString());
      const config = vscode.workspace.getConfiguration('reloadBrowserOnSave');
      if (!config.get('enabled', true)) return;
      if (wasDelayedAutoSave && !config.get('includeAutoSave', false)) return;

      // Save All fires once per file, so wait for the burst to end.
      clearTimeout(timer);
      timer = setTimeout(() => {
        queue = queue.then(reloadVisibleBrowsers).catch((error) => console.error(error));
      }, config.get('delay', 150));
    }),
    { dispose: () => clearTimeout(timer) }
  );
}

module.exports = { activate };
