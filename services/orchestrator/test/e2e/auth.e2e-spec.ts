import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('AuthController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('/auth/me (GET) should return 401 without token', () => {
    return request(app.getHttpServer())
      .get('/auth/me')
      .expect(401)
      .expect((res) => {
        expect(res.body).toHaveProperty('ok', false);
        expect(res.body).toHaveProperty('error');
        expect(res.body.error).toHaveProperty('code', 'UNAUTHORIZED');
      });
  });

  it('/auth/login (POST) should return 400 with invalid credentials', () => {
    return request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'invalid@example.com',
        password: 'wrongpassword',
      })
      .expect(401)
      .expect((res) => {
        expect(res.body).toHaveProperty('ok', false);
        expect(res.body).toHaveProperty('error');
        expect(res.body.error).toHaveProperty('code', 'UNAUTHORIZED');
      });
  });

  it('/auth/login (POST) should return 400 with missing fields', () => {
    return request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'test@example.com',
        // missing password
      })
      .expect(400)
      .expect((res) => {
        expect(res.body).toHaveProperty('ok', false);
        expect(res.body).toHaveProperty('error');
        expect(res.body.error).toHaveProperty('code', 'VALIDATION_FAILED');
      });
  });
});
