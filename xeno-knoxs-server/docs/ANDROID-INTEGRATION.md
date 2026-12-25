# Android integration (com.xeno.knoxsid)

> First audit the existing app source/API. Do not claim compatibility, and do
> not change app name/logo/UI/features, until that audit is done. This guide is
> the target integration for the owner's own account system only — no
> government service, no surveillance, no hidden device access.

## Gradle (app module)
```kotlin
dependencies {
  implementation(platform("com.google.firebase:firebase-bom:33.1.2"))
  implementation("com.google.firebase:firebase-auth-ktx")
  implementation("com.google.firebase:firebase-firestore-ktx")
  implementation("com.google.firebase:firebase-appcheck-playintegrity")
}
```
Add your own `google-services.json` (package `com.xeno.knoxsid`) locally;
it is git-ignored here. Never put the service-account JSON in the APK.

## App Check (Application.onCreate)
```kotlin
FirebaseApp.initializeApp(this)
FirebaseAppCheck.getInstance().installAppCheckProviderFactory(
    PlayIntegrityAppCheckProviderFactory.getInstance())
```

## Register / login + profile document
```kotlin
val auth = FirebaseAuth.getInstance()
val db = FirebaseFirestore.getInstance()
// after createUserWithEmailAndPassword succeeds:
val user = auth.currentUser!!
db.collection("users").document(user.uid).set(mapOf(
  "email" to user.email, "displayName" to "", "role" to "user",
  "status" to "active",
  "createdAt" to FieldValue.serverTimestamp(),
  "lastLoginAt" to FieldValue.serverTimestamp()))
// on each login: update lastLoginAt only (rules allow that field)
```
Password reset: `auth.sendPasswordResetEmail(email)`.

## Startup checks (read app_config/main + own users/{uid})
- `maintenanceMode == true` → show `maintenanceMessage`, block entry.
- `BuildConfig.VERSION_CODE < minSupportedVersionCode` → force-update screen
  with `updateUrl`.
- `serviceAvailable == false` → service unavailable screen.
- Own `status` is `suspended`/`banned` → sign out + show notice.
  (Banned users are also disabled in Firebase Auth by the backend.)
- Show active `announcements` + `announcementMessage` in the app.

Session: Firebase Auth persists the session; call `auth.signOut()` on logout.
Banned/suspended tokens are revoked server-side on ban/suspend.
