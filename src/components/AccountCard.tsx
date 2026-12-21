import React from 'react';
import {
  Play,
  Crosshair,
  RotateCw,
  KeyRound,
  Square,
  FolderOpen,
} from 'lucide-react';
import { AccountInstance } from '../types/hub';

interface AccountCardProps {
  account: AccountInstance;
  busyAction: string | null;
  onLaunch: (id: number) => void;
  onFocus: (id: number) => void;
  onRestart: (id: number) => void;
  onTerminate: (id: number) => void;
  onClearAuth: (id: number) => void;
  onOpenProfile: (id: number) => void;
}

function formatUptime(seconds: number): string {
  if (!seconds || seconds <= 0) return 'Offline';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  if (hrs > 0) return `${hrs}h ${mins}m ${secs}s`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

function formatMemory(mb: number): string {
  if (!mb || mb <= 0) return '0 MB';
  if (mb >= 10000) return `${(mb / 1024).toFixed(1)} GB`;
  return `${Math.round(mb).toLocaleString()} MB`;
}

function toSentenceRole(badgeText: string): string {
  if (!badgeText) return '';
  const lower = badgeText.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

export const AccountCard: React.FC<AccountCardProps> = React.memo(
  ({
    account,
    busyAction,
    onLaunch,
    onFocus,
    onRestart,
    onTerminate,
    onClearAuth,
    onOpenProfile,
  }) => {
    const isRunning = account.status === 'running';
    const isBusy = busyAction !== null;
    const cpuWidth = isRunning
      ? Math.min(100, Math.max(10, Math.round(account.cpuPercent * 5)))
      : 0;
    const ramWidth = isRunning
      ? Math.min(100, Math.max(10, Math.round((account.memoryMb / 3072) * 100)))
      : 0;

    const emailDisplay = account.authInitialized
      ? account.userEmail || 'Signed in (token active)'
      : 'Not signed in — click Launch to log in';

    return (
      <article
        className={`carbon-tile ${isRunning ? 'carbon-tile-running' : ''}`}
      >
        {/* Top Row: Keycap Identity + Semantic Status */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="carbon-keycap"
              title={`Press ${account.id} to ${isRunning ? 'focus' : 'launch'} Account ${account.id}`}
            >
              {account.id}
            </span>
            <div className="min-w-0">
              <div className="flex items-baseline gap-2 min-w-0">
                <h2 className="text-[15.5px] font-semibold tracking-[-0.015em] text-[#F4F6FA] leading-tight truncate">
                  {account.label}
                </h2>
                <span className="text-xs font-medium text-[#8E99AD] shrink-0">
                  {toSentenceRole(account.badgeText)}
                </span>
              </div>
              <p
                className="font-mono text-[11.5px] text-[#A6B0C2] mt-0.5 truncate"
                title={emailDisplay}
              >
                {emailDisplay}
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 pt-0.5 ${
              isRunning ? 'text-[#84E6B9]' : 'text-[#8E99AD]'
            }`}
          >
            <span
              className={`w-[7px] h-[7px] rounded-full ${
                isRunning
                  ? 'bg-[#32C282] shadow-[0_0_0_3px_rgba(50,194,130,0.14)]'
                  : 'bg-[#4E5665]'
              }`}
            />
            <span className="tabular-nums">
              {isRunning
                ? `Running · ${formatUptime(account.uptimeSeconds)}`
                : 'Stopped'}
            </span>
          </span>
        </div>

        {/* Recessed Hardware Telemetry Gauge Strip */}
        <div className="carbon-telemetry">
          <div className="flex flex-col gap-1.5 min-w-0">
            <div className="flex items-baseline justify-between gap-1.5 font-mono text-[11px]">
              <span className="text-[#8E99AD]">CPU</span>
              <span className="text-[#F4F6FA] font-semibold">
                {account.cpuPercent.toFixed(1)}%
              </span>
            </div>
            <div className="carbon-track">
              <div
                className="carbon-fill-cpu"
                style={{ width: `${cpuWidth}%` }}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5 min-w-0">
            <div className="flex items-baseline justify-between gap-1.5 font-mono text-[11px]">
              <span className="text-[#8E99AD]">RAM</span>
              <span className="text-[#F4F6FA] font-semibold">
                {formatMemory(account.memoryMb)}
              </span>
            </div>
            <div className="carbon-track">
              <div
                className="carbon-fill-ram"
                style={{ width: `${ramWidth}%` }}
              />
            </div>
          </div>

          <div className="pl-3 border-l border-[rgba(235,242,255,0.07)] flex flex-col items-end gap-0.5 font-mono text-[11px] whitespace-nowrap">
            <span className="text-[#F4F6FA] font-medium">
              {isRunning && account.pid
                ? `PID ${account.pid}`
                : 'Idle'}
            </span>
            <span
              className="text-[#8E99AD] max-w-[148px] truncate"
              title={account.lastWorkspace || account.profileDir}
            >
              {account.lastWorkspace || `...\\Account${account.id}`}
            </span>
          </div>
        </div>

        {/* Action Row + Unified Segmented Recessed Utility Dock */}
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            {isRunning ? (
              <>
                <button
                  type="button"
                  onClick={() => onFocus(account.id)}
                  disabled={isBusy}
                  className="carbon-btn carbon-btn-primary"
                >
                  <Crosshair className="w-3.5 h-3.5 shrink-0" strokeWidth={1.9} />
                  <span>Focus Window</span>
                </button>
                <button
                  type="button"
                  onClick={() => onTerminate(account.id)}
                  disabled={isBusy}
                  className="carbon-btn carbon-btn-danger"
                >
                  <Square
                    className="w-2.5 h-2.5 shrink-0 fill-current"
                    strokeWidth={1.75}
                  />
                  <span>Kill</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => onLaunch(account.id)}
                disabled={isBusy}
                className="carbon-btn"
              >
                <Play
                  className="ico-play w-3 h-3 shrink-0 fill-current"
                  strokeWidth={1.75}
                />
                <span>Launch Account {account.id}</span>
              </button>
            )}
          </div>

          <div
            className="carbon-seg-dock"
            role="group"
            aria-label={`Account ${account.id} utilities`}
          >
            <button
              type="button"
              onClick={() => onRestart(account.id)}
              disabled={isBusy}
              className="carbon-seg-btn"
              aria-label={`Restart Account ${account.id}`}
              title="Restart Account"
            >
              <RotateCw className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
            <span className="w-px h-3.5 bg-[rgba(235,242,255,0.07)]" aria-hidden="true" />
            <button
              type="button"
              onClick={() => onOpenProfile(account.id)}
              disabled={isBusy}
              className="carbon-seg-btn"
              aria-label={`Open profile folder for Account ${account.id}`}
              title="Open Profile Folder"
            >
              <FolderOpen className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
            <span className="w-px h-3.5 bg-[rgba(235,242,255,0.07)]" aria-hidden="true" />
            <button
              type="button"
              onClick={() => onClearAuth(account.id)}
              disabled={isBusy}
              className="carbon-seg-btn"
              aria-label={`Reset auth cache for Account ${account.id}`}
              title="Reset OAuth Cache"
            >
              <KeyRound className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </article>
    );
  }
);
