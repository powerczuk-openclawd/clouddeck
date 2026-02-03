# CloudDeck - Product Requirements Document

## Overview
CloudDeck is a premium macOS menu bar application that provides developers with instant access to their Cloudflare infrastructure. It offers real-time status monitoring, quick actions, and beautiful native UI that integrates seamlessly with macOS.

## Vision
*"Your Cloudflare infrastructure, always one click away."*

## Target Users
- Developers managing Cloudflare Workers, Pages, and D1 databases
- DevOps engineers monitoring multiple Cloudflare projects
- Teams needing quick deployment status visibility

---

## Core Features

### 1. Menu Bar Tray Icon
- **Status Indicator**: Color-coded tray icon showing overall health
  - 🟢 Green: All services healthy
  - 🟡 Yellow: Some services degraded
  - 🔴 Red: Critical issues detected
  - ⚪ Gray: Not connected / No API token
- **Click Action**: Opens main dashboard popover
- **Right-click**: Quick actions menu

### 2. Dashboard View
Main window shows a clean overview of all resources:

#### Workers Section
- List of all Workers with status badges
- Quick stats: requests/day, errors, latency
- Last deployment time
- One-click to open in browser

#### Pages Projects
- List of Pages deployments
- Build status (success/failed/building)
- Preview URLs
- Production URL
- Git integration info (branch, commit)

#### D1 Databases
- Database list with size indicators
- Query stats
- Quick query interface (future)

### 3. Detailed Project View
Click any project to see:
- Full deployment history
- Environment variables (masked)
- Logs viewer
- Performance metrics
- Quick actions (redeploy, rollback)

### 4. Empty States
Beautiful, helpful empty states:
- No API token configured → Setup wizard
- No projects found → Links to create first project
- Connection error → Retry with diagnostics

### 5. Settings
- **API Token Management**: Secure keychain storage
- **Theme**: Auto / Light / Dark
- **Refresh Interval**: 30s / 1m / 5m / 15m / Manual
- **Notifications**: Enable/disable alerts
- **Launch at Login**: Toggle
- **Menu Bar Icon Style**: Color / Monochrome

### 6. Notifications
- Deployment completed/failed
- Error rate spikes
- Service degradation alerts

---

## Technical Architecture

### Stack
- **Framework**: Electron 28+
- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS + custom macOS-native styling
- **State**: Zustand
- **API**: Cloudflare API v4
- **Secure Storage**: electron-keytar (Keychain)
- **Build**: electron-builder

### Key Technical Requirements
1. Native macOS tray integration
2. Popover window (not standard window)
3. Vibrancy/blur effects matching macOS aesthetic
4. Secure credential storage in Keychain
5. Background refresh with minimal resource usage
6. Deep linking to Cloudflare dashboard

### Cloudflare API Endpoints Used
```
GET /client/v4/accounts/{account_id}/workers/scripts
GET /client/v4/accounts/{account_id}/workers/scripts/{script_name}
GET /client/v4/accounts/{account_id}/pages/projects
GET /client/v4/accounts/{account_id}/pages/projects/{project_name}/deployments
GET /client/v4/accounts/{account_id}/d1/database
GET /client/v4/user/tokens/verify
```

---

## UI/UX Design Principles

### Visual Design
- **Native Feel**: Match macOS design language
- **Glassy Effects**: Use vibrancy/blur where appropriate
- **Dark Mode First**: Optimized for dark mode, light mode supported
- **Compact but Readable**: Efficient use of space
- **Status at a Glance**: Color coding and icons for quick scanning

### Interactions
- Fast open/close (< 100ms perceived)
- Smooth animations
- Keyboard navigation
- Right-click context menus

### Accessibility
- Full keyboard navigation
- Screen reader support
- High contrast mode support

---

## Project Structure
```
clouddeck/
├── src/
│   ├── main/           # Electron main process
│   │   ├── index.ts
│   │   ├── tray.ts
│   │   ├── window.ts
│   │   └── ipc.ts
│   ├── renderer/       # React frontend
│   │   ├── App.tsx
│   │   ├── components/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── ProjectList.tsx
│   │   │   ├── ProjectCard.tsx
│   │   │   ├── Settings.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   └── StatusBadge.tsx
│   │   ├── hooks/
│   │   ├── stores/
│   │   └── styles/
│   ├── shared/         # Shared types/utils
│   └── preload/        # Preload scripts
├── assets/
│   └── icons/
├── prd/
├── docs/
└── scripts/
```

---

## Implementation Phases

### Phase 1: Foundation (MVP)
- [ ] Electron app skeleton with tray
- [ ] Secure API token input/storage
- [ ] Basic Workers list view
- [ ] Status indicator in tray
- [ ] Light/Dark theme

### Phase 2: Core Features
- [ ] Pages projects support
- [ ] D1 databases support  
- [ ] Project detail views
- [ ] Deployment history
- [ ] Notifications

### Phase 3: Polish
- [ ] Empty states
- [ ] Keyboard shortcuts
- [ ] Launch at login
- [ ] Auto-update mechanism
- [ ] Performance optimization

### Phase 4: App Store
- [ ] Code signing
- [ ] Notarization
- [ ] App Store metadata
- [ ] Privacy policy
- [ ] Support website

---

## Success Metrics
- App launch < 500ms
- Memory usage < 100MB
- CPU usage < 1% when idle
- Refresh latency < 2s
- Crash-free rate > 99.9%

---

## Competitive Analysis
| Feature | CloudDeck | Cloudflare Dashboard | Wrangler CLI |
|---------|-----------|---------------------|--------------|
| Menu bar access | ✅ | ❌ | ❌ |
| Native macOS feel | ✅ | ❌ | ❌ |
| Real-time status | ✅ | ✅ | ❌ |
| Offline indicator | ✅ | ❌ | ❌ |
| Quick actions | ✅ | ✅ | ✅ |
| Multi-account | 🔜 | ✅ | ✅ |

---

## Open Questions
1. Should we support multiple Cloudflare accounts?
2. What level of analytics/metrics to show?
3. Should we include a quick deploy feature?
4. Support for other Cloudflare products (R2, KV, etc.)?

---

*Last Updated: February 2026*
*Version: 1.0.0-draft*
