# Architecture — XENO KNOXS ID

```
Android app (com.xeno.knoxsid)          Admin browser
  Firebase Auth (email/password)          Firebase Auth (admin login)
  Firestore (own profile, config read)    ID token
  App Check (Play Integrity)                    |
        |                                       v
        +--> Firestore Rules          Vercel: admin-panel/ (static UI + /api/*)
             (client limits)            or backend/ Express (same handlers)
                                                |
                                     Firebase Admin SDK (server secret)
                                                |
                                     Auth admin ops + Firestore writes
                                     + audit_logs for every admin action
```

- Privileged work (ban, delete, role, config) never runs in the app/browser.
  The API verifies the ID token, then checks admin claim / `admins/{uid}`.
- No hidden surveillance, no device access, no government/Absher impersonation.
  This is the owner's own ID-wallet account system only.
- Existing APK: appearance/features unchanged by this repo. Integration must be
  audited against the real app source/API first; compatibility is NOT claimed
  until that inspection happens (see ANDROID-INTEGRATION.md).
