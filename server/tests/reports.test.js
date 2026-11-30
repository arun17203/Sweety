import request from 'supertest';
import app from '../src/app.js';
import { disconnectDatabase, resetDatabase } from './setup.js';

async function registerAndGetToken(email) {
  const res = await request(app).post('/api/auth/register').send({
    name: 'Report Patient',
    email,
    password: 'Password123',
  });
  return res.body.data.token;
}

async function addReading(token, date, slot, value) {
  const res = await request(app)
    .post('/api/readings')
    .set('Authorization', `Bearer ${token}`)
    .send({ date, slot, value });
  expect(res.status).toBe(201);
}

describe('Reports API', () => {
  let token;

  beforeEach(async () => {
    await resetDatabase();
    token = await registerAndGetToken('reports@example.com');
  });

  afterAll(async () => {
    await resetDatabase();
    await disconnectDatabase();
  });

  test('returns empty report statistics when no readings exist', async () => {
    const dailyRes = await request(app)
      .get('/api/reports/daily?date=2026-10-15')
      .set('Authorization', `Bearer ${token}`);

    expect(dailyRes.status).toBe(200);
    expect(dailyRes.body.data).toEqual({
      date: '2026-10-15',
      highest: null,
      lowest: null,
      average: null,
      count: 0,
      readings: [],
    });
  });

  test('calculates single reading and multiple readings accurately with 1 decimal average', async () => {
    await addReading(token, '2026-10-15', 'Morning (fasting)', 95);

    const singleRes = await request(app)
      .get('/api/reports/daily?date=2026-10-15')
      .set('Authorization', `Bearer ${token}`);

    expect(singleRes.body.data).toMatchObject({
      date: '2026-10-15',
      highest: 95,
      lowest: 95,
      average: 95,
      count: 1,
    });

    await addReading(token, '2026-10-15', 'After breakfast', 142);
    await addReading(token, '2026-10-15', 'After lunch', 160);

    const multiRes = await request(app)
      .get('/api/reports/daily?date=2026-10-15')
      .set('Authorization', `Bearer ${token}`);

    // (95 + 142 + 160) / 3 = 132.333... -> 132.3
    expect(multiRes.body.data).toMatchObject({
      date: '2026-10-15',
      highest: 160,
      lowest: 95,
      average: 132.3,
      count: 3,
    });
    expect(multiRes.body.data.readings).toHaveLength(3);
  });

  test('enforces month-to-date and previous-month boundaries', async () => {
    // Previous month (September 2026)
    await addReading(token, '2026-09-01', 'Morning (fasting)', 90);
    await addReading(token, '2026-09-30', 'After dinner', 130);

    // Month-to-date (1 Oct - 15 Oct 2026)
    await addReading(token, '2026-10-01', 'Morning (fasting)', 100);
    await addReading(token, '2026-10-15', 'After lunch', 150);

    // Outside month-to-date (16 Oct 2026)
    await addReading(token, '2026-10-16', 'Morning (fasting)', 210);

    const mtdRes = await request(app)
      .get('/api/reports/month-to-date?date=2026-10-15')
      .set('Authorization', `Bearer ${token}`);

    expect(mtdRes.status).toBe(200);
    expect(mtdRes.body.data).toEqual({
      startDate: '2026-10-01',
      endDate: '2026-10-15',
      highest: 150,
      lowest: 100,
      average: 125,
      count: 2,
    });

    const monthlyRes = await request(app)
      .get('/api/reports/monthly?date=2026-10-15')
      .set('Authorization', `Bearer ${token}`);

    expect(monthlyRes.status).toBe(200);
    expect(monthlyRes.body.data).toEqual({
      startDate: '2026-09-01',
      endDate: '2026-09-30',
      highest: 130,
      lowest: 90,
      average: 110,
      count: 2,
    });
  });

  test('handles year change (Jan -> Dec) and leap year (Mar -> Feb 29 vs Feb 28)', async () => {
    // Year change: Dec 2025 when selected date is Jan 2026
    await addReading(token, '2025-12-01', 'Morning (fasting)', 88);
    await addReading(token, '2025-12-31', 'After dinner', 142);

    const janMonthlyRes = await request(app)
      .get('/api/reports/monthly?date=2026-01-15')
      .set('Authorization', `Bearer ${token}`);

    expect(janMonthlyRes.status).toBe(200);
    expect(janMonthlyRes.body.data).toEqual({
      startDate: '2025-12-01',
      endDate: '2025-12-31',
      highest: 142,
      lowest: 88,
      average: 115,
      count: 2,
    });

    // Leap year: Feb 2024 (29 days)
    await addReading(token, '2024-02-29', 'Morning (fasting)', 104);
    const leapMonthlyRes = await request(app)
      .get('/api/reports/monthly?date=2024-03-10')
      .set('Authorization', `Bearer ${token}`);

    expect(leapMonthlyRes.status).toBe(200);
    expect(leapMonthlyRes.body.data).toEqual({
      startDate: '2024-02-01',
      endDate: '2024-02-29',
      highest: 104,
      lowest: 104,
      average: 104,
      count: 1,
    });

    // Non-leap year: Feb 2025 (28 days)
    await addReading(token, '2025-02-28', 'Morning (fasting)', 112);
    const nonLeapMonthlyRes = await request(app)
      .get('/api/reports/monthly?date=2025-03-10')
      .set('Authorization', `Bearer ${token}`);

    expect(nonLeapMonthlyRes.status).toBe(200);
    expect(nonLeapMonthlyRes.body.data).toEqual({
      startDate: '2025-02-01',
      endDate: '2025-02-28',
      highest: 112,
      lowest: 112,
      average: 112,
      count: 1,
    });
  });
});
