import React, { useEffect, useState, useCallback } from 'react';
import {
  Play,
  Square,
  Settings,
  Minimize2,
  CheckCircle2,
  AlertTriangle,
  Download,
} from 'lucide-react';
import { hubBridge } from './bridge/hubBridge';
import { AppUpdateInfo, HubConfig, HubEventLog, HubStateSnapshot } from './types/hub';
import { AccountCard } from './components/AccountCard';
import { SharedBrainBanner, BottomDrawerMode } from './components/SharedBrainBanner';
import { TaskbarArchitecturePanel } from './components/TaskbarArchitecturePanel';
import { SettingsModal } from './components/SettingsModal';
import { UpdateModal } from './components/UpdateModal';

const PREVIEW_MANDATORY_NOTES = `### Quota & Subagent Isolation Guard
Accounts now isolate runtime daemon & token state per account while sharing chats, brain, and knowledge — preventing other accounts from hijacking orphaned subagents or draining your quota.

### Mandatory Stability Enforcement
Automatically neutralizes abandoned SUBAGENT_STATE_ALIVE workers before launch so crashed Teamwork swarms never auto-resume on another account.

### Direct In-App Updater
Downloads and applies future GitHub Releases in one click without losing accounts, tokens, or chat history.`;

const PREVIEW_OPTIONAL_NOTES = `### New UI Polish & Quick Themes
Adds refined monochrome controls, 1–4 keyboard quick-launch, and adaptive Windowed / Full-Screen architecture.

### Optional Maintenance
All core isolation protections are already active on your current version — you may install now or update later.`;

export const App: React.FC = () => {
  const [snapshot, setSnapshot] = useState<HubStateSnapshot | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<BottomDrawerMode>(null);
  const [previewUpdate, setPreviewUpdate] = useState<AppUpdateInfo | null>(() => {
    const param = new URLSearchParams(window.location.search).get('previewUpdate');
    if (param === 'mandatory' || param === 'optional') {
      const mandatory = param === 'mandatory';
      return {
        hasUpdate: true,
        currentVersion: '1.1.0',
        latestVersion: mandatory ? '1.2.0' : '1.1.1',
        releaseName: mandatory ? 'Antihub v1.2.0 — Security Update' : 'Antihub v1.1.1 — UI Polish',
        releaseNotes: mandatory ? PREVIEW_MANDATORY_NOTES : PREVIEW_OPTIONAL_NOTES,
        releaseUrl: 'https://github.com/khiry2424/Antihub/releases/latest',
        downloadUrl: 'https://github.com/khiry2424/Antihub/releases/latest/download/Antihub.zip',
        publishedAtIso: new Date().toISOString(),
        mandatory,
        checking: false,
        downloading: false,
        progressPercent: 0,
        error: null,
      };
    }
    return null;
  });
  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'warn' | 'error';
  } | null>(null);
  const [logs, setLogs] = useState<HubEventLog[]>([
    {
      id: 'init-1',
      timestamp: new Date().toLocaleTimeString(),
      level: 'info',
      source: 'HUB-CORE',
      message:
        'Initialized Antigravity Multi-Account Hub & System Tray Process Monitor',
    },
    {
      id: 'init-2',
      timestamp: new Date().toLocaleTimeString(),
      level: 'success',
      source: 'BRAIN-SYNC',
      message:
        'Bound ANTIGRAVITY_APP_DATA_DIR -> %USERPROFILE%\\.gemini\\antigravity',
    },
    {
      id: 'init-3',
      timestamp: new Date().toLocaleTimeString(),
      level: 'info',
      source: 'AUMID-SHELL',
      message:
        'Verified 4 independent AppUserModelIDs (Antigravity.Account.1..4)',
    },
  ]);

  const appendLog = useCallback(
    (
      level: 'info' | 'success' | 'warn' | 'error',
      source: string,
      message: string
    ) => {
      setLogs((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: new Date().toLocaleTimeString(),
          level,
          source,
          message,
        },
        ...prev.slice(0, 49),
      ]);
    },
    []
  );

  const showToast = useCallback(
    (message: string, type: 'success' | 'warn' | 'error' = 'success') => {
      setToast({ message, type });
      setTimeout(() => {
        setToast((current) => (current?.message === message ? null : current));
      }, 3500);
    },
    []
  );

  const refreshState = useCallback(async () => {
    try {
      const data = await hubBridge.getHubState();
      setSnapshot(data);
    } catch (err: any) {
      console.error('State poll error:', err);
    }
  }, []);

  useEffect(() => {
    refreshState();
    const intervalMs = snapshot?.config?.pollIntervalMs ?? 1500;
    let timer: ReturnType<typeof setInterval> | null = null;

    const startPolling = () => {
      if (timer) clearInterval(timer);
      timer = setInterval(() => {
        if (!document.hidden) {
          refreshState();
        }
      }, intervalMs);
    };

    const handleVisibility = () => {
      if (!document.hidden) {
        refreshState();
      }
    };

    startPolling();
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      if (timer) clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [refreshState, snapshot?.config?.pollIntervalMs]);

  // Listen for native System Tray menu events pushed into window
  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<{
        type: string;
        message?: string;
        openSettings?: boolean;
      }>;
      if (custom.detail?.openSettings) {
        setIsSettingsOpen(true);
      }
      if (custom.detail?.message) {
        appendLog('info', 'TRAY-MENU', custom.detail.message);
        showToast(custom.detail.message, 'success');
      }
      refreshState();
    };
    window.addEventListener('antigravity-tray-event', handler);
    return () => window.removeEventListener('antigravity-tray-event', handler);
  }, [appendLog, refreshState, showToast]);

  const runAction = useCallback(
    async (
      actionKey: string,
      source: string,
      fn: () => Promise<{ ok: boolean; message: string }>
    ) => {
      setBusyAction(actionKey);
      try {
        const res = await fn();
        appendLog(res.ok ? 'success' : 'warn', source, res.message);
        showToast(res.message, res.ok ? 'success' : 'warn');
        await refreshState();
      } catch (err: any) {
        const msg = err?.message || 'Operation failed';
        appendLog('error', source, msg);
        showToast(msg, 'error');
      } finally {
        setBusyAction(null);
      }
    },
    [appendLog, refreshState, showToast]
  );

  const handleLaunch = useCallback(
    (id: number) =>
      runAction(`launch-${id}`, `ACCOUNT-${id}`, () =>
        hubBridge.launchInstance(id)
      ),
    [runAction]
  );

  const handleFocus = useCallback(
    (id: number) =>
      runAction(`focus-${id}`, `WIN32-FOCUS`, () =>
        hubBridge.focusInstance(id)
      ),
    [runAction]
  );

  const handleRestart = useCallback(
    (id: number) =>
      runAction(`restart-${id}`, `ACCOUNT-${id}`, () =>
        hubBridge.restartInstance(id)
      ),
    [runAction]
  );

  const handleTerminate = useCallback(
    (id: number) =>
      runAction(`kill-${id}`, `ACCOUNT-${id}`, () =>
        hubBridge.terminateInstance(id)
      ),
    [runAction]
  );

  const handleClearAuth = useCallback(
    (id: number) =>
      runAction(`clear-auth-${id}`, `AUTH-CACHE-${id}`, () =>
        hubBridge.clearAuthCache(id)
      ),
    [runAction]
  );

  const handleOpenProfile = useCallback(
    (id: number) =>
      runAction(`open-prof-${id}`, `EXPLORER`, () =>
        hubBridge.openProfileFolder(id)
      ),
    [runAction]
  );

  const handleOpenSharedStorage = useCallback(
    () =>
      runAction('open-brain', 'EXPLORER', () =>
        hubBridge.openSharedStorageFolder()
      ),
    [runAction]
  );

  const handleOptimizeSqlite = useCallback(
    () =>
      runAction('sqlite-wal', 'SQLITE-GUARD', () =>
        hubBridge.optimizeSqliteWal()
      ),
    [runAction]
  );

  const handleSyncWorkspaces = useCallback(
    () =>
      runAction('sync-ws', 'STATE-SYNC', () =>
        hubBridge.syncWorkspacesAndSettings()
      ),
    [runAction]
  );

  const handleRegenerateShortcuts = useCallback(
    () =>
      runAction('regen-lnk', 'AUMID-SHELL', () =>
        hubBridge.regenerateShortcuts()
      ),
    [runAction]
  );

  const handleSaveConfig = useCallback(
    (updated: HubConfig) =>
      runAction('save-cfg', 'CONFIG', () => hubBridge.saveConfig(updated)),
    [runAction]
  );

  const handleCheckUpdates = useCallback(
    () =>
      runAction('check-upd', 'UPDATER', () => hubBridge.checkForUpdates()),
    [runAction]
  );

  const handleInstallUpdate = useCallback(async () => {
    if (previewUpdate) {
      showToast('Preview mode: in production, Antihub downloads & restarts automatically.', 'success');
      return;
    }
    try {
      const res = await hubBridge.installUpdate();
      appendLog(res.ok ? 'success' : 'error', 'UPDATER', res.message);
      showToast(res.message, res.ok ? 'success' : 'error');
      refreshState();
    } catch (err: any) {
      showToast(err?.message || 'Update failed', 'error');
    }
  }, [previewUpdate, appendLog, showToast, refreshState]);

  const handleDismissUpdate = useCallback(async () => {
    if (previewUpdate) {
      setPreviewUpdate(null);
      return;
    }
    await hubBridge.dismissUpdate();
    refreshState();
  }, [previewUpdate, refreshState]);

  const openUpdatePreview = useCallback((mandatory: boolean) => {
    setPreviewUpdate({
      hasUpdate: true,
      currentVersion: snapshot?.appVersion || '1.1.0',
      latestVersion: mandatory ? '1.2.0' : '1.1.1',
      releaseName: mandatory ? 'Antihub v1.2.0 — Critical Isolation Update' : 'Antihub v1.1.1 — Minor Polish',
      releaseNotes: mandatory ? PREVIEW_MANDATORY_NOTES : PREVIEW_OPTIONAL_NOTES,
      releaseUrl: 'https://github.com/khiry2424/Antihub/releases/latest',
      downloadUrl: 'https://github.com/khiry2424/Antihub/releases/latest/download/Antihub.zip',
      publishedAtIso: new Date().toISOString(),
      mandatory,
      checking: false,
      downloading: false,
      progressPercent: 0,
      error: null,
    });
  }, [snapshot?.appVersion]);

  const handleToggleDrawer = useCallback((mode: Exclude<BottomDrawerMode, null>) => {
    setDrawerMode((prev) => (prev === mode ? null : mode));
  }, []);

  const activeUpdate = previewUpdate ?? snapshot?.updateInfo ?? null;
  const isUpdateModalOpen = Boolean(activeUpdate && activeUpdate.hasUpdate);

  // Instant 1-4 keyboard quick-launch/focus + Escape drawer close
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'Escape' && !isSettingsOpen && !isUpdateModalOpen && drawerMode) {
        setDrawerMode(null);
        return;
      }

      if (isSettingsOpen || isUpdateModalOpen || busyAction !== null || !snapshot) {
        return;
      }

      if (['1', '2', '3', '4'].includes(e.key)) {
        const id = Number(e.key);
        const acc = snapshot.accounts.find((a) => a.id === id);
        if (!acc) return;
        e.preventDefault();
        if (acc.status === 'running') {
          handleFocus(id);
        } else {
          handleLaunch(id);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    snapshot,
    busyAction,
    isSettingsOpen,
    isUpdateModalOpen,
    drawerMode,
    handleFocus,
    handleLaunch,
  ]);

  if (!snapshot) {
    return (
      <div className="carbon-shell items-center justify-center text-[#A6B0C2]">
        <div className="flex items-center gap-3 text-xs font-mono">
          <div className="w-4 h-4 rounded-full border-2 border-[#32C282] border-t-transparent animate-spin" />
          <span>Connecting to Antigravity Hub Orchestrator...</span>
        </div>
      </div>
    );
  }

  const runningCount = snapshot.accounts.filter(
    (a) => a.status === 'running'
  ).length;

  return (
    <div className="carbon-shell relative">
      {/* Compact Command Top Bar */}
      <header className="carbon-topbar">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="carbon-brand-mark"
            title="Antigravity Multi-Account Hub"
          >
            <svg
              viewBox="0 0 36 36"
              className="w-5 h-5"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <polygon
                points="18,16 29,20.5 18,25 7,20.5"
                fill="#0D5C3F"
                stroke="#188A5E"
                strokeWidth="0.7"
              />
              <polygon
                points="18,11 29,15.5 18,20 7,15.5"
                fill="#22A972"
                stroke="#43D396"
                strokeWidth="0.7"
              />
              <polygon
                points="18,6 29,10.5 18,15 7,10.5"
                fill="#84E6B9"
                stroke="#D1FAE5"
                strokeWidth="0.7"
              />
              <circle cx="9.6" cy="29.5" r="1.75" fill="#94A3B8" />
              <circle cx="15.2" cy="29.5" r="1.75" fill="#94A3B8" />
              <circle cx="20.8" cy="29.5" r="1.75" fill="#94A3B8" />
              <circle cx="26.4" cy="29.5" r="1.75" fill="#32C282" />
            </svg>
          </div>

          <div className="flex items-center gap-2 min-w-0">
            <h1 className="text-[14.5px] font-semibold tracking-[-0.015em] text-[#F4F6FA] truncate">
              Antigravity Hub
            </h1>
            <span className="font-mono text-[10.5px] font-medium text-[#8E99AD] px-1.5 py-0.5 rounded-[5px] bg-[#0E1117] border border-white/[0.08] shrink-0">
              v{snapshot.appVersion || '1.2.0'}
            </span>
          </div>
        </div>

        {/* Fleet Telemetry + Global Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            className="carbon-fleet-pill hidden md:inline-flex"
            title="Live aggregate telemetry across isolated accounts"
          >
            <span className="inline-flex items-center gap-1.5 text-[#F4F6FA] font-medium">
              <span
                className={`w-[7px] h-[7px] rounded-full ${
                  runningCount > 0 ? 'bg-[#32C282]' : 'bg-[#64748B]'
                }`}
              />
              {runningCount}/{snapshot.accounts.length} active
            </span>
            <span className="carbon-sep" />
            <span>CPU {snapshot.totalCpuPercent.toFixed(1)}%</span>
            <span className="carbon-sep" />
            <span>RAM {snapshot.totalMemoryMb.toFixed(0)} MB</span>
          </div>

          <button
            type="button"
            onClick={() =>
              runAction('launch-all', 'ORCHESTRATOR', () =>
                hubBridge.launchAllInstances()
              )
            }
            disabled={busyAction !== null}
            className="carbon-btn carbon-btn-primary"
          >
            <Play className="w-3.5 h-3.5 fill-current ico-play" strokeWidth={1.75} />
            <span>Launch All</span>
          </button>

          <button
            type="button"
            onClick={() =>
              runAction('kill-all', 'ORCHESTRATOR', () =>
                hubBridge.terminateAllInstances()
              )
            }
            disabled={busyAction !== null}
            className="carbon-btn carbon-btn-danger"
          >
            <Square className="w-3 h-3 fill-current" strokeWidth={1.75} />
            <span className="hidden sm:inline">Terminate All</span>
          </button>

          <button
            type="button"
            onClick={handleCheckUpdates}
            disabled={busyAction !== null}
            title="Check GitHub Releases for Antihub updates"
            aria-label="Check for updates"
            className="carbon-btn max-lg:w-8 max-lg:!px-0 relative"
          >
            <Download className="w-3.5 h-3.5 text-[#A6B0C2]" strokeWidth={1.75} />
            <span className="hidden lg:inline">Updates</span>
            {snapshot.updateInfo?.hasUpdate && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#32C282] absolute top-1.5 right-1.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            title="Hub Settings & Paths"
            className="carbon-btn carbon-btn-icon"
            aria-label="Settings"
          >
            <Settings className="w-[15px] h-[15px] text-[#A6B0C2]" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={() =>
              runAction('tray', 'SYSTEM-TRAY', () => hubBridge.minimizeToTray())
            }
            title="Minimize Hub to System Tray"
            className="carbon-btn carbon-btn-icon"
            aria-label="Minimize to tray"
          >
            <Minimize2 className="w-[15px] h-[15px] text-[#A6B0C2]" strokeWidth={1.75} />
          </button>
        </div>
      </header>

      {/* Main Content: 2×2 Compact Grid + Adaptive Lower Architecture */}
      <main className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-[18px] py-3.5 flex flex-col gap-3.5">
        <section
          className="grid grid-cols-1 min-[720px]:grid-cols-2 gap-3.5 flex-none"
          aria-label="Account profiles"
        >
          {snapshot.accounts.map((account) => (
            <AccountCard
              key={account.id}
              account={account}
              busyAction={busyAction}
              onLaunch={handleLaunch}
              onFocus={handleFocus}
              onRestart={handleRestart}
              onTerminate={handleTerminate}
              onClearAuth={handleClearAuth}
              onOpenProfile={handleOpenProfile}
            />
          ))}
        </section>

        <TaskbarArchitecturePanel
          accounts={snapshot.accounts}
          shortcutsReady={snapshot.shortcutsReady}
          logs={logs}
          onRegenerateShortcuts={handleRegenerateShortcuts}
        />
      </main>

      {/* Bottom Slide-Up Utility Drawer + Docked Status Bar */}
      <SharedBrainBanner
        brain={snapshot.brain}
        accounts={snapshot.accounts}
        shortcutsReady={snapshot.shortcutsReady}
        isolateAgentRuntime={snapshot.config.isolateAgentRuntime ?? true}
        drawerMode={drawerMode}
        onToggleDrawer={handleToggleDrawer}
        onOpenSharedStorage={handleOpenSharedStorage}
        onOptimizeSqlite={handleOptimizeSqlite}
        onSyncWorkspaces={handleSyncWorkspaces}
        onRegenerateShortcuts={handleRegenerateShortcuts}
      />

      {/* Precision Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-12 right-4 z-50 flex items-center gap-2.5 px-3.5 py-2.5 rounded-[10px] bg-[#181C24] border border-white/[0.12] shadow-[0_14px_34px_rgba(0,0,0,0.55)] text-xs font-medium text-[#F4F6FA] max-w-[380px]"
        >
          {toast.type === 'error' ? (
            <AlertTriangle className="w-4 h-4 text-[#E05252] shrink-0" strokeWidth={1.75} />
          ) : toast.type === 'warn' ? (
            <AlertTriangle className="w-4 h-4 text-[#D9A05B] shrink-0" strokeWidth={1.75} />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#32C282] shrink-0" strokeWidth={1.75} />
          )}
          <span className="truncate">{toast.message}</span>
        </div>
      )}

      {/* Settings & Paths Modal */}
      <SettingsModal
        config={snapshot.config}
        appVersion={snapshot.appVersion || '1.2.0'}
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onSave={handleSaveConfig}
        onCheckUpdates={handleCheckUpdates}
        onPreviewUpdate={openUpdatePreview}
      />

      {/* GitHub Update Modal (Mandatory or Optional) */}
      <UpdateModal
        update={activeUpdate}
        isPreview={Boolean(previewUpdate)}
        onUpdateNow={handleInstallUpdate}
        onDismiss={handleDismissUpdate}
        onOpenReleasePage={(url) => hubBridge.openExternalUrl(url)}
        onClosePreview={() => setPreviewUpdate(null)}
      />
    </div>
  );
};
