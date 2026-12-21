# Antigravity Multi-Account Hub (Antihub)

[![Platform: Windows 10 / 11](https://img.shields.io/badge/Platform-Windows%2010%20%2F%2011-0078D6?logo=windows)](https://microsoft.com/windows)
[![Framework: .NET 10 / Win32 Shell](https://img.shields.io/badge/.NET-10.0-512BD4?logo=dotnet)](https://dotnet.microsoft.com/)
[![Frontend: React 19 + Vite + Tailwind](https://img.shields.io/badge/UI-React%2019%20%2B%20Tailwind-38B2AC?logo=react)](https://react.dev/)

A Windows desktop launcher and workspace manager for **Google Antigravity** that lets you organize and run up to **4 separate Google profiles** (Personal, Work, Secondary, Sandbox) side-by-side without logging out, while keeping your conversation history, agent brain, skills, and custom themes synchronized across profiles.

![Antigravity Multi-Account Hub Dashboard](assets/screenshots/hub-dashboard.png)

## Why Antihub?

Normally, managing multiple Google accounts (such as personal, work, enterprise, and sandbox environments) in Antigravity means signing out or fighting Windows taskbar grouping and duplicate tray icons. Antihub solves this at the OS level:

- **Isolated Authentication & Runtime (`--user-data-dir`):** Accounts 1–4 each get their own isolated profile under `%APPDATA%\Antigravity-Profiles\Account1..4`, keeping OAuth tokens, cookies, and agent daemon runtimes completely separate with an automatic orphaned-subagent guard.
- **Shared Brain, Chats & Custom Themes:** Synchronizes `%USERPROFILE%\.gemini\antigravity` (including live SQLite WAL `conversation_summaries.db`) across profiles and hard-links `.gemini\config\plugins` so custom theme plugins and wallpapers work identically in every profile.
- **Compact Frosted Carbon Dashboard:** Adaptive `2×2` grid engineered for both windowed and full-screen desktop workflows, complete with instant `1`–`4` keyboard quick-launch/focus shortcuts, live CPU/RAM telemetry, and a slide-up Storage & AUMID drawer.
- **Separate Windows Taskbar Icons:** Generates distinct `System.AppUserModel.ID` shortcuts (`Antigravity.Account.1` through `Antigravity.Account.4`) with custom numbered icons and stamps active window handles (`HWND`) so Windows never stacks them together.
- **Single System Tray Menu & Auto-Updater:** Sits in your Windows notification tray with live status and Focus/Launch/Kill/Restart controls, hides duplicate Antigravity tray icons, and checks GitHub Releases for one-click in-app updates.

<p align="center">
  <img src="assets/screenshots/antihub-tray-menu.png" alt="Antihub System Tray Menu" width="360" />
</p>

## Quick Start

If you downloaded a prebuilt release, make sure **.NET 10 Desktop Runtime (x64)** is installed on Windows:

1. Extract `Antihub.zip` to a folder of your choice.
2. Run **`Setup-Shortcuts.bat`** once to create the 4 isolated profile folders, icons, and Start Menu / Taskbar shortcuts.
3. Run **`Run-AntigravityHub.bat`** to open the Hub dashboard (or manage accounts directly from the system tray icon).

> **Disclaimer:** Antihub is an independent, unofficial community launcher and profile manager. It does not modify Antigravity binaries, bypass authentication, or interact with Google servers. Users are solely responsible for complying with Google and Antigravity's Terms of Service.
