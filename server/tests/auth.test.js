const request = require('supertest');
const app = require('../src/app');
const { sequelize } = require('../src/config/database');
const User = require('../src/models/postgres/User');

describe('Authentication API', () => {
  beforeAll(async () => {
    // Connect to test database
    await sequelize.sync({ force: true });
  });

  afterAll(async () => {
    // Clean up
    await sequelize.close();
  });

  beforeEach(async () => {
    // Clear users before each test
    await User.destroy({ where: {}, force: true });
  });

  describe('POST /api/auth/register', () => {
    const validUser = {
      email: 'test@iiitm.ac.in',
      password: 'Test@1234',
      full_name: 'Test User',
      roll_number: '2021CS001',
      batch_year: 2021
    };

    it('should register a new user with valid data', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send(validUser)
        .expect(201);

      expect(response.body).toMatchObject({
        success: true,
        message: expect.stringContaining('registered successfully')
      });
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data.user.email).toBe(validUser.email);
    });

    it('should reject registration with duplicate email', async () => {
      // Register first user
      await request(app)
        .post('/api/auth/register')
        .send(validUser);

      // Attempt to register with same email
      const response = await request(app)
        .post('/api/auth/register')
        .send(validUser)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toMatch(/already exists/i);
    });

    it('should reject invalid email format', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({ ...validUser, email: 'invalid-email' })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should reject weak password', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({ ...validUser, password: 'weak' })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should reject missing required fields', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({ email: validUser.email })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/login', () => {
    const userCredentials = {
      email: 'test@iiitm.ac.in',
      password: 'Test@1234'
    };

    beforeEach(async () => {
      // Create and verify a user
      const user = await User.create({
        email: userCredentials.email,
        password_hash: userCredentials.password,
        full_name: 'Test User',
        roll_number: '2021CS001',
        batch_year: 2021,
        role: 'STUDENT',
        is_verified: true
      });
    });

    it('should login with valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send(userCredentials)
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        message: expect.stringContaining('successful')
      });
      expect(response.body.data).toHaveProperty('accessToken');
      expect(response.body.data).toHaveProperty('refreshToken');
      expect(response.body.data).toHaveProperty('user');
    });

    it('should reject invalid password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({ ...userCredentials, password: 'wrongpassword' })
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it('should reject non-existent user', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({ email: 'nonexistent@iiitm.ac.in', password: 'Test@1234' })
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it('should reject unverified user', async () => {
      // Create unverified user
      await User.create({
        email: 'unverified@iiitm.ac.in',
        password_hash: 'Test@1234',
        full_name: 'Unverified User',
        roll_number: '2021CS002',
        batch_year: 2021,
        role: 'STUDENT',
        is_verified: false
      });

      const response = await request(app)
        .post('/api/auth/login')
        .send({ email: 'unverified@iiitm.ac.in', password: 'Test@1234' })
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toMatch(/not verified/i);
    });
  });

  describe('GET /api/auth/me', () => {
    let accessToken;

    beforeEach(async () => {
      // Create verified user and get token
      await User.create({
        email: 'test@iiitm.ac.in',
        password_hash: 'Test@1234',
        full_name: 'Test User',
        roll_number: '2021CS001',
        batch_year: 2021,
        role: 'STUDENT',
        is_verified: true
      });

      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({ email: 'test@iiitm.ac.in', password: 'Test@1234' });

      accessToken = loginResponse.body.data.accessToken;
    });

    it('should return current user with valid token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data.user.email).toBe('test@iiitm.ac.in');
    });

    it('should reject request without token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it('should reject request with invalid token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/logout', () => {
    let accessToken;

    beforeEach(async () => {
      await User.create({
        email: 'test@iiitm.ac.in',
        password_hash: 'Test@1234',
        full_name: 'Test User',
        roll_number: '2021CS001',
        batch_year: 2021,
        role: 'STUDENT',
        is_verified: true
      });

      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({ email: 'test@iiitm.ac.in', password: 'Test@1234' });

      accessToken = loginResponse.body.data.accessToken;
    });

    it('should successfully logout user', async () => {
      const response = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toMatch(/logged out/i);
    });
  });
});
