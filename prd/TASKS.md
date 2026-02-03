# CloudDeck - Implementation Tasks

## Phase 1: Project Setup ✅

- [x] Initialize Git repository
- [x] Create PRD documentation
- [x] Create technical specification
- [ ] Initialize Electron + Vite + React project
- [ ] Configure TypeScript
- [ ] Setup Tailwind CSS
- [ ] Configure ESLint + Prettier
- [ ] Setup folder structure

## Phase 2: Core Electron Setup

### Main Process
- [ ] Create main entry point
- [ ] Implement tray icon management
  - [ ] Load tray icons (all states)
  - [ ] Click handler (open window)
  - [ ] Right-click context menu
  - [ ] Status color updates
- [ ] Implement window management
  - [ ] Create popover-style window
  - [ ] Position near tray icon
  - [ ] Show/hide animations
  - [ ] Vibrancy effect (macOS)
- [ ] Setup IPC handlers
- [ ] Implement keychain integration

### Preload Script
- [ ] Expose secure API bridge
- [ ] Type-safe context bridge

## Phase 3: React Frontend

### Layout & Navigation
- [ ] App shell component
- [ ] Header with navigation
- [ ] Status bar (connection indicator)

### Dashboard View
- [ ] Quick stats cards
- [ ] Workers summary
- [ ] Pages summary
- [ ] D1 summary
- [ ] Recent activity feed

### Workers Views
- [ ] Workers list component
- [ ] Worker card component
- [ ] Worker detail view
- [ ] Analytics display

### Pages Views
- [ ] Pages list component
- [ ] Pages card component
- [ ] Deployment history
- [ ] Build status indicator

### D1 Views
- [ ] Database list component
- [ ] Database stats

### Settings View
- [ ] Token input/management
- [ ] Theme selector
- [ ] Refresh interval selector
- [ ] Launch at login toggle
- [ ] Notification settings

### Shared Components
- [ ] Empty state component
- [ ] Status badge component
- [ ] Loading spinner
- [ ] Error boundary
- [ ] Skeleton loaders

## Phase 4: Cloudflare API Integration

### Service Layer
- [ ] Create CloudflareService class
- [ ] Token verification endpoint
- [ ] Account discovery endpoint
- [ ] Workers endpoints
- [ ] Pages endpoints
- [ ] D1 endpoints
- [ ] Error handling & retries
- [ ] Rate limit handling

### State Management
- [ ] Create Zustand stores
- [ ] App state store
- [ ] Settings store
- [ ] Persist settings

### Background Refresh
- [ ] Implement refresh scheduler
- [ ] Configurable intervals
- [ ] Manual refresh trigger
- [ ] Delta updates (only changed data)

## Phase 5: Polish & UX

### Themes
- [ ] System theme detection
- [ ] Dark mode styles
- [ ] Light mode styles
- [ ] Theme transition animations

### Animations
- [ ] Window open/close
- [ ] List item transitions
- [ ] Loading states
- [ ] Status changes

### Keyboard Navigation
- [ ] Tab navigation
- [ ] Keyboard shortcuts
- [ ] Focus management

### Notifications
- [ ] Native macOS notifications
- [ ] Deployment alerts
- [ ] Error alerts
- [ ] Notification preferences

## Phase 6: Distribution Prep

### Build Configuration
- [ ] electron-builder setup
- [ ] Universal binary (x64 + arm64)
- [ ] App icon set (all sizes)
- [ ] DMG installer styling

### Code Signing
- [ ] Apple Developer ID certificate
- [ ] Code signing configuration
- [ ] Notarization setup
- [ ] Hardened runtime

### Auto-Update
- [ ] GitHub Releases integration
- [ ] Update notification UI
- [ ] Background download
- [ ] Install prompt

## Phase 7: Testing & QA

### Unit Tests
- [ ] Store tests
- [ ] API service tests
- [ ] Utility function tests

### Integration Tests
- [ ] IPC communication tests
- [ ] Window management tests

### Manual Testing
- [ ] Fresh install experience
- [ ] Token setup flow
- [ ] All theme modes
- [ ] Network failure handling
- [ ] Memory leak check
- [ ] CPU usage monitoring

## Phase 8: App Store Submission

### Requirements
- [ ] App Store Connect listing
- [ ] Screenshots (all sizes)
- [ ] App description
- [ ] Privacy policy
- [ ] Support URL
- [ ] Age rating

### Compliance
- [ ] Privacy manifest
- [ ] Network usage declaration
- [ ] Data handling questionnaire

---

## Priority Order for MVP

1. **Must Have**
   - Tray icon with status
   - Window management
   - Token setup
   - Workers list
   - Pages list
   - Light/Dark theme

2. **Should Have**
   - D1 databases
   - Deployment history
   - Background refresh
   - Notifications

3. **Nice to Have**
   - Analytics charts
   - Quick actions
   - Keyboard shortcuts
   - Auto-update

---

*Track progress by checking items off*
