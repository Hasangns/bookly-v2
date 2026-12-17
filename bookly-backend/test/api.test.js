// Bookly API testleri: node --test (Node 20+ ile gelir, ek paket gerekmez)
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const DB = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'bookly-test-')), 'db.json');
process.env.BOOKLY_DB_FILE = DB;
process.env.JWT_SECRET = 'test-secret';
const { app } = require('../server');

let server;
let base;

before(async () => {
  server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

async function call(method, url, { body, token } = {}) {
  const res = await fetch(base + url, {
    method,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json().catch(() => ({})) };
}
const login = async (email, password) => (await call('POST', '/api/auth/login', { body: { email, password } })).data.token;
const register = async (email) =>
  (await call('POST', '/api/auth/register', { body: { name: 'Test', email, password: '123456' } })).data.token;

function inHours(h) {
  const d = new Date(Date.now() + h * 3600 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return { date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, timeSlot: `${pad(d.getHours())}:${pad(d.getMinutes())}` };
}

test('kimse kendini admin olarak kaydedemez', async () => {
  const r = await call('POST', '/api/auth/register', { body: { name: 'x', email: 'hacker@x.com', password: '123456', role: 'admin' } });
  assert.equal(r.status, 403);
});

test('yanlış şifreyle giriş yapılamaz, doğru şifreyle yapılır', async () => {
  const bad = await call('POST', '/api/auth/login', { body: { email: 'hasan.gunes@gmail.com', password: 'yanlis' } });
  assert.equal(bad.status, 401);
  assert.ok(await login('hasan.gunes@gmail.com', '123456'));
});

test('token olmadan randevular okunamaz', async () => {
  assert.equal((await call('GET', '/api/appointments')).status, 401);
});

test('aynı işletme, tarih ve saate ikinci randevu 409 alır', async () => {
  const token = await register('cakisma@test.com');
  const slot = { businessId: '7', serviceName: 'Test', price: 100, date: '2030-01-10', timeSlot: '10:00' };
  assert.equal((await call('POST', '/api/appointments', { body: slot, token })).status, 201);
  assert.equal((await call('POST', '/api/appointments', { body: slot, token })).status, 409);
});

test('başkasının randevusu iptal edilemez', async () => {
  const a = await register('sahip@test.com');
  const b = await register('baskasi@test.com');
  const { data } = await call('POST', '/api/appointments', {
    body: { businessId: '8', serviceName: 'Test', price: 100, date: '2030-02-01', timeSlot: '11:00' },
    token: a,
  });
  assert.equal((await call('DELETE', `/api/appointments/${data.appointment.id}`, { token: b })).status, 403);
});

test('müşteri son 2 saatte iptal edemez, işletme sahibi edebilir', async () => {
  const customer = await register('gec@test.com');
  const { data } = await call('POST', '/api/appointments', {
    body: { businessId: '1', serviceName: 'Kesim', price: 550, ...inHours(1) },
    token: customer,
  });
  const id = data.appointment.id;
  assert.equal((await call('DELETE', `/api/appointments/${id}`, { token: customer })).status, 409);
  const owner = await login('owner@nordatelier.com', '123456');
  assert.equal((await call('PUT', `/api/owner/appointments/${id}/status`, { body: { status: 'cancelled' }, token: owner })).status, 200);
});

test('işletme sahibi başka işletmenin randevusunu değiştiremez', async () => {
  const customer = await register('baska-isletme@test.com');
  const { data } = await call('POST', '/api/appointments', {
    body: { businessId: '9', serviceName: 'Test', price: 100, date: '2030-03-01', timeSlot: '12:00' },
    token: customer,
  });
  const owner = await login('owner@nordatelier.com', '123456'); // Nord Atelier = işletme 1
  const r = await call('PUT', `/api/owner/appointments/${data.appointment.id}/status`, { body: { status: 'completed' }, token: owner });
  assert.equal(r.status, 403);
});

test('işletme onayını yalnızca admin değiştirir ve kalıcıdır', async () => {
  const customer = await register('onay@test.com');
  assert.equal((await call('PUT', '/api/admin/businesses/5/verification', { body: { status: 'rejected' }, token: customer })).status, 403);
  const admin = await login('admin@bookly.com', 'admin123');
  assert.equal((await call('PUT', '/api/admin/businesses/5/verification', { body: { status: 'rejected' }, token: admin })).status, 200);
  assert.equal((await call('GET', '/api/businesses/verification')).data['5'], 'rejected');
});

test('kullanıcı hesabını silebilir, sonra giriş yapamaz', async () => {
  const token = await register('silinecek@test.com');
  assert.equal((await call('DELETE', '/api/auth/me', { token })).status, 200);
  const r = await call('POST', '/api/auth/login', { body: { email: 'silinecek@test.com', password: '123456' } });
  assert.equal(r.status, 401);
});
