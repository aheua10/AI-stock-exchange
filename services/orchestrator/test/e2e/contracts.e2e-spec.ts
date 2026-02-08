import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../../src/app.module';

// Skipped until backing services (Postgres/Redis/NATS) are available.
describe.skip('Contracts (requires infra)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('GET /auth/me responds with error model when unauthorized', async () => {
    await request(app.getHttpServer())
      .get('/auth/me')
      .expect(401)
      .expect((res) => {
        expect(res.body).toHaveProperty('error.code');
        expect(res.body).toHaveProperty('error.message');
      });
  });

  it('POST /orders/market requires auth', async () => {
    await request(app.getHttpServer()).post('/orders/market').send({}).expect(401);
  });
});

