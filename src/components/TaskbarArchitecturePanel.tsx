import React from 'react';
import { AccountInstance, HubEventLog } from '../types/hub';

interface TaskbarArchitecturePanelProps {
  accounts: AccountInstance[];
  shortcutsReady: boolean;
  logs: HubEventLog[];
  onRegenerateShortcuts: () => void;
}

export const TaskbarArchitecturePanel: React.FC<TaskbarArchitecturePanelProps> =
  React.memo(({ accounts, shortcutsReady, logs, onRegenerateShortcuts }) => {
    return (
      <>
        {/* Windowed Compact Activity Feed (visible cleanly in Windowed mode) */}
        <section className="carbon-lower-win" aria-label="Process stream">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[13px] font-semibold tracking-[-0.01em] text-[#F4F6FA]">
              Process &amp; Concurrency Stream
            </h2>
            <span className="font-mono text-[11px] text-[#8E99AD]">
              Win32 Live Monitor
            </span>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-1 font-mono text-[11px] leading-relaxed text-[#CBD2DE] tabular-nums">
            {logs.length === 0 ? (
              <div className="text-[#8E99AD] py-3 text-center">
                Monitoring Antigravity instances and SQLite WAL...
              </div>
            ) : (
              logs.slice(0, 6).map((entry) => {
                const srcColor =
                  entry.level === 'error'
                    ? 'text-[#F9B7B7]'
                    : entry.level === 'warn'
                      ? 'text-[#ECC384]'
                      : 'text-[#84E6B9]';
                return (
                  <div
                    key={entry.id}
                    className="grid grid-cols-[78px_82px_minmax(0,1fr)] gap-2"
                  >
                    <span className="text-[#8E99AD] truncate">{entry.timestamp}</span>
                    <span className={`font-medium truncate ${srcColor}`}>
                      {entry.source}
                    </span>
                    <span className="truncate" title={entry.message}>
                      {entry.message}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Full-Screen 2-Column Lower Architecture (AUMID Matrix + Live Event Stream) */}
        <section
          className="carbon-lower-fs"
          aria-label="System architecture and process stream"
        >
          {/* Left: AUMID & Profile Separation Matrix */}
          <div className="carbon-panel flex flex-col gap-3 min-h-0">
            <div className="flex items-center justify-between gap-2.5">
              <div>
                <h2 className="text-[13.5px] font-semibold tracking-[-0.01em] text-[#F4F6FA]">
                  Taskbar AUMID Separation &amp; Profile Matrix
                </h2>
                <p className="text-[11.5px] text-[#8E99AD] mt-0.5">
                  Independent Windows taskbar tiles · Isolated OAuth tokens · Hard-linked plugins
                </p>
              </div>
              <button
                type="button"
                onClick={onRegenerateShortcuts}
                className="carbon-btn shrink-0"
              >
                Rebuild Shortcuts
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[rgba(235,242,255,0.07)] text-[#8E99AD] text-[11px] font-medium text-left">
                    <th className="pb-2 pr-3 font-medium">Account</th>
                    <th className="pb-2 pr-3 font-medium">Windows AUMID</th>
                    <th className="pb-2 pr-3 font-medium">Profile Directory</th>
                    <th className="pb-2 text-right font-medium">Tile State</th>
                  </tr>
                </thead>
                <tbody className="font-mono text-xs">
                  {accounts.map((acc) => (
                    <tr
                      key={acc.id}
                      className="border-b border-[rgba(235,242,255,0.07)] last:border-b-0"
                    >
                      <td className="py-2 pr-3 font-sans font-semibold text-[#F4F6FA]">
                        #{acc.id} {acc.label}
                      </td>
                      <td className="py-2 pr-3 text-[#A6B0C2]">{acc.aumid}</td>
                      <td className="py-2 pr-3 text-[#8E99AD]">
                        ...\Account{acc.id}
                      </td>
                      <td className="py-2 text-right text-[#84E6B9]">
                        {shortcutsReady ? 'Unstacked' : 'Ready'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right: Live Win32 Process & Concurrency Stream */}
          <div className="carbon-panel flex flex-col gap-3 min-h-0">
            <div className="flex items-center justify-between gap-2.5">
              <div>
                <h2 className="text-[13.5px] font-semibold tracking-[-0.01em] text-[#F4F6FA]">
                  Process &amp; Concurrency Stream
                </h2>
                <p className="text-[11.5px] text-[#8E99AD] mt-0.5">
                  Live Win32 HWND stamping, subagent guard, and SQLite WAL status
                </p>
              </div>
              <span className="font-mono text-[11px] text-[#8E99AD] shrink-0">
                Win32 Live Monitor
              </span>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-1.5 font-mono text-[11.5px] leading-relaxed text-[#CBD2DE] tabular-nums pr-1">
              {logs.length === 0 ? (
                <div className="text-[#8E99AD] py-6 text-center text-xs">
                  Monitoring Antigravity instances and SQLite locks...
                </div>
              ) : (
                logs.map((entry) => {
                  const srcColor =
                    entry.level === 'error'
                      ? 'text-[#F9B7B7]'
                      : entry.level === 'warn'
                        ? 'text-[#ECC384]'
                        : 'text-[#84E6B9]';
                  return (
                    <div
                      key={entry.id}
                      className="grid grid-cols-[78px_84px_minmax(0,1fr)] gap-2"
                    >
                      <span className="text-[#8E99AD] truncate">
                        {entry.timestamp}
                      </span>
                      <span className={`font-medium truncate ${srcColor}`}>
                        {entry.source}
                      </span>
                      <span className="break-words">{entry.message}</span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>
      </>
    );
  });
