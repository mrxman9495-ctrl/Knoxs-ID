# Knox ID Backend (Free)

নিজের digital ID wallet-এর জন্য free database + backend starter।
এটা সরকারি app না, Absher/Iqama-র সাথে কোনো যোগ নাই।
সরকারি password, OTP, আসল Iqama তথ্য এখানে কখনো রাখা যাবে না।

## কোনটা নেবো?
**Supabase** — free tier-এ database, login, file storage সব একসাথে।
Firebase চাইলে `firebase/` folder-এ rules দেওয়া আছে।

## Supabase setup — ধাপে ধাপে
1. supabase.com-এ নিজের Gmail দিয়ে free account খোলো।
2. **New project** বানাও, নাম দাও `knox-id`, database password নিজের কাছে রাখো (chat-এ পাঠাবে না)।
3. বামে **SQL Editor** খোলো।
4. `supabase/schema.sql` পুরাটা copy করে paste করে **Run** চাপো।
5. আবার SQL Editor-এ `supabase/storage.sql` চালাও (private file bucket হবে)।
6. **Authentication → Providers**-এ Email চালু রাখো।
7. **Project Settings → API** থেকে Project URL আর anon public key নাও।
8. App-এর settings-এ ওই URL + anon key বসাও। service_role key app-এ কখনো না।

## Folder
- `supabase/schema.sql` — table + security policy (নিজের data শুধু নিজে)
- `supabase/storage.sql` — private document bucket
- `firebase/firestore.rules`, `firebase/storage.rules` — Firebase বিকল্প
- `api/API.md` — কোন screen কোন API ডাকবে
- `.env.example` — key রাখার নমুনা (আসল key GitHub-এ না)
- `SECURITY.md` — নিরাপত্তার নিয়ম

## Table গুলা
- `profiles` — user-এর নাম/ছবি
- `wallet_cards` — নিজের card (membership, loyalty, business, custom)
- `documents` — নিজের document-এর তথ্য, file private storage-এ
- `share_links` — QR/link দিয়ে নিজের contact card share, মেয়াদসহ
- `audit_log` — নিজের account-এর কাজের হিসাব
