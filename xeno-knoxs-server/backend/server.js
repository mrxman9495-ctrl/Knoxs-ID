'use strict';
/* Standalone backend API (alternative to Vercel functions).
   Same privileged handlers as admin-panel/api, mounted on Express.
   Run: npm install && FIREBASE_SERVICE_ACCOUNT_JSON=... npm start */
const express = require('express');
const app = express();
app.use(express.json({ limit: '64kb' }));
app.use((req, res, next) => { // admin panel is same-origin on Vercel; lock CORS here
  const origin = process.env.ADMIN_ORIGIN;
  if (origin) { res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type, X-Firebase-AppCheck');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,OPTIONS'); }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});
const api = name => require('../admin-panel/api/' + name);
app.get('/api/config', api('config'));
app.get('/api/health', api('health'));
app.get('/api/stats', api('stats'));
app.get('/api/users', api('users'));
app.post('/api/users-action', api('users-action'));
app.all('/api/app-config', api('app-config'));
app.all('/api/announcements', api('announcements'));
app.get('/api/audit-logs', api('audit-logs'));
const port = process.env.PORT || 8080;
app.listen(port, () => console.log('KNOXS ID backend on :' + port));
