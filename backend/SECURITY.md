# Knox ID Security

Knox ID is an original XENO Technology digital ID wallet for the user's own
cards and documents. It is **not** a government app, does not impersonate
Absher or any national ID system, and never connects to a government server.

## Never store
- Government passwords, OTPs, Absher/Iqama credentials
- Full official ID numbers in plain text
- Bank card PINs or passwords

## How data is protected
- Login required (Supabase Auth / Firebase Auth)
- Row Level Security / Firestore rules: each user sees only own rows
- Private storage bucket, signed short-time download links only
- Sensitive card details encrypted on the phone (AES-GCM, key in Android
  Keystore) before upload; server stores only `encrypted_payload`
- App lock: fingerprint / PIN on the phone
- Share links expire and can be revoked; only a token hash is stored

## Keys
- Anon/public key may ship in the app (RLS protects data)
- service_role / admin key: never in app, never in GitHub, never in chat
- `.env` stays local; only `.env.example` is committed
