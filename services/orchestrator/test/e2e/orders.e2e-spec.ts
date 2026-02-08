import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('OrdersController (e2e)', () => {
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

  it('/orders/market (POST) should 401 without auth', () => {
    return request(app.getHttpServer())
      .post('/orders/market')
      .send({ symbol: 'AAPL', side: 'buy', type: 'market', qty: 1 })
      .expect(401)
      .expect((res) => {
        expect(res.body).toHaveProperty('ok', false);
        expect(res.body.error).toHaveProperty('code', 'UNAUTHORIZED');
      });
  });
});

