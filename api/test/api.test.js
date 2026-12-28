import request from 'supertest';
import { loadConfig } from '../src/config.js';
import { createApp } from '../src/app.js';
import { User } from '../src/models/User.js';

const env = {
  MONGODB_URI: 'mongodb://localhost/x',
  JWT_SECRET: 'x'.repeat(40),
  CORS_ORIGINS: 'http://localhost:5173',
  BCRYPT_COST: '4',
  AUTH_RATE_LIMIT_MAX: '3',
};

function fakeUsers() {
  const rows = [];
  return {
    rows,
    findByEmail: async (e) => rows.find((r) => r.email === e) ?? null,
    findById: async (id) => rows.find((r) => r.id === id) ?? null,
    create: async (d) => {
      const row = { id: String(rows.length + 1), role: 'customer', ...d };
      rows.push(row);
      return row;
    },
  };
}
const make = (over = {}, ready = true) => {
  const users = fakeUsers();
  return { users, app: createApp({ config: loadConfig({ ...env, ...over }), users, isDbReady: () => ready }) };
};
const good = { name: 'Sam Tradie', email: 'Sam@Example.com', password: 'a-long-password' };

describe('config', () => {
  test('requires a strong secret and exact origins', () => {
    expect(() => loadConfig({ ...env, JWT_SECRET: 'short' })).toThrow('JWT_SECRET');
    expect(() => loadConfig({ ...env, CORS_ORIGINS: '*' })).toThrow('CORS_ORIGINS');
    expect(() => loadConfig({ ...env, MONGODB_URI: undefined })).toThrow('MONGODB_URI');
    expect(loadConfig(env)).toMatchObject({ PORT: 4000, COOKIE_SECURE: false, CORS_ORIGINS: ['http://localhost:5173'] });
  });
});

describe('health, headers and CORS', () => {
  test('health reflects the database', async () => {
    await request(make().app).get('/api/health').expect(200);
    await request(make({}, false).app).get('/api/health').expect(503);
  });
  test('allows only listed origins, with credentials', async () => {
    const { app } = make();
    const ok = await request(app).get('/api/health').set('Origin', 'http://localhost:5173');
    expect(ok.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(ok.headers['access-control-allow-credentials']).toBe('true');
    const no = await request(app).get('/api/health').set('Origin', 'http://evil.test');
    expect(no.headers['access-control-allow-origin']).toBeUndefined();
    expect(ok.headers['x-content-type-options']).toBe('nosniff');
  });
});

describe('register', () => {
  test('creates a customer, hashes the password and sets an httpOnly cookie', async () => {
    const { app, users } = make();
    const res = await request(app).post('/api/auth/register').send({ ...good, role: 'admin' }).expect(201);
    expect(res.body.user).toMatchObject({ email: 'sam@example.com', role: 'customer' });
    expect(JSON.stringify(res.body)).not.toMatch(/password/i);
    expect(users.rows[0].passwordHash).not.toBe(good.password);
    expect(res.headers['set-cookie'][0]).toMatch(/av_token=.*HttpOnly.*SameSite=Lax/);
  });
  test('rejects weak input and duplicates', async () => {
    const { app } = make();
    const bad = await request(app).post('/api/auth/register').send({ ...good, password: 'short', email: 'nope' }).expect(400);
    expect(Object.keys(bad.body.fields)).toEqual(expect.arrayContaining(['password', 'email']));
    await request(app).post('/api/auth/register').send(good).expect(201);
    await request(app).post('/api/auth/register').send({ ...good, email: 'sam@example.com' }).expect(409);
  });
});

describe('login and session', () => {
  test('logs in, returns the user on /me, and logs out', async () => {
    const { app } = make();
    await request(app).post('/api/auth/register').send(good);
    const agent = request.agent(app);
    await agent.post('/api/auth/login').send({ email: 'SAM@example.com', password: good.password }).expect(200);
    const me = await agent.get('/api/auth/me').expect(200);
    expect(me.body.user.name).toBe('Sam Tradie');
    await agent.post('/api/auth/logout').expect(204);
    await agent.get('/api/auth/me').expect(401);
  });
  test('gives the same error for a wrong password and an unknown email', async () => {
    const { app } = make();
    await request(app).post('/api/auth/register').send(good);
    const a = await request(app).post('/api/auth/login').send({ email: good.email, password: 'wrong-password' }).expect(401);
    const b = await request(app).post('/api/auth/login').send({ email: 'who@example.com', password: 'wrong-password' }).expect(401);
    expect(a.body).toEqual(b.body);
  });
  test('rejects a missing or tampered token', async () => {
    const { app } = make();
    await request(app).get('/api/auth/me').expect(401);
    await request(app).get('/api/auth/me').set('Cookie', 'av_token=not.a.jwt').expect(401);
  });
});

test('rate limiter blocks repeated failed logins', async () => {
  const { app } = make();
  const attempt = () => request(app).post('/api/auth/login').send({ email: 'a@b.co', password: 'wrong-password' });
  for (let i = 0; i < 3; i += 1) await attempt().expect(401);
  await attempt().expect(429);
});

test('unknown routes and bad JSON return clean errors', async () => {
  const { app } = make();
  await request(app).get('/api/nope').expect(404);
  const res = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{').expect(400);
  expect(res.body).toEqual({ error: 'Bad request' });
});

test('User model enforces required fields, role values and hides the hash by default', () => {
  expect(new User({}).validateSync().errors).toHaveProperty('email');
  expect(new User({ name: 'a', email: 'a@b.co', passwordHash: 'h', role: 'boss' }).validateSync().errors).toHaveProperty('role');
  expect(new User({ name: 'a', email: 'A@B.co', passwordHash: 'h' }).validateSync()).toBeUndefined();
  expect(User.schema.path('passwordHash').options.select).toBe(false);
});
