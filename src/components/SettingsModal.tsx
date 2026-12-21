import React, { useEffect, useState } from 'react';
import { X, Save, Settings, FolderCog, FolderOpen, ShieldCheck } from 'lucide-react';
import { HubConfig } from '../types/hub';
import { hubBridge } from '../bridge/hubBridge';

interface SettingsModalProps {
  config: HubConfig;
  appVersion?: string;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updated: HubConfig) => void;
  onCheckUpdates?: () => void;
  onPreviewUpdate?: (mandatory: boolean) => void;
}

interface PathFieldProps {
  label: string;
  value: string;
  mode: 'file' | 'folder';
  dialogTitle: string;
  onChange: (next: string) => void;
  compact?: boolean;
}

const PathField: React.FC<PathFieldProps> = ({
  label,
  value,
  mode,
  dialogTitle,
  onChange,
  compact = false,
}) => {
  const handleBrowse = async () => {
    try {
      const res =
        mode === 'file'
          ? await hubBridge.browseFile(value, dialogTitle)
          : await hubBridge.browseFolder(value, dialogTitle);
      if (res.ok && res.path) {
        onChange(res.path);
      }
    } catch {
      // Ignore canceled/failed picker
    }
  };

  return (
    <div>
      <label
        className={
          compact
            ? 'block text-[10.5px] text-[#8E99AD] mb-1'
            : 'block text-[11.5px] text-[#A6B0C2] mb-1'
        }
      >
        {label}
      </label>
      <div className="flex items-center gap-1.5">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={
            compact
              ? 'flex-1 min-w-0 px-2.5 py-1.5 rounded-md bg-[#0E1117] border border-white/[0.09] text-[#F4F6FA] font-mono text-[11px] focus:outline-none focus:border-white/[0.28]'
              : 'flex-1 min-w-0 px-3 py-1.5 rounded-lg bg-[#0E1117] border border-white/[0.09] font-mono text-[11.5px] text-[#F4F6FA] focus:outline-none focus:border-white/[0.28]'
          }
        />
        <button
          type="button"
          onClick={handleBrowse}
          title={dialogTitle}
          className={
            compact
              ? 'carbon-btn !h-[30px] !w-[30px] !p-0 shrink-0'
              : 'carbon-btn !h-[32px] text-[11.5px] shrink-0'
          }
        >
          <FolderOpen className="w-3.5 h-3.5 text-[#A6B0C2]" strokeWidth={1.75} />
          {!compact && <span>Browse</span>}
        </button>
      </div>
    </div>
  );
};

export const SettingsModal: React.FC<SettingsModalProps> = ({
  config,
  appVersion = '1.2.0',
  isOpen,
  onClose,
  onSave,
  onCheckUpdates,
  onPreviewUpdate,
}) => {
  const [draft, setDraft] = useState<HubConfig>(() => structuredClone(config));

  useEffect(() => {
    if (isOpen) {
      setDraft(structuredClone(config));
    }
  }, [isOpen, config]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const updateAccountField = (
    id: number,
    field: 'label' | 'badgeText' | 'defaultWorkspace',
    value: string
  ) => {
    setDraft((prev) => ({
      ...prev,
      accounts: prev.accounts.map((acc) =>
        acc.id === id ? { ...acc, [field]: value } : acc
      ),
    }));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-[14px] bg-[#13161D] border border-white/[0.11] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_24px_64px_rgba(0,0,0,0.75)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/[0.07] bg-[#161A23]">
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-[#A6B0C2]" strokeWidth={1.75} />
            <h2 className="font-sans font-semibold text-sm sm:text-[15px] text-[#F4F6FA]">
              Hub Settings &amp; Paths
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="carbon-btn carbon-btn-icon !w-7 !h-7"
          >
            <X className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto overscroll-contain text-xs">
          {/* Core Executable & Shared Brain Paths */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#F4F6FA]">
              <FolderCog className="w-3.5 h-3.5 text-[#A6B0C2]" strokeWidth={1.75} />
              <span>Core Executable &amp; Storage Paths</span>
            </div>

            <PathField
              label="Antigravity Executable Path (Antigravity.exe)"
              value={draft.antigravityExePath}
              mode="file"
              dialogTitle="Select Antigravity.exe"
              onChange={(val) => setDraft({ ...draft, antigravityExePath: val })}
            />

            <PathField
              label="Shared Knowledge & Config Root (knowledge, mcp, plugins)"
              value={draft.sharedAppDataDir}
              mode="folder"
              dialogTitle="Select Shared Knowledge & Config Root"
              onChange={(val) => setDraft({ ...draft, sharedAppDataDir: val })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <PathField
                label="Isolated Profiles Root (%APPDATA%\Antigravity-Profiles)"
                value={draft.profilesRootDir}
                mode="folder"
                dialogTitle="Select Isolated Profiles Root Directory"
                onChange={(val) => setDraft({ ...draft, profilesRootDir: val })}
              />

              <PathField
                label="Global Default Workspace Directory"
                value={draft.defaultWorkspaceDir}
                mode="folder"
                dialogTitle="Select Global Default Workspace Directory"
                onChange={(val) => setDraft({ ...draft, defaultWorkspaceDir: val })}
              />
            </div>
          </div>

          {/* Sync & Windows Integration Toggles */}
          <div className="pt-3 border-t border-white/[0.07] space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#F4F6FA]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#32C282]" strokeWidth={1.75} />
              <span>Workspace Sync &amp; Windows Shell Options</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11.5px]">
              <label className="flex items-center gap-2.5 p-2.5 rounded-lg bg-[#0E1117] border border-white/[0.06] cursor-pointer hover:border-white/[0.12] transition-colors">
                <input
                  type="checkbox"
                  checked={draft.syncUserSettings}
                  onChange={(e) =>
                    setDraft({ ...draft, syncUserSettings: e.target.checked })
                  }
                  className="rounded border-white/20 accent-[#32C282]"
                />
                <span className="text-[#CBD2DE]">Sync VS Code settings.json</span>
              </label>

              <label className="flex items-center gap-2.5 p-2.5 rounded-lg bg-[#0E1117] border border-white/[0.06] cursor-pointer hover:border-white/[0.12] transition-colors">
                <input
                  type="checkbox"
                  checked={draft.syncKeybindings}
                  onChange={(e) =>
                    setDraft({ ...draft, syncKeybindings: e.target.checked })
                  }
                  className="rounded border-white/20 accent-[#32C282]"
                />
                <span className="text-[#CBD2DE]">Sync keybindings.json</span>
              </label>

              <label className="flex items-center gap-2.5 p-2.5 rounded-lg bg-[#0E1117] border border-white/[0.06] cursor-pointer hover:border-white/[0.12] transition-colors">
                <input
                  type="checkbox"
                  checked={draft.autoStampWindowAumid}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      autoStampWindowAumid: e.target.checked,
                    })
                  }
                  className="rounded border-white/20 accent-[#32C282]"
                />
                <span className="text-[#CBD2DE]">Auto-stamp HWND Taskbar AUMID</span>
              </label>

              <label className="flex items-center gap-2.5 p-2.5 rounded-lg bg-[#0E1117] border border-white/[0.06] cursor-pointer hover:border-white/[0.12] transition-colors">
                <input
                  type="checkbox"
                  checked={draft.minimizeToTrayOnClose}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      minimizeToTrayOnClose: e.target.checked,
                    })
                  }
                  className="rounded border-white/20 accent-[#32C282]"
                />
                <span className="text-[#CBD2DE]">Minimize to Tray on close [X]</span>
              </label>

              <label className="flex items-center gap-2.5 p-2.5 rounded-lg bg-[#0E1117] border border-[#32C282]/30 cursor-pointer sm:col-span-2">
                <input
                  type="checkbox"
                  checked={draft.isolateAgentRuntime ?? true}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      isolateAgentRuntime: e.target.checked,
                    })
                  }
                  className="rounded border-white/20 accent-[#32C282]"
                />
                <span className="text-[#F4F6FA]">
                  Isolate per-account daemon, OAuth quota &amp; guard against cross-account subagent resume (Recommended — keeps all chats, brain, skills &amp; plugins shared)
                </span>
              </label>

              <label className="flex items-center gap-2.5 p-2.5 rounded-lg bg-[#0E1117] border border-white/[0.06] cursor-pointer hover:border-white/[0.12] transition-colors sm:col-span-2">
                <input
                  type="checkbox"
                  checked={draft.hideChildTrayIcons ?? true}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      hideChildTrayIcons: e.target.checked,
                    })
                  }
                  className="rounded border-white/20 accent-[#32C282]"
                />
                <span className="text-[#CBD2DE]">
                  Single Hub Tray Mode (hide duplicate Antigravity tray icons)
                </span>
              </label>
            </div>
          </div>

          {/* Account Labels & Badges */}
          <div className="pt-3 border-t border-white/[0.07] space-y-2.5">
            <span className="text-xs font-semibold text-[#F4F6FA]">
              Account Labels &amp; Default Workspaces
            </span>

            <div className="space-y-2">
              {draft.accounts.map((acc) => (
                <div
                  key={acc.id}
                  className="p-2.5 rounded-lg bg-[#0E1117] border border-white/[0.06] grid grid-cols-1 sm:grid-cols-3 gap-2.5"
                >
                  <div>
                    <label className="block text-[10.5px] text-[#8E99AD] mb-1">
                      Account #{acc.id} Label
                    </label>
                    <input
                      type="text"
                      value={acc.label}
                      onChange={(e) =>
                        updateAccountField(acc.id, 'label', e.target.value)
                      }
                      className="w-full px-2.5 py-1.5 rounded-md bg-[#14171F] border border-white/[0.09] text-[#F4F6FA] text-xs focus:outline-none focus:border-white/[0.28]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10.5px] text-[#8E99AD] mb-1">
                      Role Tag
                    </label>
                    <input
                      type="text"
                      value={acc.badgeText}
                      onChange={(e) =>
                        updateAccountField(acc.id, 'badgeText', e.target.value)
                      }
                      className="w-full px-2.5 py-1.5 rounded-md bg-[#14171F] border border-white/[0.09] text-[#F4F6FA] font-mono text-[11px] focus:outline-none focus:border-white/[0.28]"
                    />
                  </div>

                  <PathField
                    label="Default Project Workspace"
                    value={acc.defaultWorkspace}
                    mode="folder"
                    dialogTitle={`Select Default Workspace for Account ${acc.id}`}
                    compact
                    onChange={(val) =>
                      updateAccountField(acc.id, 'defaultWorkspace', val)
                    }
                  />
                </div>
              ))}
            </div>
          </div>

          {/* GitHub Auto-Update Controls */}
          <div className="pt-3 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-semibold text-[#F4F6FA]">
                GitHub Auto-Updater (v{appVersion})
              </span>
              <p className="text-[11px] text-[#8E99AD] mt-0.5">
                Checks khiry2424/Antihub Releases for mandatory &amp; optional updates.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {onPreviewUpdate && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onPreviewUpdate(true);
                    }}
                    className="carbon-btn !h-7 text-[11.5px]"
                  >
                    Preview Required
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onPreviewUpdate(false);
                    }}
                    className="carbon-btn !h-7 text-[11.5px]"
                  >
                    Preview Optional
                  </button>
                </>
              )}
              {onCheckUpdates && (
                <button
                  type="button"
                  onClick={onCheckUpdates}
                  className="carbon-btn !h-7 text-[11.5px]"
                >
                  Check Now
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-white/[0.07] bg-[#11141B]">
          <button type="button" onClick={onClose} className="carbon-btn">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onSave({
                ...draft,
                pollIntervalMs: Math.min(
                  60000,
                  Math.max(500, Number(draft.pollIntervalMs) || 1500)
                ),
              });
              onClose();
            }}
            className="carbon-btn carbon-btn-primary"
          >
            <Save className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Save Settings</span>
          </button>
        </div>
      </div>
    </div>
  );
};
