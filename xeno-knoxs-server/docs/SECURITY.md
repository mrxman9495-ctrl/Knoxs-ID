# Security rules for this project

- Service-account JSON = master key. Server env only (Vercel/backend).
  Never in APK, frontend, public GitHub, chat, or screenshots.
- Admin access is verified on the server for every API call
  (ID token + admin claim/`admins` doc). Hiding buttons is not security.
- `superadmin` only: delete account, change roles. Admins cannot act on
  their own account through the panel.
- Firestore Rules block clients from changing role/status/config/audit.
- Every admin action writes `audit_logs`.
- App Check: roll out in monitoring mode, then set `APP_CHECK_ENFORCE=true`
  and enable Firestore/Auth enforcement in Firebase Console.
- Rotate the service-account key if it ever leaks; check audit logs after.
- Own ID wallet only: no government/Absher impersonation, no collecting
  government passwords/OTPs, no hidden surveillance of user devices.
