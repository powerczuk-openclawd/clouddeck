# CloudDeck - Technical Specification

## Technology Stack

### Core
- **Electron**: 28.0+ (Chromium 120+, Node 20+)
- **React**: 18.2+
- **TypeScript**: 5.3+
- **Vite**: 5.0+ (for fast dev experience)
- **Tailwind CSS**: 3.4+

### State Management
- **Zustand**: 4.4+ (simple, fast, TypeScript-first)

### API & Networking
- **ky**: Modern fetch wrapper (smaller than axios)
- **Cloudflare API v4**: REST API

### Security
- **electron-keytar**: Native keychain integration
- **Context Isolation**: Enabled
- **Node Integration**: Disabled in renderer

### Build & Distribution
- **electron-builder**: 24+
- **electron-notarize**: For macOS notarization
- **electron-updater**: Auto-updates

---

## Architecture

### Process Model
```
┌─────────────────────────────────────────────────────┐
│                    Main Process                      │
│  ┌─────────┐  ┌──────────┐  ┌──────────────────┐   │
│  │  Tray   │  │  Window  │  │  Background      │   │
│  │ Manager │  │  Manager │  │  Refresh Service │   │
│  └─────────┘  └──────────┘  └──────────────────┘   │
│         │           │               │               │
│         └───────────┼───────────────┘               │
│                     │ IPC                           │
├─────────────────────┼───────────────────────────────┤
│              Preload Script                         │
│         (Secure context bridge)                     │
├─────────────────────┼───────────────────────────────┤
│              Renderer Process                       │
│  ┌──────────────────┴────────────────────────┐     │
│  │               React App                    │     │
│  │  ┌────────┐  ┌────────┐  ┌────────────┐  │     │
│  │  │ Views  │  │ Stores │  │ Components │  │     │
│  │  └────────┘  └────────┘  └────────────┘  │     │
│  └───────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────┘
```

### IPC Channels
```typescript
// Main -> Renderer
'cloudflare:data-updated'     // New data available
'cloudflare:error'            // API error occurred
'app:theme-changed'           // System theme changed

// Renderer -> Main
'cloudflare:fetch'            // Request data refresh
'cloudflare:get-token'        // Get stored token
'cloudflare:set-token'        // Store new token
'cloudflare:delete-token'     // Remove token
'app:open-external'           // Open URL in browser
'app:get-settings'            // Load settings
'app:save-settings'           // Save settings
'app:quit'                    // Quit application
```

---

## Data Models

### CloudflareWorker
```typescript
interface CloudflareWorker {
  id: string;
  name: string;
  created_on: string;
  modified_on: string;
  routes: WorkerRoute[];
  environment: 'production' | 'staging';
  usage_model: 'bundled' | 'unbound';
  // Computed/fetched separately
  analytics?: WorkerAnalytics;
}

interface WorkerAnalytics {
  requests: number;
  errors: number;
  cpuTime: number;
  duration: number;
}
```

### CloudflarePages
```typescript
interface CloudflarePagesProject {
  id: string;
  name: string;
  subdomain: string;
  domains: string[];
  created_on: string;
  production_branch: string;
  latest_deployment?: PagesDeployment;
  source?: {
    type: 'github' | 'gitlab';
    config: {
      repo_name: string;
      production_branch: string;
    };
  };
}

interface PagesDeployment {
  id: string;
  short_id: string;
  project_name: string;
  environment: 'production' | 'preview';
  url: string;
  created_on: string;
  modified_on: string;
  latest_stage: DeploymentStage;
  deployment_trigger: {
    type: 'ad_hoc' | 'github' | 'gitlab';
    metadata?: {
      branch: string;
      commit_hash: string;
      commit_message: string;
    };
  };
}

interface DeploymentStage {
  name: 'queued' | 'initialize' | 'clone_repo' | 'build' | 'deploy';
  status: 'idle' | 'active' | 'success' | 'failure';
  started_on?: string;
  ended_on?: string;
}
```

### D1Database
```typescript
interface CloudflareD1Database {
  uuid: string;
  name: string;
  version: string;
  num_tables: number;
  file_size: number;
  created_at: string;
}
```

### App State
```typescript
interface AppState {
  // Connection
  isConnected: boolean;
  accountId: string | null;
  
  // Data
  workers: CloudflareWorker[];
  pages: CloudflarePagesProject[];
  databases: CloudflareD1Database[];
  
  // UI State
  selectedProject: string | null;
  view: 'dashboard' | 'workers' | 'pages' | 'd1' | 'settings';
  isLoading: boolean;
  error: string | null;
  
  // Settings
  settings: AppSettings;
}

interface AppSettings {
  theme: 'system' | 'light' | 'dark';
  refreshInterval: 30 | 60 | 300 | 900 | 0; // seconds, 0 = manual
  launchAtLogin: boolean;
  notifications: boolean;
  iconStyle: 'color' | 'monochrome';
}
```

---

## API Service

### CloudflareService
```typescript
class CloudflareService {
  private baseUrl = 'https://api.cloudflare.com/client/v4';
  private token: string;
  private accountId: string;
  
  async verifyToken(): Promise<boolean>;
  async getAccountId(): Promise<string>;
  
  // Workers
  async listWorkers(): Promise<CloudflareWorker[]>;
  async getWorker(name: string): Promise<CloudflareWorker>;
  async getWorkerAnalytics(name: string): Promise<WorkerAnalytics>;
  
  // Pages
  async listPagesProjects(): Promise<CloudflarePagesProject[]>;
  async getProject(name: string): Promise<CloudflarePagesProject>;
  async listDeployments(project: string): Promise<PagesDeployment[]>;
  
  // D1
  async listDatabases(): Promise<CloudflareD1Database[]>;
}
```

### Error Handling
```typescript
class CloudflareApiError extends Error {
  constructor(
    message: string,
    public code: number,
    public errors: { code: number; message: string }[]
  ) {
    super(message);
  }
}

// Retry logic with exponential backoff
const retryConfig = {
  retries: 3,
  retryDelay: (attempt: number) => Math.min(1000 * 2 ** attempt, 30000),
  retryOn: [408, 429, 500, 502, 503, 504],
};
```

---

## Security Considerations

### Token Storage
- Store API token in macOS Keychain via `electron-keytar`
- Never log or expose token in renderer
- Token only accessible through IPC from main process

### Context Isolation
```javascript
// main process
const win = new BrowserWindow({
  webPreferences: {
    contextIsolation: true,
    nodeIntegration: false,
    sandbox: true,
    preload: path.join(__dirname, 'preload.js'),
  },
});
```

### Content Security Policy
```html
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; 
               script-src 'self'; 
               style-src 'self' 'unsafe-inline';
               img-src 'self' data: https:;
               connect-src 'self' https://api.cloudflare.com;">
```

---

## Performance Targets

| Metric | Target | Measurement |
|--------|--------|-------------|
| Cold start | < 1s | Time to tray icon visible |
| Window open | < 100ms | Click to visible |
| Memory idle | < 80MB | After 5min idle |
| Memory active | < 150MB | During use |
| CPU idle | < 0.5% | When minimized |
| Refresh API call | < 2s | Full data refresh |

### Optimization Strategies
1. **Lazy loading**: Only fetch detailed data when needed
2. **Caching**: Cache API responses with TTL
3. **Debouncing**: Debounce rapid UI interactions
4. **Virtual lists**: For long project lists
5. **Icon preloading**: Load all tray icons on startup

---

## Testing Strategy

### Unit Tests (Vitest)
- Store logic
- API service (with mocked responses)
- Utility functions

### Integration Tests (Playwright)
- IPC communication
- Window management
- Tray interactions

### E2E Tests (Playwright)
- Full user flows
- Token setup flow
- Project navigation

### Manual Testing
- Theme switching (system/light/dark)
- Multiple accounts
- Network failure scenarios
- Long project lists

---

## Distribution

### macOS Requirements
- **Target**: macOS 12.0+ (Monterey)
- **Architecture**: Universal (x64 + arm64)
- **Code Signing**: Apple Developer ID
- **Notarization**: Required for Gatekeeper
- **App Sandbox**: Enabled

### Auto-Update
- Use GitHub Releases as update source
- Differential updates when possible
- User consent before installing

### App Store Considerations
- Sandbox compliance
- Privacy manifest (PrivacyInfo.xcprivacy)
- Network usage declaration
- Data handling declaration

---

## File Structure (Detailed)
```
clouddeck/
├── src/
│   ├── main/
│   │   ├── index.ts              # Entry point
│   │   ├── tray.ts               # Tray management
│   │   ├── window.ts             # Window management
│   │   ├── ipc.ts                # IPC handlers
│   │   ├── store.ts              # Electron-store for settings
│   │   ├── keychain.ts           # Keytar wrapper
│   │   ├── updater.ts            # Auto-update logic
│   │   └── services/
│   │       └── cloudflare.ts     # API service
│   │
│   ├── preload/
│   │   └── index.ts              # Preload script
│   │
│   ├── renderer/
│   │   ├── index.html
│   │   ├── index.tsx             # React entry
│   │   ├── App.tsx               # Root component
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── Header.tsx
│   │   │   │   ├── Sidebar.tsx
│   │   │   │   └── StatusBar.tsx
│   │   │   ├── dashboard/
│   │   │   │   ├── Dashboard.tsx
│   │   │   │   ├── QuickStats.tsx
│   │   │   │   └── RecentActivity.tsx
│   │   │   ├── workers/
│   │   │   │   ├── WorkerList.tsx
│   │   │   │   ├── WorkerCard.tsx
│   │   │   │   └── WorkerDetail.tsx
│   │   │   ├── pages/
│   │   │   │   ├── PagesList.tsx
│   │   │   │   ├── PagesCard.tsx
│   │   │   │   └── PagesDetail.tsx
│   │   │   ├── d1/
│   │   │   │   └── D1List.tsx
│   │   │   ├── settings/
│   │   │   │   ├── Settings.tsx
│   │   │   │   ├── TokenSetup.tsx
│   │   │   │   └── Preferences.tsx
│   │   │   └── shared/
│   │   │       ├── EmptyState.tsx
│   │   │       ├── StatusBadge.tsx
│   │   │       ├── LoadingSpinner.tsx
│   │   │       └── ErrorBoundary.tsx
│   │   ├── hooks/
│   │   │   ├── useCloudflare.ts
│   │   │   ├── useSettings.ts
│   │   │   └── useTheme.ts
│   │   ├── stores/
│   │   │   ├── appStore.ts
│   │   │   └── settingsStore.ts
│   │   └── styles/
│   │       └── globals.css
│   │
│   └── shared/
│       ├── types.ts              # Shared TypeScript types
│       └── constants.ts          # Shared constants
│
├── assets/
│   ├── icons/
│   │   ├── tray-default.png
│   │   ├── tray-default@2x.png
│   │   ├── tray-success.png
│   │   ├── tray-warning.png
│   │   ├── tray-error.png
│   │   └── app-icon.icns
│   └── images/
│
├── electron-builder.yml          # Build configuration
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
├── package.json
└── .env.example
```

---

*Last Updated: February 2026*
