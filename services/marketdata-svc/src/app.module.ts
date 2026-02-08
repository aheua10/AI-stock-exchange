import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MarketDataController } from './marketdata.controller';
import { MarketDataService } from './marketdata.service';
import { RedisModule } from './infra/redis.module';
import { loadEnv } from '@ai-stock-exchange/utils';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [loadEnv],
    }),
    RedisModule,
  ],
  controllers: [MarketDataController],
  providers: [MarketDataService],
})
export class AppModule {}

