import request from 'supertest';
import app from '../src/app.js';
import { disconnectDatabase, getOffsetDateString, resetDatabase } from './setup.js';

async function registerAndGetToken(email, name = 'Test Patient') {
  const res = await request(app).post('/api/auth/register').send({
    name,
    email,
    password: 'Password123',
  });
  return res.body.data.token;
}

describe('Readings API', () => {
  let token;
  const today = getOffsetDateString(0);

  beforeEach(async () => {
    await resetDatabase();
    token = await registerAndGetToken('patient1@example.com');
  });

  afterAll(async () => {
    await resetDatabase();
    await disconnectDatabase();
  });

  test('creates a valid reading successfully', async () => {
    const res = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        date: today,
        slot: 'Morning (fasting)',
        value: 105,
      });

    expect(res.status).toBe(201);
    expect(res.body.data.reading.date).toBe(today);
    expect(res.body.data.reading.slot).toBe('Morning (fasting)');
    expect(res.body.data.reading.value).toBe(105);
  });

  test('rejects missing glucose value with exact error message', async () => {
    const res = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        date: today,
        slot: 'Morning (fasting)',
        value: '',
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Please enter a glucose value.');
  });

  test('rejects values below 40 and above 600 with exact error message', async () => {
    const lowRes = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        date: today,
        slot: 'Morning (fasting)',
        value: 39,
      });

    expect(lowRes.status).toBe(400);
    expect(lowRes.body.message).toBe('Value must be between 40 and 600 mg/dl.');

    const highRes = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        date: today,
        slot: 'Morning (fasting)',
        value: 601,
      });

    expect(highRes.status).toBe(400);
    expect(highRes.body.message).toBe('Value must be between 40 and 600 mg/dl.');
  });

  test('rejects decimal glucose values', async () => {
    const res = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        date: today,
        slot: 'Morning (fasting)',
        value: 112.5,
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Value must be between 40 and 600 mg/dl.');
  });

  test('rejects future dates with exact error message', async () => {
    const tomorrow = getOffsetDateString(1);
    const res = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        date: tomorrow,
        slot: 'Morning (fasting)',
        value: 110,
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Date cannot be in the future.');
  });

  test('rejects duplicate slot on the same date using the selected slot name', async () => {
    await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        date: today,
        slot: 'After lunch',
        value: 145,
      });

    const res = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        date: today,
        slot: 'After lunch',
        value: 150,
      });

    expect(res.status).toBe(409);
    expect(res.body.message).toBe('You already have an After lunch reading for this date.');
  });

  test('enforces maximum of 4 readings per day and allows editing when 4 readings exist', async () => {
    const slots = ['Morning (fasting)', 'After breakfast', 'After lunch', 'After dinner'];
    let lastCreatedId;

    for (const slot of slots) {
      const created = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ date: today, slot, value: 120 });
      expect(created.status).toBe(201);
      lastCreatedId = created.body.data.reading.id;
    }

    const fifthRes = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: today, slot: 'Morning (fasting)', value: 110 });

    expect(fifthRes.status).toBe(400);
    expect(fifthRes.body.message).toBe('You can add only 4 readings per day.');

    // Editing an existing reading on a full 4-reading day must succeed
    const editRes = await request(app)
      .put(`/api/readings/${lastCreatedId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        date: today,
        slot: 'After dinner',
        value: 132,
      });

    expect(editRes.status).toBe(200);
    expect(editRes.body.data.reading.value).toBe(132);
  });

  test('handles simultaneous requests safely without exceeding 4 readings per day', async () => {
    const slots = ['Morning (fasting)', 'After breakfast', 'After lunch', 'After dinner'];
    for (const slot of slots.slice(0, 3)) {
      await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ date: today, slot, value: 115 });
    }

    const [resA, resB] = await Promise.all([
      request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ date: today, slot: 'After dinner', value: 130 }),
      request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ date: today, slot: 'After dinner', value: 140 }),
    ]);

    const statuses = [resA.status, resB.status].sort();
    expect(statuses).toEqual([201, 400]);

    const listRes = await request(app)
      .get('/api/readings')
      .set('Authorization', `Bearer ${token}`);
    expect(listRes.body.data.readings).toHaveLength(4);
  });

  test('deletes a reading and prevents unauthorized access to another user readings', async () => {
    const createRes = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        date: today,
        slot: 'Morning (fasting)',
        value: 99,
      });

    const readingId = createRes.body.data.reading.id;
    const otherToken = await registerAndGetToken('patient2@example.com', 'Other Patient');

    const otherListRes = await request(app)
      .get('/api/readings')
      .set('Authorization', `Bearer ${otherToken}`);
    expect(otherListRes.status).toBe(200);
    expect(otherListRes.body.data.readings).toHaveLength(0);

    const otherEditRes = await request(app)
      .put(`/api/readings/${readingId}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({
        date: today,
        slot: 'Morning (fasting)',
        value: 150,
      });
    expect(otherEditRes.status).toBe(403);

    const otherDeleteRes = await request(app)
      .delete(`/api/readings/${readingId}`)
      .set('Authorization', `Bearer ${otherToken}`);
    expect(otherDeleteRes.status).toBe(403);

    const ownerDeleteRes = await request(app)
      .delete(`/api/readings/${readingId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(ownerDeleteRes.status).toBe(200);

    const ownerListRes = await request(app)
      .get('/api/readings')
      .set('Authorization', `Bearer ${token}`);
    expect(ownerListRes.body.data.readings).toHaveLength(0);
  });
});
