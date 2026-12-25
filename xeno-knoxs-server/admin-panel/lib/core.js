'use strict';
/* XENO KNOXS ID - privileged backend core.
   Runs ONLY on the server (Vercel functions / backend Express).
   Never import this file into the Android app or browser code. */

const ROLES = ['user', 'admin', 'superadmin'];
const STATUSES = ['active', 'suspended', 'banned'];

function isRole(v) { return ROLES.includes(v); }
function isStatus(v) { return STATUSES.includes(v); }
function cleanText(v, max = 500) {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}
function sanitizeConfig(input = {}) {
  const out = {};
  if (typeof input.maintenanceMode === 'boolean') out.maintenanceMode = input.maintenanceMode;
  if (typeof input.registrationEnabled === 'boolean') out.registrationEnabled = input.registrationEnabled;
  if (typeof input.serviceAvailable === 'boolean') out.serviceAvailable = input.serviceAvailable;
  if (Number.isInteger(input.minSupportedVersionCode) && input.minSupportedVersionCode >= 0)
    out.minSupportedVersionCode = input.minSupportedVersionCode;
  if (input.latestVersionName !== undefined) out.latestVersionName = cleanText(input.latestVersionName, 40);
  if (input.updateUrl !== undefined) {
    const u = cleanText(input.updateUrl, 500);
    if (u && !/^https:\/\//.test(u)) throw new Error('updateUrl must start with https://');
    out.updateUrl = u;
  }
  if (input.maintenanceMessage !== undefined) out.maintenanceMessage = cleanText(input.maintenanceMessage, 500);
  if (input.announcementMessage !== undefined) out.announcementMessage = cleanText(input.announcementMessage, 500);
  if (input.features && typeof input.features === 'object' && !Array.isArray(input.features)) {
    out.features = {};
    for (const [k, v] of Object.entries(input.features).slice(0, 50)) {
      if (/^[a-zA-Z0-9_]{1,40}$/.test(k) && typeof v === 'boolean') out.features[k] = v;
    }
  }
  return out;
}
function filterUsers(users, { search = '', status = '', role = '' } = {}) {
  const q = cleanText(search, 100).toLowerCase();
  return users.filter(u =>
    (!q || [u.email, u.displayName, u.uid].some(x => String(x || '').toLowerCase().includes(q))) &&
    (!status || u.status === status) &&
    (!role || u.role === role));
}

let _admin = null;
function getAdmin() {
  if (_admin) return _admin;
  const admin = require('firebase-admin'); // lazy: keeps unit tests dependency-free
  if (!admin.apps.length) {
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    if (raw) {
      const json = raw.trim().startsWith('{') ? raw : Buffer.from(raw, 'base64').toString('utf8');
      admin.initializeApp({ credential: admin.credential.cert(JSON.parse(json)) });
    } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      admin.initializeApp({ credential: admin.credential.applicationDefault() });
    } else {
      throw new Error('Server not configured: set FIREBASE_SERVICE_ACCOUNT_JSON (see docs/DEPLOYMENT.md)');
    }
  }
  _admin = admin;
  return admin;
}
const db = () => getAdmin().firestore();
const auth = () => getAdmin().auth();
const serverTimestamp = () => getAdmin().firestore.FieldValue.serverTimestamp();

function send(res, code, body) { return res.status(code).json(body); }
function fail(res, code, message) { return send(res, code, { ok: false, error: message }); }

/* Verify Firebase ID token + backend admin role.
   Admin = custom claim {admin:true} OR active admins/{uid} document.
   Role = claim role OR admins/{uid}.role ('admin' | 'superadmin'). */
async function requireAdmin(req, res, { superadminOnly = false } = {}) {
  const header = req.headers.authorization || req.headers.Authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) { fail(res, 401, 'Missing Authorization Bearer token'); return null; }
  let decoded;
  try { decoded = await auth().verifyIdToken(token, true); }
  catch { fail(res, 401, 'Invalid or expired token'); return null; }

  // Optional App Check enforcement (set APP_CHECK_ENFORCE=true after rollout)
  if (process.env.APP_CHECK_ENFORCE === 'true') {
    const appCheckToken = req.headers['x-firebase-appcheck'];
    if (!appCheckToken) { fail(res, 401, 'Missing App Check token'); return null; }
    try { await getAdmin().appCheck().verifyToken(appCheckToken); }
    catch { fail(res, 401, 'Invalid App Check token'); return null; }
  }

  let role = decoded.admin === true ? (decoded.role || 'admin') : null;
  if (!role) {
    const snap = await db().collection('admins').doc(decoded.uid).get();
    if (snap.exists && snap.data().active !== false) role = snap.data().role || 'admin';
  }
  if (!role || !['admin', 'superadmin'].includes(role)) {
    fail(res, 403, 'Admin access required'); return null;
  }
  if (superadminOnly && role !== 'superadmin') {
    fail(res, 403, 'Superadmin access required'); return null;
  }
  return { uid: decoded.uid, email: decoded.email || '', role };
}

async function audit(actor, action, targetUid, details = {}) {
  await db().collection('audit_logs').add({
    actorUid: actor.uid, actorEmail: actor.email, actorRole: actor.role,
    action, targetUid: targetUid || null, details,
    createdAt: serverTimestamp(),
  });
}

function bodyOf(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch { return {}; } }
  return req.body;
}
function wrap(handler) {
  return async (req, res) => {
    try { await handler(req, res); }
    catch (e) { console.error(e); if (!res.headersSent) fail(res, 500, e.message || 'Server error'); }
  };
}

module.exports = {
  ROLES, STATUSES, isRole, isStatus, cleanText, sanitizeConfig, filterUsers,
  getAdmin, db, auth, serverTimestamp, send, fail, requireAdmin, audit, bodyOf, wrap,
};
