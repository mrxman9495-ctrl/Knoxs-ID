# Database structure (Cloud Firestore)

## users/{uid}
| field | type | written by | notes |
|---|---|---|---|
| email | string | app on register / backend | must match Auth email |
| displayName, photoUrl, fcmToken | string | owner (rules-limited) | profile only |
| role | `user`\|`admin`\|`superadmin` | backend only | client cannot change |
| status | `active`\|`suspended`\|`banned` | backend only | ban also disables Auth user |
| createdAt, lastLoginAt, updatedAt | timestamp | app/backend | registration + last login |
| updatedBy | string | backend | admin uid who changed it |

## admins/{uid}
`email`, `role` (`admin`\|`superadmin`), `active` (bool), `createdAt`, `updatedAt`, `updatedBy`.
Client read: own record only. Writes: backend only.

## app_config/main
`maintenanceMode` bool, `maintenanceMessage`, `registrationEnabled` bool,
`serviceAvailable` bool, `minSupportedVersionCode` int, `latestVersionName`,
`updateUrl` (https), `announcementMessage`, `features` map<string,bool>,
`updatedAt`, `updatedBy`. Public read (app needs it before login), backend-only write.

## announcements/{id}
`title`, `message`, `active` bool, `createdAt`, `createdBy`, `updatedAt`.
Signed-in read when active. Backend-only write.

## audit_logs/{id}
`actorUid`, `actorEmail`, `actorRole`, `action`, `targetUid`, `details` map, `createdAt`.
Written by backend on every admin action. Admin read only, never client-written.

Permissions summary: see `../firestore.rules`. Storage (optional): `../firebase/storage.rules`.
