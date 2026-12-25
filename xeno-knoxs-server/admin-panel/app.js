import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js';
import { getAuth, signInWithEmailAndPassword, sendPasswordResetEmail, signOut, onAuthStateChanged }
  from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js';
import { initializeAppCheck, ReCaptchaV3Provider }
  from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-app-check.js';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const date = ms => ms ? new Date(ms).toLocaleString() : '—';
let auth = null;

async function api(path, opts = {}) {
  const user = auth.currentUser;
  if (!user) throw new Error('Not logged in');
  const token = await user.getIdToken();
  const r = await fetch(path, { ...opts, headers: {
    'Content-Type': 'application/json', Authorization: 'Bearer ' + token, ...(opts.headers || {}) } });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || ('HTTP ' + r.status));
  return data;
}

async function loadDashboard() {
  const { stats, recentActivity } = await api('/api/stats');
  $('stats').innerHTML = [['Total users', stats.total], ['Active', stats.active],
    ['Active 24h', stats.activeLast24h], ['Suspended', stats.suspended], ['Banned', stats.banned]]
    .map(([k, v]) => `<div class="stat"><b>${v}</b>${k}</div>`).join('');
  $('recent').innerHTML = recentActivity.map(a =>
    `<li><b>${esc(a.action)}</b> by ${esc(a.actorEmail)} — ${date(a.createdAt)}</li>`).join('') || '<li>No activity yet</li>';
  try { const h = await (await fetch('/api/health')).json();
    $('health').textContent = h.ok ? 'Online — Firestore reachable' : 'Problem'; }
  catch { $('health').textContent = 'Offline / not configured'; }
}

async function loadUsers() {
  const q = new URLSearchParams({ search: $('search').value,
    status: $('statusFilter').value, role: $('roleFilter').value });
  const { users } = await api('/api/users?' + q);
  $('userRows').innerHTML = users.map(u => `<tr>
    <td><b>${esc(u.displayName || '—')}</b><br>${esc(u.email)}<br><small>${esc(u.uid)}</small></td>
    <td>${esc(u.role)}</td><td><span class="badge ${esc(u.status)}">${esc(u.status)}</span></td>
    <td>${date(u.createdAt)}</td><td>${date(u.lastLoginAt)}</td>
    <td><div class="acts">
      <button data-act="ban" data-uid="${esc(u.uid)}">Ban</button>
      <button data-act="unban" data-uid="${esc(u.uid)}">Unban</button>
      <button data-act="suspend" data-uid="${esc(u.uid)}">Suspend</button>
      <button data-act="reactivate" data-uid="${esc(u.uid)}">Reactivate</button>
      <button data-act="role" data-uid="${esc(u.uid)}">Role</button>
      <button class="danger" data-act="delete" data-uid="${esc(u.uid)}">Delete</button>
    </div></td></tr>`).join('') || '<tr><td colspan="6">No users</td></tr>';
}

async function userAction(uid, action) {
  const body = { uid, action };
  if (action === 'role') {
    const role = prompt('Role: user / admin / superadmin');
    if (!role) return; body.action = 'setRole'; body.role = role.trim();
  }
  if (action === 'delete') {
    if (!confirm('Delete this account forever?')) return;
    if (prompt('Type DELETE to confirm') !== 'DELETE') return;
    body.confirm = 'DELETE';
  }
  await api('/api/users-action', { method: 'POST', body: JSON.stringify(body) });
  $('userMsg').textContent = 'Done: ' + body.action;
  await loadUsers(); await loadDashboard();
}

async function loadConfig() {
  const { config: c } = await api('/api/app-config');
  $('cfgMaintenance').checked = !!c.maintenanceMode;
  $('cfgMaintenanceMsg').value = c.maintenanceMessage || '';
  $('cfgRegistration').checked = c.registrationEnabled !== false;
  $('cfgService').checked = c.serviceAvailable !== false;
  $('cfgMinVersion').value = c.minSupportedVersionCode ?? 1;
  $('cfgLatest').value = c.latestVersionName || '';
  $('cfgUpdateUrl').value = c.updateUrl || '';
  $('cfgAnnouncement').value = c.announcementMessage || '';
}
async function loadAnnouncements() {
  const { announcements } = await api('/api/announcements');
  $('annList').innerHTML = announcements.map(a => `<li><b>${esc(a.title)}</b>
    ${a.active ? '' : '(inactive)'}<br>${esc(a.message)}<br>
    <button data-ann="${esc(a.id)}" data-active="${a.active}">${a.active ? 'Deactivate' : 'Activate'}</button></li>`).join('')
    || '<li>No announcements</li>';
}
async function loadAudit() {
  const { logs } = await api('/api/audit-logs');
  $('auditList').innerHTML = logs.map(l => `<li><b>${esc(l.action)}</b> by ${esc(l.actorEmail)}
    ${l.targetUid ? '→ ' + esc(l.targetUid) : ''} — ${date(l.createdAt)}</li>`).join('') || '<li>No logs</li>';
}
const loaders = { dashboard: loadDashboard, users: loadUsers, config: loadConfig,
  announce: loadAnnouncements, audit: loadAudit };

document.querySelectorAll('nav [data-tab]').forEach(btn => btn.onclick = async () => {
  document.querySelectorAll('nav [data-tab]').forEach(b => b.classList.toggle('active', b === btn));
  document.querySelectorAll('.tab').forEach(t => t.classList.add('hidden'));
  $('tab-' + btn.dataset.tab).classList.remove('hidden');
  try { await loaders[btn.dataset.tab](); } catch (e) { alert(e.message); }
});
$('searchBtn').onclick = () => loadUsers().catch(e => $('userMsg').textContent = e.message);
$('userRows').onclick = e => { const b = e.target.closest('button[data-act]');
  if (b) userAction(b.dataset.uid, b.dataset.act).catch(err => $('userMsg').textContent = err.message); };
$('saveConfig').onclick = async () => { try {
  await api('/api/app-config', { method: 'PUT', body: JSON.stringify({
    maintenanceMode: $('cfgMaintenance').checked, maintenanceMessage: $('cfgMaintenanceMsg').value,
    registrationEnabled: $('cfgRegistration').checked, serviceAvailable: $('cfgService').checked,
    minSupportedVersionCode: Number($('cfgMinVersion').value), latestVersionName: $('cfgLatest').value,
    updateUrl: $('cfgUpdateUrl').value, announcementMessage: $('cfgAnnouncement').value }) });
  $('cfgMsg').textContent = 'Saved'; } catch (e) { $('cfgMsg').textContent = e.message; } };
$('annCreate').onclick = async () => { try {
  await api('/api/announcements', { method: 'POST', body: JSON.stringify(
    { title: $('annTitle').value, message: $('annMsg').value }) });
  $('annOut').textContent = 'Published'; await loadAnnouncements();
} catch (e) { $('annOut').textContent = e.message; } };
$('annList').onclick = async e => { const b = e.target.closest('button[data-ann]'); if (!b) return;
  await api('/api/announcements', { method: 'PATCH', body: JSON.stringify(
    { id: b.dataset.ann, active: b.dataset.active !== 'true' }) }); await loadAnnouncements(); };

(async () => {
  const cfg = await (await fetch('/api/config')).json().catch(() => null);
  if (!cfg || !cfg.firebase.apiKey) { $('setup').classList.remove('hidden'); return; }
  const app = initializeApp(cfg.firebase);
  if (cfg.appCheckSiteKey) initializeAppCheck(app,
    { provider: new ReCaptchaV3Provider(cfg.appCheckSiteKey), isTokenAutoRefreshEnabled: true });
  auth = getAuth(app);
  $('login').classList.remove('hidden');
  $('loginBtn').onclick = async () => { try {
    await signInWithEmailAndPassword(auth, $('email').value.trim(), $('password').value);
  } catch (e) { $('loginMsg').textContent = e.message; } };
  $('resetBtn').onclick = async () => { try {
    await sendPasswordResetEmail(auth, $('email').value.trim());
    $('loginMsg').textContent = 'Password reset email sent';
  } catch (e) { $('loginMsg').textContent = e.message; } };
  $('logoutBtn').onclick = () => signOut(auth);
  onAuthStateChanged(auth, async user => {
    $('login').classList.toggle('hidden', !!user);
    $('app').classList.toggle('hidden', !user);
    $('who').textContent = user ? user.email : '';
    if (user) { try { await loadDashboard(); }
      catch (e) { $('loginMsg').textContent = e.message; await signOut(auth);
        $('login').classList.remove('hidden');
        alert('Login ok, but this account is not an admin. Run backend/scripts/set-admin.js first.'); } }
  });
})();
