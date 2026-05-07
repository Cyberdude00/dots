/**
 * popup.js — Visual Git Chrome Extension
 *
 * Responsibilities:
 * 1. On load: fetch projects from the Visual Git API and populate the select.
 * 2. Enable the save button when a project is selected.
 * 3. On save: POST a snapshot to the API and show feedback.
 *
 * Phase 2: will read current tab URL/title to auto-detect the project.
 * Phase 3: will use OAuth token from chrome.storage for auth.
 */

const API_BASE = 'http://localhost:3000';

const projectSelect = /** @type {HTMLSelectElement} */ (document.getElementById('projectSelect'));
const messageInput  = /** @type {HTMLInputElement}  */ (document.getElementById('snapshotMessage'));
const saveBtn       = /** @type {HTMLButtonElement} */ (document.getElementById('saveBtn'));
const statusEl      = /** @type {HTMLDivElement}    */ (document.getElementById('status'));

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
  saveBtn.disabled = !projectSelect.value;
  clearStatus();
});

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
    saveBtn.disabled = !projectSelect.value;
  }
});

// ── Init ───────────────────────────────────────────────────────────────────

loadProjects();
