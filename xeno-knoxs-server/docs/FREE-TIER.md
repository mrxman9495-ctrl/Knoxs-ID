# Free tier — what is free, what may cost

Free (Spark / Hobby) at small scale:
- Firebase Authentication email/password, Firestore reads/writes/storage
  within Spark daily quotas, App Check, Vercel Hobby hosting + functions.

Watch limits / may need paid billing (Blaze / Vercel Pro):
- Firestore usage beyond Spark quotas (many users, heavy dashboard polling).
- Cloud Functions are NOT used here on purpose (Blaze required) — the
  privileged API runs as Vercel functions / your own Express server instead.
- Phone/SMS auth, large Storage bandwidth, custom domains on some plans,
  Vercel usage beyond Hobby limits, Play Integrity high-volume calls.
- Check current quotas in Firebase/Vercel pricing pages before launch;
  quotas change and are not guaranteed here.
