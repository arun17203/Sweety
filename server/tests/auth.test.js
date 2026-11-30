import request from 'supertest';
import app from '../src/app.js';
import { disconnectDatabase, resetDatabase } from './setup.js';

describe('Authentication API', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await resetDatabase();
    await disconnectDatabase();
  });

  test('registers a new user successfully and returns JWT without passwordHash', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Arun Kumar',
      email: 'arun@example.com',
      password: 'Password123',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.email).toBe('arun@example.com');
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  test('rejects duplicate email registration', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Arun Kumar',
      email: 'arun@example.com',
      password: 'Password123',
    });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Another User',
      email: 'arun@example.com',
      password: 'Password456',
    });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  test('logs in an existing user with valid credentials', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Arun Kumar',
      email: 'arun@example.com',
      password: 'Password123',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'arun@example.com',
      password: 'Password123',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.passwordHash).toBeUndefined();

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${res.body.data.token}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe('arun@example.com');
  });

  test('rejects login with an incorrect password', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Arun Kumar',
      email: 'arun@example.com',
      password: 'Password123',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'arun@example.com',
      password: 'WrongPassword',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('rejects unauthenticated requests to protected endpoints', async () => {
    const meRes = await request(app).get('/api/auth/me');
    const readingsRes = await request(app).get('/api/readings');
    const reportsRes = await request(app).get('/api/reports/daily');

    expect(meRes.status).toBe(401);
    expect(readingsRes.status).toBe(401);
    expect(reportsRes.status).toBe(401);
  });
});
