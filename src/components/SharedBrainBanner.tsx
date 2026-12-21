import React from 'react';
import {
  Database,
  FolderOpen,
  Layers,
  RefreshCw,
  Shield,
} from 'lucide-react';
import { AccountInstance, SharedBrainTelemetry } from '../types/hub';

export type BottomDrawerMode = 'brain' | 'aumid' | null;

interface SharedBrainBannerProps {
  brain: SharedBrainTelemetry;
  accounts: AccountInstance[];
  shortcutsReady: boolean;
  isolateAgentRuntime?: boolean;
  drawerMode: BottomDrawerMode;
  onToggleDrawer: (mode: Exclude<BottomDrawerMode, null>) => void;
  onOpenSharedStorage: () => void;
  onOptimizeSqlite: () => void;
  onSyncWorkspaces: () => void;
  onRegenerateShortcuts: () => void;
}

export const SharedBrainBanner: React.FC<SharedBrainBannerProps> = React.memo(
  ({
    brain,
    accounts,
    shortcutsReady,
    isolateAgentRuntime = true,
    drawerMode,
    onToggleDrawer,
    onOpenSharedStorage,
    onOptimizeSqlite,
    onSyncWorkspaces,
    onRegenerateShortcuts,
  }) => {
    return (
      <>
        {/* Smooth Slide-Up Utility Drawer (Apple drawer curve) */}
        <div
          className={`carbon-drawer ${drawerMode ? 'open' : ''}`}
          aria-live="polite"
        >
          {drawerMode === 'brain' && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-[13px] font-semibold text-[#F4F6FA]">
                    Shared Brain &amp; Subagent Guard
                  </h2>
                  <p
                    className="font-mono text-[11px] text-[#8E99AD] mt-0.5 truncate"
                    title={brain.appDataDir}
                  >
                    {brain.appDataDir}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onSyncWorkspaces}
                    className="carbon-btn !h-7 text-[11.5px]"
                  >
                    <RefreshCw className="w-3 h-3" strokeWidth={1.75} />
                    <span>Sync</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOptimizeSqlite}
                    className="carbon-btn !h-7 text-[11.5px]"
                  >
                    <Database className="w-3 h-3" strokeWidth={1.75} />
                    <span>Verify WAL</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenSharedStorage}
                    className="carbon-btn !h-7 text-[11.5px]"
                  >
                    <FolderOpen className="w-3 h-3" strokeWidth={1.75} />
                    <span>Open Folder</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-xs text-[#A6B0C2] tabular-nums">
                <span>
                  Conversations:{' '}
                  <strong className="text-[#F4F6FA]">
                    {brain.conversationCount.toLocaleString()}
                  </strong>
                </span>
                <span>
                  Brain Contexts:{' '}
                  <strong className="text-[#F4F6FA]">
                    {brain.brainFolderCount.toLocaleString()}
                  </strong>
                </span>
                <span>
                  SQLite Size:{' '}
                  <strong className="text-[#F4F6FA]">
                    {brain.dbSizeMb.toFixed(2)} MB
                  </strong>
                </span>
                <span className="text-[#84E6B9]">
                  {isolateAgentRuntime
                    ? 'Subagent Guard: Active'
                    : 'Subagent Guard: Off'}
                </span>
              </div>
            </div>
          )}

          {drawerMode === 'aumid' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[13px] font-semibold text-[#F4F6FA]">
                  Taskbar AUMID Separation &amp; Shortcuts
                </h2>
                <button
                  type="button"
                  onClick={onRegenerateShortcuts}
                  className="carbon-btn !h-7 text-[11.5px]"
                >
                  Rebuild Shortcuts
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11.5px]">
                {accounts.map((acc) => (
                  <div
                    key={acc.id}
                    className="px-2.5 py-2 rounded-lg bg-[#0E1117] border border-[rgba(235,242,255,0.07)]"
                  >
                    <div className="flex items-center justify-between gap-1 font-semibold text-[#F4F6FA]">
                      <span className="truncate">
                        #{acc.id} {acc.label}
                      </span>
                      <span className="text-[#84E6B9] font-medium shrink-0">
                        {shortcutsReady ? 'Unstacked' : 'Ready'}
                      </span>
                    </div>
                    <div className="font-mono text-[10.5px] text-[#8E99AD] mt-0.5 truncate">
                      {acc.aumid}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Docked Bottom Utility Status Bar */}
        <footer className="carbon-statusbar">
          <div className="flex items-center gap-3 min-w-0 tabular-nums">
            <span
              className={`inline-flex items-center gap-1.5 whitespace-nowrap font-medium ${
                isolateAgentRuntime ? 'text-[#84E6B9]' : 'text-[#ECC384]'
              }`}
            >
              <Shield className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
              <span>
                {isolateAgentRuntime ? 'Subagent Guard' : 'Guard Off'}
              </span>
            </span>

            <span className="carbon-sep" aria-hidden="true" />

            <span className="inline-flex items-center gap-1.5 font-mono text-[11.5px] text-[#A6B0C2] truncate">
              <Database className="w-3.5 h-3.5 shrink-0 text-[#8E99AD]" strokeWidth={1.75} />
              <span className="truncate">
                {brain.conversationCount.toLocaleString()} chats ·{' '}
                {brain.brainFolderCount.toLocaleString()} contexts ·{' '}
                {brain.dbSizeMb.toFixed(2)} MB{' '}
                {brain.isLocked ? 'Busy' : 'WAL'}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onSyncWorkspaces}
              className="carbon-sb-btn"
              title="Synchronize settings, workspaces, and hard-linked plugins across all accounts"
            >
              <RefreshCw className="w-3 h-3 shrink-0" strokeWidth={1.75} />
              <span>Sync</span>
            </button>

            <button
              type="button"
              onClick={onOptimizeSqlite}
              className="carbon-sb-btn"
              title="Verify SQLite WAL journal integrity"
            >
              <Database className="w-3 h-3 shrink-0" strokeWidth={1.75} />
              <span className="hidden sm:inline">Verify WAL</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleDrawer('brain')}
              aria-expanded={drawerMode === 'brain'}
              className="carbon-sb-btn"
              title="Inspect shared storage details"
            >
              <FolderOpen className="w-3 h-3 shrink-0" strokeWidth={1.75} />
              <span>Storage</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleDrawer('aumid')}
              aria-expanded={drawerMode === 'aumid'}
              className="carbon-sb-btn"
              title="Inspect Windows Taskbar AUMID shortcuts"
            >
              <Layers className="w-3 h-3 shrink-0" strokeWidth={1.75} />
              <span>AUMID</span>
            </button>
          </div>
        </footer>
      </>
    );
  }
);
