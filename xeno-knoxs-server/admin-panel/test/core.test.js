const { test } = require('node:test');
const assert = require('node:assert');
const { sanitizeConfig, filterUsers, isRole, isStatus } = require('../lib/core');

test('roles and statuses', () => {
  assert.ok(isRole('superadmin') && !isRole('root'));
  assert.ok(isStatus('banned') && !isStatus('deleted'));
});
test('sanitizeConfig keeps only known safe fields', () => {
  const c = sanitizeConfig({ maintenanceMode: true, minSupportedVersionCode: 5,
    updateUrl: 'https://example.com/app', evil: 'x', features: { wallet: true, bad: 'yes' } });
  assert.deepEqual(c, { maintenanceMode: true, minSupportedVersionCode: 5,
    updateUrl: 'https://example.com/app', features: { wallet: true } });
  assert.throws(() => sanitizeConfig({ updateUrl: 'http://insecure.example' }));
});
test('filterUsers search/status/role', () => {
  const users = [{ uid: '1', email: 'a@x.com', status: 'active', role: 'user' },
                 { uid: '2', email: 'b@x.com', status: 'banned', role: 'admin' }];
  assert.equal(filterUsers(users, { search: 'a@' }).length, 1);
  assert.equal(filterUsers(users, { status: 'banned' })[0].uid, '2');
  assert.equal(filterUsers(users, { role: 'admin' }).length, 1);
});
