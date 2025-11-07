import * as vscode from 'vscode';
import { exec as cpExec } from 'child_process';
import { promisify } from 'util';

const exec = promisify(cpExec);
const COPILOT_EXT_ID = 'GitHub.copilot';

function platformDefaultClipboardClearCommand(): string {
  const p = process.platform;
  if (p === 'darwin') {
    // macOS: pbcopy available
    return "printf '' | pbcopy";
  }
  if (p === 'win32') {
    // Windows: echo empty line to clip (leaves only newline, simple and reliable)
    return 'echo. | clip';
  }
  // linux / other: try Wayland then X11 fallbacks
  return "if command -v wl-copy >/dev/null 2>&1; then wl-copy --clear; elif command -v xclip >/dev/null 2>&1; then printf '' | xclip -selection clipboard; elif command -v xsel >/dev/null 2>&1; then printf '' | xsel --clipboard --input; else true; fi";
}

async function runClipboardClear(command: string, timeoutMs: number) {
  if (!command || command.trim() === '') {
    // nothing to run
    return;
  }
  await exec(command, { timeout: timeoutMs });
}

export function activate(context: vscode.ExtensionContext) {
  const statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
  statusBar.command = 'copilotToggle.toggle';
  context.subscriptions.push(statusBar);

  // Key for storing the original value in workspace state
  const SAVED_VALUE_KEY = 'copilotToggle.savedEnableValue';

  const isCopilotEnabled = (): boolean => {
    const cfg = vscode.workspace.getConfiguration('github.copilot');
    const inspect = cfg.inspect<any>('enable');
    
    // Check workspace setting first
    if (inspect?.workspaceValue !== undefined) {
      const value = inspect.workspaceValue;
      if (typeof value === 'boolean') {
        return value;
      }
      if (value && typeof value === 'object') {
        const star = (value as Record<string, unknown>)['*'];
        if (typeof star === 'boolean') {
          return star;
        }
      }
    }
    
    // If no workspace setting, check global or default
    const value = cfg.get<any>('enable');
    if (typeof value === 'boolean') {
      return value;
    }
    if (value && typeof value === 'object') {
      const star = (value as Record<string, unknown>)['*'];
      if (typeof star === 'boolean') {
        return star;
      }
    }
    
    // Default behavior of Copilot is enabled unless explicitly disabled
    return true;
  };

  const setCopilotDisabled = async () => {
    const cfg = vscode.workspace.getConfiguration('github.copilot');
    const inspect = cfg.inspect<any>('enable');
    
    // Save the current workspace value to persistent storage
    const workspaceValue = inspect?.workspaceValue;
    await context.workspaceState.update(SAVED_VALUE_KEY, workspaceValue);
    
    // Set to false at workspace scope
    await cfg.update('enable', false, vscode.ConfigurationTarget.Workspace);
  };

  const restoreCopilotEnabled = async () => {
    const cfg = vscode.workspace.getConfiguration('github.copilot');
    
    // Retrieve the saved value from persistent storage
    const savedValue = context.workspaceState.get(SAVED_VALUE_KEY);
    
    // Restore the original value (undefined removes the workspace setting)
    await cfg.update('enable', savedValue, vscode.ConfigurationTarget.Workspace);
    
    // Clear the saved value from storage
    await context.workspaceState.update(SAVED_VALUE_KEY, undefined);
  };

  const updateStatus = () => {
    // Reflect configuration-based enablement rather than activation state
    const enabled = isCopilotEnabled();
    statusBar.text = `Copilot: ${enabled ? 'On' : 'Off'}`;
    statusBar.show();
  };

  const toggle = async () => {
    const currentlyEnabled = isCopilotEnabled();

    if (currentlyEnabled) {
      // Disable via settings at workspace scope (safer)
      try {
        await setCopilotDisabled();
        vscode.window.showInformationMessage('Copilot disabled for this workspace.');
      } catch (err) {
        vscode.window.showErrorMessage(`Failed to disable Copilot: ${String(err)}`);
      } finally {
        setTimeout(updateStatus, 600);
      }
      return;
    }

    // Enabling path: run clipboard clear first, then enable
    const cfg = vscode.workspace.getConfiguration();
    const userCmd = cfg.get<string>('copilotToggle.clipboardClearCommand', '').trim();
    const timeoutMs = cfg.get<number>('copilotToggle.clearTimeoutMs', 2000);

    const cmdToRun = userCmd && userCmd.length > 0 ? userCmd : platformDefaultClipboardClearCommand();

    // Show progress while clearing clipboard
    try {
      await vscode.window.withProgress({
        location: vscode.ProgressLocation.Notification,
        title: 'Clearing clipboard before enabling Copilot',
        cancellable: false
      }, async () => {
        await runClipboardClear(cmdToRun, timeoutMs);
      });

      // After successful clear, restore Copilot setting
      await restoreCopilotEnabled();
      vscode.window.showInformationMessage('Clipboard cleared. Copilot enabled for this workspace.');
    } catch (err) {
      // If runClipboardClear threw, prompt user and offer to enable anyway
      const message = `Clipboard clear failed: ${String(err)}. Enable Copilot anyway?`;
      const choice = await vscode.window.showWarningMessage(message, 'Enable anyway', 'Cancel');
      if (choice === 'Enable anyway') {
        try {
          await restoreCopilotEnabled();
          vscode.window.showInformationMessage('Copilot enabled for this workspace.');
        } catch (e) {
          vscode.window.showErrorMessage(`Failed to enable Copilot: ${String(e)}`);
        }
      } else {
        vscode.window.showInformationMessage('Aborted enabling Copilot.');
      }
    } finally {
      setTimeout(updateStatus, 800);
    }
  };

  const cmdDisposable = vscode.commands.registerCommand('copilotToggle.toggle', toggle);
  // Update status when Copilot enablement setting changes
  const cfgDisposable = vscode.workspace.onDidChangeConfiguration(e => {
    if (e.affectsConfiguration('github.copilot.enable')) {
      updateStatus();
    }
  });
  context.subscriptions.push(cmdDisposable, cfgDisposable);

  updateStatus();
}

export function deactivate(): void { /* no-op */ }