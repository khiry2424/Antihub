import React, { useEffect, useMemo } from 'react';
import {
  ArrowRight,
  Download,
  ExternalLink,
  Loader2,
  Lock,
  ShieldCheck,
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
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && canDismiss) {
          if (isPreview && onClosePreview) onClosePreview();
          else if (!isMandatory && onDismiss) onDismiss();
        }
      }}
    >
      <div className="w-full max-w-[460px] rounded-[16px] bg-[#13161D] border border-white/[0.11] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden">
        {/* Top bar (shown only for preview or optional dismissible update) */}
        {(isPreview || !isMandatory) && (
          <div className="flex items-center justify-between px-5 pt-4 pb-1">
            <span className="text-[11px] font-mono text-[#A6B0C2] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#32C282]" strokeWidth={1.75} />
              {isPreview ? 'Update Prompt Preview' : 'Software Update Available'}
            </span>
            <button
              type="button"
              onClick={() => {
                if (isPreview && onClosePreview) onClosePreview();
                else if (onDismiss) onDismiss();
              }}
              className="carbon-btn carbon-btn-icon !w-7 !h-7"
              title="Close"
              aria-label="Close"
            >
              <X className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          </div>
        )}

        <div className="p-5 space-y-4">
          {/* Version Comparison Card */}
          <div className="rounded-[10px] bg-[#1A1E27] border border-white/[0.08] px-5 py-3.5 flex items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-medium text-[#8E99AD]">
                Installed
              </div>
              <div className="text-xl font-mono font-bold text-[#F4F6FA] tracking-tight mt-0.5 tabular-nums">
                {update.currentVersion}
              </div>
            </div>

            <ArrowRight className="w-4 h-4 text-[#8E99AD] shrink-0" strokeWidth={1.75} />

            <div className="text-right">
              <div className="flex items-center justify-end gap-1.5">
                <span className="text-[11px] font-medium text-[#CBD2DE]">
                  Available
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[9.5px] font-mono font-semibold border ${
                    isMandatory
                      ? 'bg-[#D9A05B]/15 text-[#ECC384] border-[#D9A05B]/35'
                      : 'bg-[#32C282]/15 text-[#84E6B9] border-[#32C282]/35'
                  }`}
                >
                  {isMandatory ? 'REQUIRED' : 'OPTIONAL'}
                </span>
              </div>
              <div className="text-xl font-mono font-bold text-[#84E6B9] tracking-tight mt-0.5 tabular-nums">
                {update.latestVersion}
              </div>
            </div>
          </div>

          {/* What's New Scrollable Release Notes */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#F4F6FA]">
                What&apos;s New
              </span>
              {update.releaseName && (
                <span className="text-[11px] font-mono text-[#8E99AD] truncate max-w-[240px]">
                  {update.releaseName}
                </span>
              )}
            </div>

            <div className="rounded-[10px] bg-[#0E1117] border border-white/[0.07] p-4 max-h-60 overflow-y-auto overscroll-contain space-y-3.5 text-xs">
              {sections.map((sec, idx) => (
                <div key={idx} className="space-y-1">
                  {sec.title && (
                    <h4 className="font-sans font-semibold text-[13px] text-[#F4F6FA]">
                      {sec.title}
                    </h4>
                  )}
                  {sec.lines.map((ln, lIdx) => (
                    <p
                      key={lIdx}
                      className="text-[12px] leading-relaxed text-[#CBD2DE]"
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
              <div className="flex items-center justify-between text-[11px] font-mono text-[#CBD2DE] tabular-nums">
                <span className="flex items-center gap-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#32C282]" />
                  Downloading &amp; installing update...
                </span>
                <span>{update.progressPercent}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#0E1117] border border-white/[0.07] overflow-hidden">
                <div
                  className="h-full bg-[#32C282] transition-all duration-200"
                  style={{ width: `${Math.max(4, update.progressPercent)}%` }}
                />
              </div>
            </div>
          )}

          {update.error && (
            <div className="rounded-lg bg-[#E05252]/15 border border-[#E05252]/35 px-3 py-2 text-[11px] text-[#F9B7B7]">
              {update.error}
            </div>
          )}

          {/* Bottom Confirmation Copy */}
          <p className="text-[12px] leading-relaxed text-[#A6B0C2]">
            {isMandatory
              ? 'This is a mandatory update required before launching accounts. Antigravity Hub will restart automatically once complete — your accounts, tokens, shared chats, and settings stay intact.'
              : 'Ready to update now? Antigravity Hub will restart automatically when complete — your isolated accounts, tokens, shared chats, and settings stay completely intact.'}
          </p>

          {/* Action Footer */}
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
                className="carbon-btn carbon-btn-primary !h-9 px-4"
              >
                {update.downloading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Updating...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>{hasDownloadAsset || isPreview ? 'Update Now' : 'Download on GitHub'}</span>
                  </>
                )}
              </button>

              {!isMandatory && !update.downloading && onDismiss && (
                <button
                  type="button"
                  onClick={onDismiss}
                  className="carbon-btn !h-9 px-4"
                >
                  Later
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              {isMandatory && (
                <span
                  className="inline-flex items-center gap-1 text-[10.5px] font-mono text-[#ECC384]"
                  title="This update cannot be skipped"
                >
                  <Lock className="w-3 h-3" strokeWidth={1.75} />
                  Required
                </span>
              )}
              <button
                type="button"
                onClick={() => onOpenReleasePage(update.releaseUrl)}
                className="carbon-btn carbon-btn-icon"
                title="Open GitHub Release Page"
                aria-label="Open GitHub Release Page"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#A6B0C2]" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
