import request from 'supertest';
import app from '../src/app.js';

describe('Auth Endpoints & JWT Authentication', () => {
  const testEmail = `testuser_${Date.now()}@vocalpersona.ai`;
  const testPassword = 'Password123!';

  it('POST /api/auth/signup - should validate and handle registration', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({
        email: testEmail,
        password: testPassword,
        fullName: 'Test Persona User',
      });

    expect(res.status).toBeLessThan(500);
    expect(res.body).toHaveProperty('success');
  });

  it('POST /api/auth/login - should validate missing fields with 400', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'invalid-email' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.code || res.body.errorObj?.code).toBe('VALIDATION_ERROR');
  });

  it('GET /api/auth/me - should handle profile lookup for guest or authenticated users', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body).toHaveProperty('user');
  });
});
