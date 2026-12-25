# Deployment guide (বাংলা, ধাপে ধাপে)

> কোনো Firebase credential এই repo-তে নাই। সব key তুমি নিজে বানাবে, নিজের কাছে রাখবে।
> Deploy/test সফল — এমন দাবি করা হয় নাই; নিচের ধাপ শেষ করে নিজে check করবে।

## ১. Firebase project (free Spark plan)
1. https://console.firebase.google.com → Add project → নাম `xeno-knoxs-id`।
2. Authentication → Get started → Sign-in method → **Email/Password** enable করো।
3. Firestore Database → Create database → Production mode → region বাছো।
4. Project settings → Your apps → Web app যোগ করো → config-এর মানগুলা নোট করো
   (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId)।
   এগুলা public web config, browser-এ গেলেও rules data রক্ষা করে।
5. Firestore → Rules ট্যাবে `firestore.rules`-এর লেখা paste করে Publish করো।
   (বা Firebase CLI: `firebase deploy --only firestore:rules,firestore:indexes`)
6. App Check → Android app register করে Play Integrity, Web app-এ reCAPTCHA v3 চালু করো।
   প্রথমে monitoring mode-এ রাখো, ঠিকঠাক হলে enforcement চালু করো।

## ২. Service account (SECRET)
1. Project settings → Service accounts → Generate new private key → JSON download।
2. এই file কখনো GitHub/APK/chat-এ দিবে না। শুধু Vercel env variable-এ বসবে।

## ৩. প্রথম admin বানাও
1. Authentication → Users → Add user → তোমার email + শক্ত password।
2. নিজের computer-এ:
   ```
   cd xeno-knoxs-server/backend && npm install
   FIREBASE_SERVICE_ACCOUNT_JSON="$(cat /path/service-account.json)" \
     node scripts/set-admin.js tomar@email.com superadmin
   ```

## ৪. Vercel-এ admin panel
1. https://vercel.com → Add New Project → এই GitHub repo import করো।
2. **Root Directory: `xeno-knoxs-server/admin-panel`** বাছো। Framework: Other।
3. Environment Variables-এ `admin-panel/.env.example`-এর নামগুলা বসাও:
   `FIREBASE_WEB_*` (ধাপ ১.৪), `FIREBASE_SERVICE_ACCOUNT_JSON` (ধাপ ২-এর JSON পুরাটা),
   `APP_CHECK_ENFORCE=false` (পরে true), দরকার হলে `FIREBASE_APPCHECK_SITE_KEY`।
4. Deploy → panel link খুলে admin email/password দিয়ে login করো।
5. Firebase Console → Authentication → Settings → Authorized domains-এ
   তোমার `*.vercel.app` domain যোগ করো (নাহলে login আটকাবে)।

## ৫. বিকল্প: নিজের server-এ backend
```
cd xeno-knoxs-server/backend && npm install
FIREBASE_SERVICE_ACCOUNT_JSON=... ADMIN_ORIGIN=https://tomar-panel.vercel.app npm start
```

## ৬. Check list
- [ ] Normal user register/login হয়, নিজের profile ছাড়া অন্যেরটা দেখে না
- [ ] Admin panel-এ total/active/banned ঠিক দেখায়
- [ ] Ban করলে ওই user login করতে পারে না, unban-এ পারে
- [ ] Maintenance ON করলে app-এ message দেখায় (integration-এর পর)
- [ ] প্রতিটা admin action Audit Logs-এ আসে
