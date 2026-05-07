/**
 * background.js — Service Worker for Visual Git extension
 *
 * Currently handles:
 * - Extension install/update lifecycle events
 *
 * Future phases:
 * - Phase 2: Listen for messages from content scripts to auto-detect
 *   project context from the current tab URL.
 * - Phase 3: Manage OAuth token refresh for Google Drive access.
 * - Phase 4: Schedule periodic background syncs.
 */

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('[visual-git] Extension installed. Welcome!');
  } else if (details.reason === 'update') {
    console.log(`[visual-git] Extension updated to ${chrome.runtime.getManifest().version}`);
  }
});

// Future: handle messages from popup or content scripts
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'PING') {
    sendResponse({ type: 'PONG', version: chrome.runtime.getManifest().version });
  }
  // Return true to keep message channel open for async responses
  return true;
});
