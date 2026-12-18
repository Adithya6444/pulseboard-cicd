const request = require('supertest');
const app = require('../src/app');

describe('PulseBoard API', () => {
  test('GET /health returns status', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('GET / serves UI', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
    expect(res.text).toContain('PulseBoard CI/CD');
  });

  test('POST /api/tasks creates and GET /api/tasks lists', async () => {
    const created = await request(app)
      .post('/api/tasks')
      .send({ title: 'Set up webhook', type: 'task' });
    expect(created.statusCode).toBe(201);
    expect(created.body.status).toBe('open');

    const list = await request(app).get('/api/tasks');
    expect(list.statusCode).toBe(200);
    expect(list.body.tasks.length).toBe(1);
  });

  test('POST /api/tasks rejects invalid payload', async () => {
    const res = await request(app).post('/api/tasks').send({});
    expect(res.statusCode).toBe(400);
  });

  test('unknown API route returns JSON 404', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.statusCode).toBe(404);
  });
});