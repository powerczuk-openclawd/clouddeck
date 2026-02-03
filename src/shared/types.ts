// Cloudflare API Types
export interface CloudflareWorker {
  id: string;
  name: string;
  created_on: string;
  modified_on: string;
  etag?: string;
}

export interface WorkerAnalytics {
  requests: number;
  errors: number;
  cpuTime: number;
  duration: number;
}

export interface CloudflarePagesProject {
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

export interface PagesDeployment {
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

export interface DeploymentStage {
  name: 'queued' | 'initialize' | 'clone_repo' | 'build' | 'deploy';
  status: 'idle' | 'active' | 'success' | 'failure';
  started_on?: string;
  ended_on?: string;
}

export interface CloudflareD1Database {
  uuid: string;
  name: string;
  version: string;
  num_tables: number;
  file_size: number;
  created_at: string;
}

// App State Types
export type AppView = 'dashboard' | 'workers' | 'pages' | 'd1' | 'settings';
export type Theme = 'system' | 'light' | 'dark';
export type TrayStatus = 'connected' | 'warning' | 'error' | 'disconnected';

export interface AppSettings {
  theme: Theme;
  refreshInterval: 30 | 60 | 300 | 900 | 0; // seconds, 0 = manual
  launchAtLogin: boolean;
  notifications: boolean;
  iconStyle: 'color' | 'monochrome';
}

export interface AppState {
  // Connection
  isConnected: boolean;
  accountId: string | null;
  
  // Data
  workers: CloudflareWorker[];
  pages: CloudflarePagesProject[];
  databases: CloudflareD1Database[];
  
  // UI State
  selectedProject: string | null;
  view: AppView;
  isLoading: boolean;
  error: string | null;
  
  // Settings
  settings: AppSettings;
}

// IPC Types
export interface IpcApi {
  // Token management
  getToken: () => Promise<string | null>;
  setToken: (token: string) => Promise<void>;
  deleteToken: () => Promise<void>;
  
  // Cloudflare data
  fetchCloudflareData: () => Promise<CloudflareData>;
  verifyToken: (token: string) => Promise<{ success: boolean; accountId?: string; error?: string }>;
  
  // Settings
  getSettings: () => Promise<AppSettings>;
  saveSettings: (settings: Partial<AppSettings>) => Promise<void>;
  
  // App actions
  openExternal: (url: string) => void;
  quit: () => void;
  
  // Theme
  onThemeChange: (callback: (theme: 'light' | 'dark') => void) => void;
  getNativeTheme: () => Promise<'light' | 'dark'>;
}

export interface CloudflareData {
  workers: CloudflareWorker[];
  pages: CloudflarePagesProject[];
  databases: CloudflareD1Database[];
}

// API Response Types
export interface CloudflareApiResponse<T> {
  success: boolean;
  errors: { code: number; message: string }[];
  messages: string[];
  result: T;
  result_info?: {
    page: number;
    per_page: number;
    total_count: number;
    total_pages: number;
  };
}

// Window Types
declare global {
  interface Window {
    api: IpcApi;
  }
}
