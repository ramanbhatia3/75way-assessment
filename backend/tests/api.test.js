process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const request = require('supertest');

const { app } = require('../app');
const Table = require('../models/Table');
const User = require('../models/User');
const Reservation = require('../models/Reservation');

function extractCookie(setCookieHeaders, name) {
  if (!setCookieHeaders) return null;
  for (const header of setCookieHeaders) {
    const part = header.split(';')[0];
    if (part.startsWith(`${name}=`)) {
      return decodeURIComponent(part.slice(name.length + 1));
    }
  }
  return null;
}

function getFutureDate() {
  const d = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

describe('Dining Reservation API', () => {
  let table;
  let guestAgent;
  let guestCsrf;
  let hostAgent;
  let hostCsrf;
  const futureDate = getFutureDate();

  before(async () => {
    const baseUri = process.env.MONGODB_TEST_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/dining-reservation';
    const testUri = baseUri.includes('dining-reservation-test')
      ? baseUri
      : baseUri.replace(/\/([^/?]+)(\?|$)/, '/$1-test$2');

    await mongoose.connect(testUri);
    await Promise.all([
      Table.deleteMany({}),
      User.deleteMany({}),
      Reservation.deleteMany({}),
    ]);

    table = await Table.create({ number: 1, capacity: 4, enabled: true });

    const hostHash = await bcrypt.hash('hostpass123', 10);
    await User.create({
      email: 'host@test.com',
      passwordHash: hostHash,
      role: 'host',
    });

    guestAgent = request.agent(app);
    hostAgent = request.agent(app);
  });

  after(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  it('sets Helmet security headers', async () => {
    const res = await request(app).get('/');
    assert.equal(res.status, 200);
    assert.ok(res.headers['x-content-type-options']);
  });

  it('public signup creates guest role only and sets httpOnly + CSRF cookies', async () => {
    const csrfRes = await guestAgent.get('/api/auth/csrf');
    guestCsrf = extractCookie(csrfRes.headers['set-cookie'], 'csrfToken');
    assert.ok(guestCsrf);

    const res = await guestAgent
      .post('/api/auth/signup')
      .set('x-csrf-token', guestCsrf)
      .send({ email: 'guest@test.com', password: 'password123', role: 'host' });

    assert.equal(res.status, 201);
    assert.equal(res.body.user.role, 'guest');
    guestCsrf = extractCookie(res.headers['set-cookie'], 'csrfToken') || guestCsrf;

    const meRes = await guestAgent.get('/api/auth/me');
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.user.role, 'guest');
  });

  it('rejects state-changing requests without CSRF token', async () => {
    const res = await guestAgent
      .post('/api/reservations')
      .send({
        tableId: table._id.toString(),
        date: futureDate,
        slot: '19:00',
        partySize: 2,
        guestName: 'No CSRF',
      });

    assert.equal(res.status, 403);
  });

  it('enforces role-based access control (guest cannot access host routes)', async () => {
    const floorRes = await guestAgent.get(`/api/floor?date=${futureDate}&slot=19:00`);
    assert.equal(floorRes.status, 403);

    const tableRes = await guestAgent
      .post('/api/tables')
      .set('x-csrf-token', guestCsrf)
      .send({ number: 2, capacity: 4 });
    assert.equal(tableRes.status, 403);
  });

  it('host can log in and access host routes', async () => {
    const csrfRes = await hostAgent.get('/api/auth/csrf');
    hostCsrf = extractCookie(csrfRes.headers['set-cookie'], 'csrfToken');

    const loginRes = await hostAgent
      .post('/api/auth/login')
      .set('x-csrf-token', hostCsrf)
      .send({ email: 'host@test.com', password: 'hostpass123' });

    assert.equal(loginRes.status, 200);
    assert.equal(loginRes.body.user.role, 'host');
    hostCsrf = extractCookie(loginRes.headers['set-cookie'], 'csrfToken') || hostCsrf;

    const floorRes = await hostAgent.get(`/api/floor?date=${futureDate}&slot=19:00`);
    assert.equal(floorRes.status, 200);
    assert.equal(floorRes.body.floor.length, 1);
  });

  it('prevents double booking with 409 and handles arrive -> clear status changes', async () => {
    const bookRes = await guestAgent
      .post('/api/reservations')
      .set('x-csrf-token', guestCsrf)
      .send({
        tableId: table._id.toString(),
        date: futureDate,
        slot: '19:00',
        partySize: 2,
        guestName: 'Alice',
      });

    assert.equal(bookRes.status, 201);
    const reservationId = bookRes.body.reservation._id;

    // Double booking should return 409
    const dupRes = await guestAgent
      .post('/api/reservations')
      .set('x-csrf-token', guestCsrf)
      .send({
        tableId: table._id.toString(),
        date: futureDate,
        slot: '19:00',
        partySize: 2,
        guestName: 'Bob',
      });
    assert.equal(dupRes.status, 409);

    // Host marks arrived -> seated
    const arriveRes = await hostAgent
      .patch(`/api/reservations/${reservationId}/arrive`)
      .set('x-csrf-token', hostCsrf);
    assert.equal(arriveRes.status, 200);
    assert.equal(arriveRes.body.reservation.status, 'seated');

    // Marking arrived again should fail (400)
    const arriveAgain = await hostAgent
      .patch(`/api/reservations/${reservationId}/arrive`)
      .set('x-csrf-token', hostCsrf);
    assert.equal(arriveAgain.status, 400);

    // Host clears -> cleared, active=false
    const clearRes = await hostAgent
      .patch(`/api/reservations/${reservationId}/clear`)
      .set('x-csrf-token', hostCsrf);
    assert.equal(clearRes.status, 200);
    assert.equal(clearRes.body.reservation.status, 'cleared');
    assert.equal(clearRes.body.reservation.active, false);

    // Table can now be booked again
    const rebookRes = await guestAgent
      .post('/api/reservations')
      .set('x-csrf-token', guestCsrf)
      .send({
        tableId: table._id.toString(),
        date: futureDate,
        slot: '19:00',
        partySize: 2,
        guestName: 'Charlie',
      });
    assert.equal(rebookRes.status, 201);
  });

  it('enforces rate limits with 429 and Retry-After header on login and bookings', async () => {
    // Login limiter: 5 failed attempts per 15 min
    const loginAgent = request.agent(app);
    const csrfRes = await loginAgent.get('/api/auth/csrf');
    const csrf = extractCookie(csrfRes.headers['set-cookie'], 'csrfToken');

    for (let i = 0; i < 5; i++) {
      const r = await loginAgent
        .post('/api/auth/login')
        .set('x-csrf-token', csrf)
        .send({ email: 'nobody@test.com', password: 'wrongpassword' });
      assert.equal(r.status, 401);
    }
    const blockedLogin = await loginAgent
      .post('/api/auth/login')
      .set('x-csrf-token', csrf)
      .send({ email: 'nobody@test.com', password: 'wrongpassword' });
    assert.equal(blockedLogin.status, 429);
    assert.ok(blockedLogin.headers['retry-after']);
    assert.ok(blockedLogin.body.error);

    // Booking limiter: 10 per 15 min keyed by user ID (guestAgent already made 3 bookings above)
    for (let i = 0; i < 7; i++) {
      await guestAgent
        .post('/api/reservations')
        .set('x-csrf-token', guestCsrf)
        .send({});
    }
    const blockedBooking = await guestAgent
      .post('/api/reservations')
      .set('x-csrf-token', guestCsrf)
      .send({});
    assert.equal(blockedBooking.status, 429);
    assert.ok(blockedBooking.headers['retry-after']);
    assert.ok(blockedBooking.body.error);
  });

  it('records audit logs, enforces host-only access, and excludes sensitive data', async () => {
    // Guest cannot access /api/audit
    const guestAudit = await guestAgent.get('/api/audit');
    assert.equal(guestAudit.status, 403);

    // Host can access /api/audit
    const hostAudit = await hostAgent.get('/api/audit?limit=50');
    assert.equal(hostAudit.status, 200);
    assert.ok(Array.isArray(hostAudit.body.logs));
    assert.ok(hostAudit.body.logs.length > 0);

    // Sensitive data must never be stored in audit logs
    const serialized = JSON.stringify(hostAudit.body.logs).toLowerCase();
    assert.ok(!serialized.includes('password123'));
    assert.ok(!serialized.includes('hostpass123'));
  });
});
