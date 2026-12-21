export type AccountStatus = 'running' | 'stopped' | 'starting' | 'stopping';

export interface AccountInstance {
  id: number; // 1 | 2 | 3 | 4
  label: string; // e.g., "Personal", "Work", "Secondary", "Sandbox"
  badgeText: string; // e.g., "PRIMARY", "ENTERPRISE", "RESEARCH", "EXTRA"
  accentColor: 'cyan' | 'violet' | 'amber' | 'rose';
  aumid: string; // "Antigravity.Account.1" .. "Antigravity.Account.4"
  profileDir: string; // "%APPDATA%\\Antigravity-Profiles\\Account1"
  shortcutPath: string; // "%APPDATA%\\Antigravity-Profiles\\Shortcuts\\Antigravity - Account 1.lnk"
  iconPath: string;
  status: AccountStatus;
  pid: number | null;
  processCount: number;
  cpuPercent: number;
  memoryMb: number;
  uptimeSeconds: number;
  windowTitle: string;
  hwnd: number | null;
  aumidStamped: boolean;
  authInitialized: boolean;
  userEmail: string | null;
  profileSizeMb: number;
  lastWorkspace: string;
}

export interface SharedBrainTelemetry {
  appDataDir: string; // "%USERPROFILE%\\.gemini\\antigravity"
  dbPath: string; // "%USERPROFILE%\\.gemini\\antigravity\\conversation_summaries.db"
  dbExists: boolean;
  dbSizeMb: number;
  walModeActive: boolean;
  walSizeKb: number;
  isLocked: boolean;
  lockHolderPid: number | null;
  conversationCount: number;
  brainFolderCount: number;
  lastModifiedIso: string;
}

export interface HubConfig {
  antigravityExePath: string;
  sharedAppDataDir: string;
  profilesRootDir: string;
  defaultWorkspaceDir: string;
  syncUserSettings: boolean;
  syncKeybindings: boolean;
  syncSnippets: boolean;
  isolateAgentRuntime: boolean;
  autoStampWindowAumid: boolean;
  hideChildTrayIcons: boolean;
  minimizeToTrayOnClose: boolean;
  pollIntervalMs: number;
  accounts: {
    id: number;
    label: string;
    badgeText: string;
    accentColor: 'cyan' | 'violet' | 'amber' | 'rose';
    defaultWorkspace: string;
  }[];
}

export interface HubEventLog {
  id: string;
  timestamp: string;
  level: 'info' | 'success' | 'warn' | 'error';
  source: string;
  message: string;
}

export interface AppUpdateInfo {
  hasUpdate: boolean;
  currentVersion: string;
  latestVersion: string;
  releaseName: string;
  releaseNotes: string;
  releaseUrl: string;
  downloadUrl: string | null;
  publishedAtIso: string;
  mandatory: boolean;
  checking: boolean;
  downloading: boolean;
  progressPercent: number;
  error: string | null;
}

export interface HubStateSnapshot {
  appVersion: string;
  accounts: AccountInstance[];
  brain: SharedBrainTelemetry;
  config: HubConfig;
  updateInfo: AppUpdateInfo;
  shortcutsReady: boolean;
  exeExists: boolean;
  totalCpuPercent: number;
  totalMemoryMb: number;
  timestamp: string;
}
