# Knox ID API structure

Backend choice: **Supabase (free tier)** recommended. Firebase rules are also
included as an alternative. The app talks to Supabase directly with the
public anon key + user login token; Row Level Security protects the data.
Never put the service_role key in the app.

## Auth
- `POST /auth/v1/signup` — email + password sign up
- `POST /auth/v1/token?grant_type=password` — login
- `POST /auth/v1/logout` — logout

## Data (PostgREST, base: `/rest/v1/`)
| কাজ | Method | Path |
|---|---|---|
| নিজের profile | GET/PATCH | `/profiles?id=eq.<uid>` |
| Card list | GET | `/wallet_cards?order=sort_order.asc` |
| Card যোগ | POST | `/wallet_cards` |
| Card edit | PATCH | `/wallet_cards?id=eq.<id>` |
| Card delete | DELETE | `/wallet_cards?id=eq.<id>` |
| Document list | GET | `/documents?order=created_at.desc` |
| Document metadata যোগ | POST | `/documents` |
| Share link বানানো | POST | `/share_links` |
| Share link বন্ধ | PATCH | `/share_links?id=eq.<id>` (`revoked_at`) |

Headers: `apikey: <anon key>`, `Authorization: Bearer <user token>`

## Files (Storage)
- Upload: `POST /storage/v1/object/knox-documents/<uid>/<file>`
- Download (signed, short time): `POST /storage/v1/object/sign/knox-documents/<uid>/<file>`
- Bucket private, public link নাই।

## Rules
- Sensitive card detail phone-এ encrypt করে `encrypted_payload`-এ পাঠাতে হবে।
- সরকারি password, OTP, Absher/Iqama তথ্য এই backend-এ কখনো না।
- Share link-এ শুধু নিজের contact card, মেয়াদ শেষ হলে বন্ধ।
