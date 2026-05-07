/**
 * popup.js — Dots Chrome Extension
 *
 * Responsibilities:
 * 1. On load: fetch projects from the Dots API and populate the select.
 * 2. Enable the save button when a project is selected.
 * 3. On save: POST a snapshot to the API and show feedback.
 *
 * Phase 2: will read current tab URL/title to auto-detect the project.
 * Phase 3: will use OAuth token from chrome.storage for auth.
 */

const API_BASE = 'http://localhost:3000';
const USER_KEY = 'dots_user_id';

const projectSelect = /** @type {HTMLSelectElement} */ (document.getElementById('projectSelect'));
const messageInput  = /** @type {HTMLInputElement}  */ (document.getElementById('snapshotMessage'));
const saveBtn       = /** @type {HTMLButtonElement} */ (document.getElementById('saveBtn'));
const statusEl      = /** @type {HTMLDivElement}    */ (document.getElementById('status'));
const driveStateEl = /** @type {HTMLSpanElement} */ (document.getElementById('driveState'));
const driveAccountEl = /** @type {HTMLParagraphElement} */ (document.getElementById('driveAccount'));
const connectDriveBtn = /** @type {HTMLButtonElement} */ (document.getElementById('connectDriveBtn'));
const disconnectDriveBtn = /** @type {HTMLButtonElement} */ (document.getElementById('disconnectDriveBtn'));

let driveConnected = false;

async function getUserId() {
  const stored = await chrome.storage.local.get(USER_KEY);
  if (stored[USER_KEY]) return stored[USER_KEY];
  const generated = `ext-${crypto.randomUUID()}`;
  await chrome.storage.local.set({ [USER_KEY]: generated });
  return generated;
}

function canSave() {
  return Boolean(projectSelect.value) && driveConnected;
}

function updateSaveState() {
  saveBtn.disabled = !canSave();
}

function setDriveUI(status) {
  driveConnected = Boolean(status.connected);
  driveStateEl.textContent = driveConnected ? 'Connected' : 'Not connected';
  driveStateEl.className = `pill ${driveConnected ? 'connected' : 'disconnected'}`;

  if (driveConnected) {
    driveAccountEl.textContent = status.email
      ? `Connected as ${status.email}`
      : 'Connected account (email unavailable)';
    connectDriveBtn.textContent = 'Reconnect';
    disconnectDriveBtn.hidden = false;
  } else if (status.configured) {
    driveAccountEl.textContent = 'Connect your account to enable cloud snapshots.';
    connectDriveBtn.textContent = 'Connect Drive';
    disconnectDriveBtn.hidden = true;
  } else {
    driveAccountEl.textContent = 'Server missing GOOGLE_CLIENT_ID / SECRET / REDIRECT_URI.';
    connectDriveBtn.textContent = 'Not configured';
    disconnectDriveBtn.hidden = true;
  }

  connectDriveBtn.disabled = !status.configured;
  updateSaveState();
}

async function refreshDriveStatus() {
  const userId = await getUserId();
  try {
    const res = await fetch(`${API_BASE}/integrations/google-drive/status?userId=${encodeURIComponent(userId)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const status = await res.json();
    setDriveUI(status);
  } catch {
    driveStateEl.textContent = 'Offline';
    driveStateEl.className = 'pill disconnected';
    driveAccountEl.textContent = 'Cannot reach Dots API. Start the server on localhost:3000.';
    driveConnected = false;
    disconnectDriveBtn.hidden = true;
    connectDriveBtn.disabled = true;
    updateSaveState();
  }
}

async function connectDrive() {
  const userId = await getUserId();
  try {
    const res = await fetch(`${API_BASE}/integrations/google-drive/auth-url?userId=${encodeURIComponent(userId)}`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error ?? `HTTP ${res.status}`);
    }
    const data = await res.json();
    await chrome.tabs.create({ url: data.url });
    showStatus('Google auth opened in a new tab. Finish login and come back.', 'success');
  } catch (err) {
    showStatus(`Drive connect error: ${err instanceof Error ? err.message : 'Unknown'}`, 'error');
  }
}

async function disconnectDrive() {
  const userId = await getUserId();
  try {
    const res = await fetch(`${API_BASE}/integrations/google-drive/disconnect?userId=${encodeURIComponent(userId)}`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const status = await res.json();
    setDriveUI(status);
    showStatus('Drive disconnected for this extension user.', 'success');
  } catch (err) {
    showStatus(`Disconnect error: ${err instanceof Error ? err.message : 'Unknown'}`, 'error');
  }
}

// ── Helpers ────────────────────────────────────────────────────────────────

function showStatus(text, type = 'success') {
  statusEl.textContent = text;
  statusEl.className = `status ${type}`;
}

function clearStatus() {
  statusEl.className = 'status hidden';
  statusEl.textContent = '';
}

// ── Load projects ──────────────────────────────────────────────────────────

async function loadProjects() {
  try {
    const res = await fetch(`${API_BASE}/projects`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const projects = await res.json();

    projects.forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.name;
      projectSelect.appendChild(opt);
    });
  } catch {
    showStatus('API offline – open dashboard for local mode', 'error');
  }
}

// ── Enable button on selection ─────────────────────────────────────────────

projectSelect.addEventListener('change', () => {
  updateSaveState();
  clearStatus();
});

connectDriveBtn.addEventListener('click', connectDrive);
disconnectDriveBtn.addEventListener('click', disconnectDrive);

// ── Save snapshot ──────────────────────────────────────────────────────────

saveBtn.addEventListener('click', async () => {
  const projectId = projectSelect.value;
  const message   = messageInput.value.trim();

  if (!projectId) return;

  saveBtn.disabled = true;
  saveBtn.textContent = 'Saving…';
  saveBtn.classList.add('loading');
  clearStatus();

  try {
    if (!driveConnected) {
      showStatus('Connect Google Drive before saving snapshots.', 'error');
      return;
    }

    const res = await fetch(`${API_BASE}/snapshots`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId, message: message || undefined }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error ?? `HTTP ${res.status}`);
    }

    const snapshot = await res.json();
    showStatus(`✓ Saved – ${snapshot.id.slice(0, 8)}`, 'success');
    messageInput.value = '';
  } catch (err) {
    showStatus(`Error: ${err instanceof Error ? err.message : 'Unknown'}`, 'error');
  } finally {
    saveBtn.textContent = '📸 Save Snapshot';
    saveBtn.classList.remove('loading');
    updateSaveState();
  }
});

// ── Init ───────────────────────────────────────────────────────────────────

loadProjects();
refreshDriveStatus();
