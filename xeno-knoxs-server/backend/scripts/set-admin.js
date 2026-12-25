'use strict';
/* Make the FIRST admin (run once, on your own computer only).
   1. Create the user in Firebase Console > Authentication > Add user.
   2. Download service account JSON (Project settings > Service accounts).
   3. Run:
      FIREBASE_SERVICE_ACCOUNT_JSON="$(cat service-account.json)" \
        node scripts/set-admin.js you@example.com superadmin
   Never commit the service account file. Delete it after use if possible. */
const { getAdmin, db, auth, serverTimestamp } = require('../../admin-panel/lib/core');
(async () => {
  const [email, role = 'superadmin'] = process.argv.slice(2);
  if (!email || !['admin', 'superadmin'].includes(role)) {
    console.error('Usage: node scripts/set-admin.js <email> [admin|superadmin]');
    process.exit(1);
  }
  getAdmin();
  const user = await auth().getUserByEmail(email);
  await auth().setCustomUserClaims(user.uid, { admin: true, role });
  await db().collection('admins').doc(user.uid).set(
    { email, role, active: true, createdAt: serverTimestamp() }, { merge: true });
  await db().collection('users').doc(user.uid).set(
    { email, role, status: 'active', updatedAt: serverTimestamp() }, { merge: true });
  console.log('Admin set:', email, role, user.uid);
  console.log('Log out and log in again in the admin panel to refresh the token.');
})().catch(e => { console.error(e.message); process.exit(1); });
