# XENO KNOXS ID — Backend & Admin Control System

**Brand:** XENO · **Project:** KNOXS ID · **Android package:** `com.xeno.knoxsid`

নিজের ID-wallet app-এর জন্য Firebase backend + web admin panel।
সরকারি/Absher clone না, surveillance নাই, কোনো secret এই repo-তে নাই।

## যা আছে
- **Admin dashboard** (`admin-panel/`): login, total/active/suspended/banned user,
  recent activity, backend status, user search/filter
- **User management**: ban / unban / suspend / reactivate / delete (confirmation সহ) / role
- **App config**: maintenance mode, minimum version, update notice, announcement,
  registration on/off, service on/off, feature flags
- **Auth**: email/password, password reset, admin-only panel, role-based permission
- **Security**: server-verified admin, Firestore Rules, App Check support, audit logs
- **Backend API**: Vercel functions (`admin-panel/api/`) অথবা Express (`backend/`)

## Structure
```
xeno-knoxs-server/
  admin-panel/   index.html styles.css app.js  api/  lib/  test/
  backend/       server.js  scripts/set-admin.js
  firebase/      firestore.rules  storage.rules  firebase.json
  firestore.rules  firestore.indexes.json
  docs/          ARCHITECTURE DATABASE DEPLOYMENT ANDROID-INTEGRATION SECURITY FREE-TIER
```

## শুরু করো
বাংলা ধাপ: [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — Firebase project, rules,
প্রথম admin, Vercel deploy, env variable। Deploy/test এখনো করা হয় নাই;
ধাপ শেষ করে checklist দিয়ে নিজে verify করবে।

## Test
```
cd admin-panel && npm test
```
