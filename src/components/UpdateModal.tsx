import React, { useEffect, useMemo } from 'react';
import {
  ArrowRight,
  Download,
  ExternalLink,
  Loader2,
  Lock,
  Sparkles,
  X,
} from 'lucide-react';
import { AppUpdateInfo } from '../types/hub';

interface UpdateModalProps {
  update: AppUpdateInfo | null;
  isPreview?: boolean;
  onUpdateNow: () => void;
  onDismiss?: () => void;
  onOpenReleasePage: (url: string) => void;
  onClosePreview?: () => void;
}

interface ParsedNoteSection {
  title: string | null;
  lines: string[];
}

function parseReleaseNotes(markdown: string): ParsedNoteSection[] {
  const raw = (markdown || '').trim();
  if (!raw) {
    return [
      {
        title: 'Stability & Quota Protection',
        lines: [
          'Includes per-account runtime isolation and automatic orphaned subagent safeguards.',
        ],
      },
    ];
  }

  const lines = raw.split(/\r?\n/);
  const sections: ParsedNoteSection[] = [];
  let current: ParsedNoteSection = { title: null, lines: [] };

  const pushCurrent = () => {
    if (current.title || current.lines.length > 0) {
      sections.push(current);
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('<!--')) continue;

    // Strip [REQUIRED] / [OPTIONAL] control tags from displayed heading
    const cleanLine = line
      .replace(/\[(REQUIRED|MANDATORY|CRITICAL|OPTIONAL)\]/gi, '')
      .trim();
    if (!cleanLine) continue;

    const headingMatch = cleanLine.match(/^#{1,4}\s+(.+)$/);
    const boldHeadingMatch = cleanLine.match(/^\*\*(.+?)\*\*:?$/);

    if (headingMatch) {
      pushCurrent();
      current = { title: headingMatch[1].trim(), lines: [] };
    } else if (boldHeadingMatch) {
      pushCurrent();
      current = { title: boldHeadingMatch[1].trim(), lines: [] };
    } else {
      const cleanedBullet = cleanLine.replace(/^[-*•]\s+/, '').replace(/\*\*(.+?)\*\*/g, '$1');
      current.lines.push(cleanedBullet);
    }
  }
  pushCurrent();
  return sections;
}

export const UpdateModal: React.FC<UpdateModalProps> = ({
  update,
  isPreview = false,
  onUpdateNow,
  onDismiss,
  onOpenReleasePage,
  onClosePreview,
}) => {
  const isOpen = Boolean(update && update.hasUpdate);
  const isMandatory = Boolean(update?.mandatory);
  const canDismiss = !isMandatory || isPreview;

  useEffect(() => {
    if (!isOpen || !canDismiss) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isPreview && onClosePreview) onClosePreview();
        else if (!isMandatory && onDismiss) onDismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, canDismiss, isPreview, isMandatory, onClosePreview, onDismiss]);

  const sections = useMemo(
    () => parseReleaseNotes(update?.releaseNotes ?? ''),
    [update?.releaseNotes]
  );

  if (!isOpen || !update) return null;

  const hasDownloadAsset = Boolean(update.downloadUrl);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && canDismiss) {
          if (isPreview && onClosePreview) onClosePreview();
          else if (!isMandatory && onDismiss) onDismiss();
        }
      }}
    >
      <div className="w-full max-w-[460px] rounded-2xl bg-[#10151f] border border-white/[0.1] shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden">
        {/* Top bar (shown only for preview or optional dismissible update) */}
        {(isPreview || !isMandatory) && (
          <div className="flex items-center justify-between px-5 pt-4 pb-1">
            <span className="text-[11px] font-mono text-zinc-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-sky-400" />
              {isPreview ? 'Update Prompt Preview' : 'Software Update Available'}
            </span>
            <button
              type="button"
              onClick={() => {
                if (isPreview && onClosePreview) onClosePreview();
                else if (onDismiss) onDismiss();
              }}
              className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="p-5 space-y-4">
          {/* Version Comparison Card (matches clean Dark Modal comparison header) */}
          <div className="rounded-xl bg-[#182030] border border-white/[0.07] px-5 py-3.5 flex items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-medium text-zinc-400">
                Installed
              </div>
              <div className="text-xl font-mono font-bold text-white tracking-tight mt-0.5">
                {update.currentVersion}
              </div>
            </div>

            <ArrowRight className="w-4 h-4 text-zinc-500 shrink-0" />

            <div className="text-right">
              <div className="flex items-center justify-end gap-1.5">
                <span className="text-[11px] font-medium text-[#9cb4ef]">
                  Available
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold border ${
                    isMandatory
                      ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                      : 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                  }`}
                >
                  {isMandatory ? 'REQUIRED' : 'OPTIONAL'}
                </span>
              </div>
              <div className="text-xl font-mono font-bold text-[#9cb4ef] tracking-tight mt-0.5">
                {update.latestVersion}
              </div>
            </div>
          </div>

          {/* What's New Scrollable Release Notes */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-zinc-300">
                What&apos;s New
              </span>
              {update.releaseName && (
                <span className="text-[11px] font-mono text-zinc-500 truncate max-w-[240px]">
                  {update.releaseName}
                </span>
              )}
            </div>

            <div className="rounded-xl bg-[#0c1018] border border-white/[0.07] p-4 max-h-60 overflow-y-auto space-y-3.5 text-xs">
              {sections.map((sec, idx) => (
                <div key={idx} className="space-y-1">
                  {sec.title && (
                    <h4 className="font-sans font-semibold text-[13px] text-zinc-100">
                      {sec.title}
                    </h4>
                  )}
                  {sec.lines.map((ln, lIdx) => (
                    <p
                      key={lIdx}
                      className="text-[12px] leading-relaxed text-zinc-300/90"
                    >
                      {ln}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Progress Bar or Error State */}
          {update.downloading && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono text-sky-300">
                <span className="flex items-center gap-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Downloading &amp; installing update...
                </span>
                <span>{update.progressPercent}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-black/50 border border-white/[0.06] overflow-hidden">
                <div
                  className="h-full bg-[#9cb4ef] transition-all duration-200"
                  style={{ width: `${Math.max(4, update.progressPercent)}%` }}
                />
              </div>
            </div>
          )}

          {update.error && (
            <div className="rounded-lg bg-rose-500/10 border border-rose-500/25 px-3 py-2 text-[11px] text-rose-300">
              {update.error}
            </div>
          )}

          {/* Bottom Confirmation Copy */}
          <p className="text-[12px] leading-relaxed text-zinc-300/90">
            {isMandatory
              ? 'This is a mandatory update required before launching accounts. Antigravity Hub will restart automatically once complete — your accounts, tokens, shared chats, and settings stay intact.'
              : 'Ready to update now? Antigravity Hub will restart automatically when complete — your isolated accounts, tokens, shared chats, and settings stay completely intact.'}
          </p>

          {/* Action Footer (matches screenshot prominent Update Now button + optional Later) */}
          <div className="flex items-center justify-between gap-2.5 pt-1">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={update.downloading}
                onClick={() => {
                  if (hasDownloadAsset || isPreview) {
                    onUpdateNow();
                  } else {
                    onOpenReleasePage(update.releaseUrl);
                  }
                }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#9cb4ef] hover:bg-[#b2c6f7] disabled:opacity-60 text-[#0b1019] ring-2 ring-white/80 ring-offset-2 ring-offset-[#10151f] transition-all cursor-pointer shadow-lg"
              >
                {update.downloading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Updating...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    <span>{hasDownloadAsset || isPreview ? 'Update Now' : 'Download on GitHub'}</span>
                  </>
                )}
              </button>

              {!isMandatory && !update.downloading && onDismiss && (
                <button
                  type="button"
                  onClick={onDismiss}
                  className="px-4 py-2.5 rounded-xl text-xs font-medium bg-[#181f2c] hover:bg-[#222b3d] text-zinc-200 border border-white/[0.08] transition-colors cursor-pointer"
                >
                  Later
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              {isMandatory && (
                <span
                  className="inline-flex items-center gap-1 text-[10px] font-mono text-amber-300/90"
                  title="This update cannot be skipped"
                >
                  <Lock className="w-3 h-3" />
                  Required
                </span>
              )}
              <button
                type="button"
                onClick={() => onOpenReleasePage(update.releaseUrl)}
                className="p-2 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.05] transition-colors cursor-pointer"
                title="Open GitHub Release Page"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
