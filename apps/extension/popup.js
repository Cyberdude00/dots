/**
 * popup.js — Dots Chrome Extension
 *
 * UX improvements (Phase 2):
 * - Loading spinner while fetching projects
 * - userId passed to all API calls (routes to Drive or mock per user)
 * - Tab title/URL context detection
 * - Character counter with color transitions
 * - Auto-dismiss status messages after 3s
 * - Animated save button with spinner
 * - Empty state when no projects exist
 * - Refresh button in header
 */

const API_BASE = 'http://localhost:3000';
const USER_KEY = 'dots_user_id';

const projectSelect    = /** @type {HTMLSelectElement}    */ (document.getElementById('projectSelect'));
const messageInput     = /** @type {HTMLInputElement}     */ (document.getElementById('snapshotMessage'));
const saveBtn          = /** @type {HTMLButtonElement}    */ (document.getElementById('saveBtn'));
const saveBtnIcon      = /** @type {HTMLSpanElement}      */ (document.getElementById('saveBtnIcon'));
const saveBtnText      = /** @type {HTMLSpanElement}      */ (document.getElementById('saveBtnText'));
const saveBtnSpinner   = /** @type {HTMLSpanElement}      */ (document.getElementById('saveBtnSpinner'));
const statusEl         = /** @type {HTMLDivElement}       */ (document.getElementById('status'));
const driveCard        = /** @type {HTMLDivElement}       */ (document.getElementById('driveCard'));
const driveStateEl     = /** @type {HTMLSpanElement}      */ (document.getElementById('driveState'));
const driveAccountEl   = /** @type {HTMLParagraphElement} */ (document.getElementById('driveAccount'));
const driveActionsEl   = /** @type {HTMLDivElement}       */ (document.getElementById('driveActions'));
const connectDriveBtn  = /** @type {HTMLButtonElement}    */ (document.getElementById('connectDriveBtn'));
const disconnectDriveBtn = /** @type {HTMLButtonElement}  */ (document.getElementById('disconnectDriveBtn'));
const driveIconEl      = /** @type {HTMLSpanElement}      */ (document.getElementById('driveIcon'));
const charCountEl      = /** @type {HTMLSpanElement}      */ (document.getElementById('charCount'));
const projectsLoader   = /** @type {HTMLSpanElement}      */ (document.getElementById('projectsLoader'));
const emptyStateEl     = /** @type {HTMLDivElement}       */ (document.getElementById('emptyState'));
const tabContextEl     = /** @type {HTMLDivElement}       */ (document.getElementById('tabContext'));
const tabTitleEl       = /** @type {HTMLSpanElement}      */ (document.getElementById('tabTitle'));
const refreshBtn       = /** @type {HTMLButtonElement}    */ (document.getElementById('refreshBtn'));

let driveConnected = false;
let statusTimer = null;

// ── User ID ────────────────────────────────────────────────────────────────

async function getUserId() {
  const stored = await chrome.storage.local.get(USER_KEY);
  if (stored[USER_KEY]) return stored[USER_KEY];
  const generated = `ext-${crypto.randomUUID()}`;
  await chrome.storage.local.set({ [USER_KEY]: generated });
  return generated;
}

// ── Status messages ────────────────────────────────────────────────────────

function showStatus(text, type = 'success', autoDismiss = true) {
  if (statusTimer) clearTimeout(statusTimer);
  statusEl.textContent = text;
  statusEl.className = `status ${type}`;
  if (autoDismiss) {
    statusTimer = setTimeout(clearStatus, 3500);
  }
}

function clearStatus() {
  statusEl.className = 'status hidden';
  statusEl.textContent = '';
}

// ── Save button state ──────────────────────────────────────────────────────

function canSave() {
  return Boolean(projectSelect.value) && driveConnected;
}

function updateSaveState() {
  saveBtn.disabled = !canSave();
}

function setSaving(saving) {
  saveBtnIcon.hidden = saving;
  saveBtnSpinner.hidden = !saving;
  saveBtnText.textContent = saving ? 'Saving…' : 'Save Snapshot';
  saveBtn.disabled = saving;
}

// ── Drive UI ───────────────────────────────────────────────────────────────

function setDriveUI(status) {
  driveConnected = Boolean(status.connected);
  driveStateEl.textContent = driveConnected ? 'Connected' : 'Not connected';
  driveStateEl.className = `pill ${driveConnected ? 'connected' : 'disconnected'}`;
  driveCard.classList.toggle('is-connected', driveConnected);

  if (driveConnected) {
    driveIconEl.textContent = '✓';
    driveAccountEl.textContent = status.email ? status.email : 'Connected';
    connectDriveBtn.textContent = 'Reconnect';
    disconnectDriveBtn.hidden = false;
    driveActionsEl.hidden = true; // Hide actions when connected to save space
  } else if (status.configured) {
    driveIconEl.textContent = '☁';
    driveAccountEl.textContent = 'Connect your account to save snapshots to Drive.';
    connectDriveBtn.textContent = 'Connect Drive';
    disconnectDriveBtn.hidden = true;
    driveActionsEl.hidden = false;
  } else {
    driveIconEl.textContent = '⚠';
    driveAccountEl.textContent = 'Server missing GOOGLE_CLIENT_ID / SECRET / REDIRECT_URI.';
    connectDriveBtn.textContent = 'Not configured';
    disconnectDriveBtn.hidden = true;
    driveActionsEl.hidden = false;
  }

  connectDriveBtn.disabled = !status.configured || driveConnected;
  updateSaveState();
}

// ── Refresh ────────────────────────────────────────────────────────────────

async function refresh() {
  refreshBtn.classList.add('spinning');
  await Promise.all([refreshDriveStatus(), loadProjects()]);
  refreshBtn.classList.remove('spinning');
}

// ── Drive status ───────────────────────────────────────────────────────────

async function refreshDriveStatus() {
  const userId = await getUserId();
  try {
    const res = await fetch(`${API_BASE}/integrations/google-drive/status?userId=${encodeURIComponent(userId)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    setDriveUI(await res.json());
  } catch {
    driveStateEl.textContent = 'Offline';
    driveStateEl.className = 'pill disconnected';
    driveAccountEl.textContent = 'Cannot reach Dots API (localhost:3000).';
    driveIconEl.textContent = '⚠';
    driveConnected = false;
    disconnectDriveBtn.hidden = true;
    driveActionsEl.hidden = true;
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
    showStatus('Google auth opened — finish login and come back.', 'info', false);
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
    setDriveUI(await res.json());
    showStatus('Drive disconnected.', 'success');
  } catch (err) {
    showStatus(`Error: ${err instanceof Error ? err.message : 'Unknown'}`, 'error');
  }
}

// ── Tab context ────────────────────────────────────────────────────────────

async function loadTabContext() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.title && !tab.url?.startsWith('chrome://')) {
      tabTitleEl.textContent = tab.title;
      tabContextEl.hidden = false;
    }
  } catch {
    // No tab access — silently skip
  }
}

// ── Projects ───────────────────────────────────────────────────────────────

async function loadProjects() {
  const userId = await getUserId();
  projectSelect.disabled = true;
  projectsLoader.hidden = false;
  emptyStateEl.hidden = true;

  // Reset select
  projectSelect.innerHTML = '<option value="">Select a project…</option>';

  try {
    const res = await fetch(`${API_BASE}/projects?userId=${encodeURIComponent(userId)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const projects = await res.json();

    if (projects.length === 0) {
      emptyStateEl.hidden = false;
    } else {
      projects.forEach((p) => {
        const opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = p.snapshotCount > 0
          ? `${p.name} (${p.snapshotCount} snapshot${p.snapshotCount !== 1 ? 's' : ''})`
          : p.name;
        projectSelect.appendChild(opt);
      });
    }

    projectSelect.disabled = false;
  } catch {
    showStatus('API offline – open dashboard for local mode', 'error', false);
  } finally {
    projectsLoader.hidden = true;
    updateSaveState();
  }
}

// ── Character counter ──────────────────────────────────────────────────────

messageInput.addEventListener('input', () => {
  const len = messageInput.value.length;
  const max = 120;
  charCountEl.textContent = `${len} / ${max}`;
  charCountEl.className = len >= max ? 'char-count limit' : len >= max * 0.8 ? 'char-count near' : 'char-count';
});

// ── Event listeners ────────────────────────────────────────────────────────

projectSelect.addEventListener('change', () => {
  updateSaveState();
  clearStatus();
});

connectDriveBtn.addEventListener('click', connectDrive);
disconnectDriveBtn.addEventListener('click', disconnectDrive);
refreshBtn.addEventListener('click', refresh);

messageInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && canSave()) saveBtn.click();
});

// ── Save snapshot ──────────────────────────────────────────────────────────

saveBtn.addEventListener('click', async () => {
  const projectId = projectSelect.value;
  const message   = messageInput.value.trim();
  const userId    = await getUserId();

  if (!projectId || !driveConnected) return;

  setSaving(true);
  clearStatus();

  try {
    const res = await fetch(`${API_BASE}/snapshots?userId=${encodeURIComponent(userId)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId, message: message || undefined }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error ?? `HTTP ${res.status}`);
    }

    const snapshot = await res.json();
    showStatus(`✓ Snapshot saved — ${snapshot.id.slice(0, 8)}`, 'success');
    messageInput.value = '';
    charCountEl.textContent = '0 / 120';
    charCountEl.className = 'char-count';
    // Refresh snapshot counts
    await loadProjects();
  } catch (err) {
    showStatus(`Error: ${err instanceof Error ? err.message : 'Unknown'}`, 'error');
  } finally {
    setSaving(false);
    updateSaveState();
  }
});

// ── Init ───────────────────────────────────────────────────────────────────

loadTabContext();
refreshDriveStatus();
loadProjects();


