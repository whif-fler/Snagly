'use strict';

const js = require('@eslint/js');

const nodeGlobals = {
  process: 'readonly',
  require: 'readonly',
  module: 'writable',
  exports: 'writable',
  Buffer: 'readonly',
  __dirname: 'readonly',
  __filename: 'readonly',
  console: 'readonly',
  URL: 'readonly',
  URLSearchParams: 'readonly',
  setTimeout: 'readonly',
  clearTimeout: 'readonly',
  setInterval: 'readonly',
  clearInterval: 'readonly',
  setImmediate: 'readonly',
  queueMicrotask: 'readonly',
  AbortController: 'readonly',
  AbortSignal: 'readonly',
  TextEncoder: 'readonly',
  TextDecoder: 'readonly',
  fetch: 'readonly',
  structuredClone: 'readonly',
  performance: 'readonly'
};

const browserGlobals = {
  window: 'readonly',
  document: 'readonly',
  navigator: 'readonly',
  location: 'readonly',
  localStorage: 'readonly',
  indexedDB: 'readonly',
  fetch: 'readonly',
  EventSource: 'readonly',
  File: 'readonly',
  Blob: 'readonly',
  URL: 'readonly',
  URLSearchParams: 'readonly',
  HTMLInputElement: 'readonly',
  HTMLSelectElement: 'readonly',
  HTMLImageElement: 'readonly',
  HTMLElement: 'readonly',
  Event: 'readonly',
  MutationObserver: 'readonly',
  CSS: 'readonly',
  Node: 'readonly',
  Notification: 'readonly',
  requestAnimationFrame: 'readonly',
  cancelAnimationFrame: 'readonly',
  setTimeout: 'readonly',
  clearTimeout: 'readonly',
  setInterval: 'readonly',
  clearInterval: 'readonly',
  console: 'readonly',
  AbortController: 'readonly',
  TextEncoder: 'readonly',
  TextDecoder: 'readonly'
};

// Classic browser scripts share one global scope, so helpers defined in one
// file are legitimately referenced by another (for example app.js calls the
// folder helpers in save-folders.js).
const sharedBrowserGlobals = {
  ui: 'readonly',
  jobs: 'writable',
  openHandleDb: 'readonly',
  idbGet: 'readonly',
  idbSet: 'readonly',
  idbDelete: 'readonly',
  directoryPermission: 'readonly',
  ensureFolderAccess: 'readonly',
  reconnectSaveDir: 'readonly',
  refreshFolderPermissions: 'readonly',
  loadSaveHandle: 'readonly',
  SAVED_PREFIX: 'readonly',
  SAVED_FOLDER_PREFIX: 'readonly',
  isSaved: 'readonly',
  savedFolder: 'readonly',
  savedFolderNames: 'readonly',
  markSaved: 'readonly',
  AUTO_SAVE_KEY: 'readonly',
  NOTIFY_KEY: 'readonly',
  DUPLICATE_KEY: 'readonly',
  autoSaveEnabled: 'writable',
  notifyEnabled: 'writable',
  duplicatePolicy: 'writable',
  readLocal: 'readonly',
  writeLocal: 'readonly',
  escapeHtml: 'readonly',
  escapeAttr: 'readonly',
  thumbSrc: 'readonly',
  csvCell: 'readonly',
  parseRange: 'readonly',
  exportHistory: 'readonly',
  initSelectMenus: 'readonly',
  initLibraryMenu: 'readonly',
  bootstrap: 'readonly',
  scheduleReconnect: 'readonly',
  maybeNotifyFinished: 'readonly',
  api: 'readonly',
  renewSession: 'readonly',
  previewData: 'writable',
  selected: 'writable',
  videoFormatList: 'writable',
  audioFormatList: 'writable',
  renderVideoFormatList: 'readonly',
  loadVideoFormats: 'readonly',
  renderAudioFormatList: 'readonly',
  loadFormats: 'readonly',
  updateAudioHint: 'readonly',
  applySourceFormats: 'readonly',
  resetSourceFormats: 'readonly',
  selectionMode: 'writable',
  selectedJobs: 'readonly',
  filteredJobs: 'readonly',
  renderLibrary: 'readonly',
  updateDownloadButton: 'readonly',
  status: 'writable',
  updateGroupBadges: 'readonly',
  syncSelectionBar: 'readonly',
  setSelectionMode: 'readonly',
  toggleJobSelection: 'readonly',
  updateSelectionSummary: 'readonly',
  selectedJobList: 'readonly',
  updateSelectionNouns: 'readonly',
  saveTarget: 'readonly',
  renderCloudSave: 'readonly',
  supportsDirectoryPicker: 'readonly',
  toast: 'readonly',
  chooseSaveDir: 'readonly',
  folderLabel: 'readonly',
  autoSave: 'readonly',
  cloud: 'readonly',
  saveState: 'readonly'
};

module.exports = [
  {
    ignores: [
      'node_modules/**',
      'data/**',
      'coverage/**',
      'apps/web/public/assets/**',
      '**/*.min.js',
      'apps/web/public/*.js.map'
    ]
  },
  js.configs.recommended,
  {
    files: ['eslint.config.js'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'commonjs',
      globals: nodeGlobals
    }
  },
  {
    files: [
      'apps/server/**/*.js',
      'packages/**/*.js',
      'scripts/**/*.js',
      'test/**/*.js',
      'tests/**/*.js',
      'server.js',
      'engine.js',
      'lib/**/*.js'
    ],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'commonjs',
      globals: nodeGlobals
    },
    rules: {
      'no-unused-vars': ['error', { args: 'after-used', caughtErrors: 'none', ignoreRestSiblings: true }],
      'no-console': 'off',
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-control-regex': 'off',
      eqeqeq: ['error', 'smart']
    }
  },
  {
    files: ['scripts/**/*.mjs'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
      globals: nodeGlobals
    }
  },
  {
    files: ['tests/browser/**/*.cjs'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'commonjs',
      globals: { ...nodeGlobals, document: 'readonly', window: 'readonly', localStorage: 'readonly' }
    },
    rules: { 'no-empty': ['error', { allowEmptyCatch: true }] }
  },
  {
    files: ['apps/web/public/**/*.js'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'script',
      globals: { ...browserGlobals, ...sharedBrowserGlobals }
    },
    rules: {
      'no-unused-vars': ['error', { args: 'after-used', caughtErrors: 'none', ignoreRestSiblings: true }],
      'no-console': 'off',
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-control-regex': 'off',
      // The shared globals above are deliberately declared in more than one
      // classic browser script.
      'no-redeclare': 'off',
      eqeqeq: ['error', 'smart']
    }
  }
];
